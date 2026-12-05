'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

export interface ChangePasswordState {
  success: boolean;
  error?: string;
}

export async function changePassword(
  _prevState: ChangePasswordState | undefined,
  formData: FormData
): Promise<ChangePasswordState> {
  const currentPassword = formData.get('currentPassword');
  const newPassword = formData.get('newPassword');
  const confirmPassword = formData.get('confirmPassword');

  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || typeof confirmPassword !== 'string') {
    return { success: false, error: 'Geçersiz veri.' };
  }

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { success: false, error: 'Tüm alanları doldurun.' };
  }

  if (newPassword !== confirmPassword) {
    return { success: false, error: 'Yeni şifreler eşleşmiyor.' };
  }

  // Password strength validation
  if (newPassword.length < 8) {
    return { success: false, error: 'Şifre en az 8 karakter olmalıdır.' };
  }
  if (!/[A-Z]/.test(newPassword)) {
    return { success: false, error: 'Şifre en az 1 büyük harf içermelidir.' };
  }
  if (!/[a-z]/.test(newPassword)) {
    return { success: false, error: 'Şifre en az 1 küçük harf içermelidir.' };
  }
  if (!/[0-9]/.test(newPassword)) {
    return { success: false, error: 'Şifre en az 1 rakam içermelidir.' };
  }
  if (!/[^A-Za-z0-9]/.test(newPassword)) {
    return { success: false, error: 'Şifre en az 1 özel karakter içermelidir.' };
  }

  const session = await auth();

  if (!session?.user) {
    return { success: false, error: 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.' };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true },
  });

  if (!user || !user.password) {
    return { success: false, error: 'Kullanıcı bulunamadı.' };
  }

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) {
    return { success: false, error: 'Mevcut şifre yanlış.' };
  }

  // Check if new password is same as current
  const isSame = await bcrypt.compare(newPassword, user.password);
  if (isSame) {
    return { success: false, error: 'Yeni şifre mevcut şifreden farklı olmalıdır.' };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedPassword },
  });

  // Log password change
  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'password_changed',
      entity: 'user',
      entityId: session.user.id,
    },
  });

  revalidatePath('/panel/profil');
  revalidatePath('/panel/ayarlar');

  return { success: true };
}