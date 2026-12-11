import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { getAvailableSlotsForDate, isPastDate, getDayOfWeek } from '@/lib/scheduling';

const availabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Geçersiz tarih formatı (YYYY-MM-DD)'),
  appointmentType: z.string().optional(),
});

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '19:00',
];

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 30 req/min per IP
    const ip = getClientIp(request);
    const rl = await rateLimit(`availability:${ip}`, 30, 60);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Çok fazla istek. Lütfen biraz bekleyin.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    const body = await request.json();
    const result = availabilitySchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Geçersiz veri', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { date, appointmentType } = result.data;

    // Validate: past date check
    if (isPastDate(date)) {
      return NextResponse.json({ availableSlots: [] });
    }

    // Sunday check (UTC-based)
    if (getDayOfWeek(date) === 0) {
      return NextResponse.json({ availableSlots: [] });
    }

    // Parse date for DB query (UTC midnight)
    const appointmentDate = new Date(`${date}T00:00:00.000Z`);

    // Fetch existing appointments for this date
    const existingAppointments = await prisma.appointment.findMany({
      where: {
        date: appointmentDate,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      select: { startTime: true },
    });

    const bookedTimes = new Set(existingAppointments.map((a) => a.startTime));

    // Return available slots using shared logic (respects clinic hours)
    const availableSlots = await getAvailableSlotsForDate(date, bookedTimes);

    return NextResponse.json({ availableSlots });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    );
  }
}