import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  }

  const { id } = await params;
  const formData = await request.formData();

  const date = formData.get('date') as string;
  const startTime = formData.get('startTime') as string;
  const endTime = formData.get('endTime') as string;
  const appointmentType = formData.get('appointmentType') as string;
  const therapistId = (formData.get('therapistId') as string) || null;
  const status = formData.get('status') as string;
  const notes = (formData.get('notes') as string) || null;

  if (!date || !startTime || !endTime) {
    return NextResponse.json({ error: 'Tarih ve saat alanları zorunludur' }, { status: 400 });
  }

  if (startTime >= endTime) {
    return NextResponse.json({ error: 'Bitiş saati başlangıç saatinden sonra olmalıdır' }, { status: 400 });
  }

  const existing = await prisma.appointment.findUnique({
    where: { id },
    select: {
      id: true, date: true, startTime: true, endTime: true,
      appointmentType: true, therapistId: true, status: true, notes: true,
    },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Randevu bulunamadı' }, { status: 404 });
  }

  const newDate = new Date(date);
  const conflict = await prisma.appointment.findFirst({
    where: {
      id: { not: id },
      date: newDate,
      status: { in: ['PENDING', 'CONFIRMED'] },
      startTime: { lt: endTime },
      endTime: { gt: startTime },
      ...(therapistId ? { therapistId } : {}),
    },
    select: { id: true },
  });

  if (conflict) {
    return NextResponse.json({ error: 'Bu saatte çakışan bir randevu var' }, { status: 409 });
  }

  await prisma.appointment.update({
    where: { id },
    data: {
      date: newDate,
      startTime,
      endTime,
      appointmentType: appointmentType as any,
      therapistId,
      status: status as any,
      notes,
      ...(status === 'CONFIRMED' && existing.status !== 'CONFIRMED' ? { confirmedAt: new Date() } : {}),
      ...(status === 'CANCELLED' ? { cancelledAt: new Date(), cancelledBy: session.user.id } : {}),
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'APPOINTMENT_UPDATE',
    entity: 'Appointment',
    entityId: id,
    oldData: {
      date: existing.date.toISOString(),
      startTime: existing.startTime,
      endTime: existing.endTime,
      appointmentType: existing.appointmentType,
      therapistId: existing.therapistId,
      status: existing.status,
      notes: existing.notes,
    },
    newData: { date, startTime, endTime, appointmentType, therapistId, status, notes },
  });

  return NextResponse.redirect(new URL(`/panel/admin/randevular/${id}`, request.url));
}
