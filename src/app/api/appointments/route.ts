import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { AppointmentType, AppointmentSource, Role } from '@prisma/client';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { createNotification, notifyAppointmentConfirmed, notifyAppointmentCancelled } from '@/lib/notifications/service';
import { isPastDate, getDayOfWeek, isValidSlot, calculateEndTime, getAppointmentDuration } from '@/lib/scheduling';

const appointmentSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  appointmentType: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  notes: z.string().max(500).optional(),
  kvkk: z.literal(true),
});

const typeMap: Record<string, AppointmentType> = {
  degerlendirme: 'DEGERLENDIRME',
  ortopedik: 'ORTOPEDIK',
  norolojik: 'NOROLOJIK',
  spor: 'SPOR',
  manuel: 'MANUEL',
  geriatrik: 'GERIATRIK',
  evde: 'EVDE',
};

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 10 req/min per IP for appointments
    const ip = getClientIp(request);
    const rl = await rateLimit(`appointment:${ip}`, 10, 60);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Çok fazla randevu isteği. Lütfen biraz bekleyin.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    const body = await request.json();

    // Validate the request body
    const result = appointmentSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Geçersiz veri', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Map appointment type to enum
    const appointmentType = typeMap[data.appointmentType.toLowerCase()] || 'DEGERLENDIRME';

    // Validate date: not past, not Sunday, within clinic hours
    if (isPastDate(data.date)) {
      return NextResponse.json(
        { error: 'Geçmiş bir tarih için randevu oluşturulamaz.' },
        { status: 400 }
      );
    }

    if (getDayOfWeek(data.date) === 0) {
      return NextResponse.json(
        { error: 'Pazar günü klinik kapalıdır.' },
        { status: 400 }
      );
    }

    if (!isValidSlot(data.date, data.time)) {
      return NextResponse.json(
        { error: 'Seçilen saat çalışma saatleri dışında. Lütfen müsait saatlerden birini seçin.' },
        { status: 400 }
      );
    }

    // Parse date (UTC midnight for DB consistency)
    const appointmentDate = new Date(`${data.date}T00:00:00.000Z`);
    const startTime = data.time;

    // Calculate end time using shared logic
    const durationMinutes = getAppointmentDuration(appointmentType);
    const endTime = calculateEndTime(startTime, durationMinutes);

    // Check if user exists, if not create a new one
    let user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: data.email,
          name: `${data.firstName} ${data.lastName}`,
          phone: data.phone,
          role: Role.PATIENT,
        },
      });
    }

    // Check for existing appointment at the same time slot (prevent double booking)
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        date: appointmentDate,
        startTime: startTime,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
    });

    if (existingAppointment) {
      return NextResponse.json(
        { error: 'Bu saat dilimi dolu. Lütfen başka bir saat seçin.' },
        { status: 409 }
      );
    }

    // Create the appointment
    const appointment = await prisma.appointment.create({
      data: {
        userId: user.id,
        appointmentType,
        date: appointmentDate,
        startTime,
        endTime,
        status: 'PENDING',
        notes: data.notes,
        kvkkConsent: data.kvkk,
        source: AppointmentSource.ONLINE,
      },
    });

    // Log audit trail
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'CREATE',
        entity: 'Appointment',
        entityId: appointment.id,
        newData: {
          appointmentType,
          date: data.date,
          startTime,
          endTime,
        },
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    // Create notification for appointment request
    await createNotification({
      type: 'APPOINTMENT_REQUEST',
      title: 'Yeni Randevu Talebi',
      message: `${data.firstName} ${data.lastName} adlı hasta ${appointmentType} randevusu talep etti.`,
      data: { appointmentId: appointment.id },
      userId: null, // broadcast to admins/therapists
      channels: ['PANEL', 'EMAIL'],
      priority: 'HIGH',
    });

    return NextResponse.json({
      success: true,
      message: 'Randevu talebiniz alındı. Onay için sizinle iletişime geçeceğiz.',
      appointmentId: appointment.id,
    });
  } catch (error) {
    console.error('Appointment API error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası. Lütfen daha sonra tekrar deneyin.' },
      { status: 500 }
    );
  }
}