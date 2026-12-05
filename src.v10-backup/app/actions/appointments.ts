'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface CancelAppointmentState {
  success: boolean;
  error?: string;
}

export async function cancelAppointment(
  _prevState: CancelAppointmentState | undefined,
  formData: FormData
): Promise<CancelAppointmentState> {
  const appointmentId = formData.get('appointmentId');

  if (typeof appointmentId !== 'string' || !appointmentId) {
    return { success: false, error: 'Randevu bilgisi alınamadı.' };
  }

  const session = await auth();

  if (!session?.user) {
    return { success: false, error: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.' };
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    return { success: false, error: 'Randevu bulunamadı.' };
  }

  if (appointment.userId !== session.user.id) {
    return { success: false, error: 'Bu randevuyu iptal etme yetkiniz yok.' };
  }

  if (appointment.status === 'CANCELLED') {
    return { success: false, error: 'Randevu zaten iptal edilmiş.' };
  }

  if (appointment.status === 'COMPLETED' || appointment.status === 'NO_SHOW') {
    return { success: false, error: 'Tamamlanmış randevular iptal edilemez.' };
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: 'CANCELLED' },
  });

  revalidatePath('/panel/randevularim');

  return { success: true };
}