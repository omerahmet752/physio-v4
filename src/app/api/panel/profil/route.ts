import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ message: 'Oturumunuz sona erdi.' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, phone, dateOfBirth, address } = body;

    // Validation
    if (!name || !name.trim()) {
      return NextResponse.json({ message: 'İsim zorunludur.' }, { status: 400 });
    }

    if (!email || !email.trim()) {
      return NextResponse.json({ message: 'E-posta zorunludur.' }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: 'Geçerli bir e-posta adresi girin.' }, { status: 400 });
    }

    // Check if email is already taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email.trim().toLowerCase(),
        NOT: { id: session.user.id },
      },
    });

    if (existingUser) {
      return NextResponse.json({ message: 'Bu e-posta adresi zaten kullanılıyor.' }, { status: 400 });
    }

    // Update user
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        address: address?.trim() || null,
      },
    });

    // Log profile update
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'profile_updated',
        entity: 'user',
        entityId: session.user.id,
      },
    });

    revalidatePath('/panel/profil');
    revalidatePath('/panel/ayarlar');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ message: 'Sunucu hatası' }, { status: 500 });
  }
}