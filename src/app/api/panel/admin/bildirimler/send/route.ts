import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

const VALID_TYPES = [
  'APPOINTMENT_REQUEST',
  'APPOINTMENT_CONFIRMED',
  'APPOINTMENT_CANCELLED',
  'APPOINTMENT_RESCHEDULED',
  'APPOINTMENT_REMINDER_24H',
  'APPOINTMENT_REMINDER_2H',
  'APPOINTMENT_COMPLETED',
  'APPOINTMENT_NO_SHOW',
  'CONTACT_MESSAGE',
  'CONTACT_REPLY',
  'SYSTEM_ALERT',
  'WHATSAPP_FAILED',
  'EMAIL_FAILED',
];

const VALID_CHANNELS = ['PANEL', 'WHATSAPP', 'EMAIL', 'SMS', 'PUSH'];
const VALID_PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, title, message, priority = 'NORMAL', channels = ['PANEL'], userIds } = body;

    // Validation
    if (!type || !VALID_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Geçersiz bildirim türü' }, { status: 400 });
    }

    if (!title || !message) {
      return NextResponse.json({ error: 'Başlık ve mesaj gereklidir' }, { status: 400 });
    }

    if (!VALID_PRIORITIES.includes(priority)) {
      return NextResponse.json({ error: 'Geçersiz öncelik seviyesi' }, { status: 400 });
    }

    const invalidChannels = channels.filter((ch: string) => !VALID_CHANNELS.includes(ch));
    if (invalidChannels.length > 0) {
      return NextResponse.json({ error: `Geçersiz kanallar: ${invalidChannels.join(', ')}` }, { status: 400 });
    }

    // Determine target users
    let users;
    if (userIds && userIds.length > 0) {
      users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true },
      });
    } else {
      // Default: all admins and therapists
      users = await prisma.user.findMany({
        where: { role: { in: ['ADMIN', 'THERAPIST'] } },
        select: { id: true },
      });
    }

    if (users.length === 0) {
      return NextResponse.json({ error: 'Hedef kullanıcı bulunamadı' }, { status: 400 });
    }

    // Create notifications
    const notifications = await Promise.all(
      users.map((user) =>
        prisma.notification.create({
          data: {
            userId: user.id,
            type: type as any,
            title,
            message,
            priority: priority as any,
            channels: channels as any,
            status: 'PENDING',
          },
        })
      )
    );

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'notification_created',
        entity: 'notification',
        entityId: notifications[0]?.id || null,
        newData: {
          type,
          title,
          priority,
          channels,
          recipientCount: notifications.length,
          sentBy: session.user.email,
        } as any,
        ip: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      notificationCount: notifications.length,
      message: `${notifications.length} kullanıcıya bildirim gönderildi`,
    });
  } catch (error) {
    console.error('Notification send error:', error);
    return NextResponse.json({ error: 'Bildirim gönderilemedi' }, { status: 500 });
  }
}