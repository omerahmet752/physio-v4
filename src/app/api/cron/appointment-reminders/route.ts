import { prisma } from '@/lib/prisma';
import { createAppointmentReminders } from '@/lib/notifications/service';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    const upcomingAppointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: now,
          lte: twoDaysFromNow,
        },
        status: { in: ['PENDING', 'CONFIRMED'] },
        reminderSent: false,
      },
      include: {
        user: true,
        therapist: true,
      },
    });

    let created = 0;
    for (const appointment of upcomingAppointments) {
      await createAppointmentReminders(appointment.id);
      created++;
    }

    await prisma.appointment.updateMany({
      where: {
        id: { in: upcomingAppointments.map(a => a.id) },
      },
      data: { reminderSent: true },
    });

    return NextResponse.json({ success: true, created });
  } catch (error) {
    console.error('Appointment reminders cron error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}