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
  const status = formData.get('status') as string;

  const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Geçersiz durum' }, { status: 400 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: { id: true, status: true, userId: true, confirmedAt: true },
  });

  if (!appointment) {
    return NextResponse.json({ error: 'Randevu bulunamadı' }, { status: 404 });
  }

  const oldStatus = appointment.status;

  await prisma.appointment.update({
    where: { id },
    data: {
      status: status as any,
      ...(status === 'CONFIRMED' && !appointment.confirmedAt ? { confirmedAt: new Date() } : {}),
      ...(status === 'CANCELLED' ? { cancelledAt: new Date(), cancelledBy: session.user.id } : {}),
    },
  });

  await createAuditLog({
    userId: session.user.id,
    action: 'APPOINTMENT_STATUS_CHANGE',
    entity: 'Appointment',
    entityId: id,
    oldData: { status: oldStatus },
    newData: { status },
  });

  return NextResponse.redirect(new URL(`/panel/admin/randevular/${id}`, request.url));
}
