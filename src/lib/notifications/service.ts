import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/admin';
import { NotificationPayload, NotificationWithRelations, ChannelResult, ChannelHandler, NotificationChannel } from './types';
import { PanelChannel } from './channels/panel';
import { EmailChannel } from './channels/email';
import { WhatsAppChannel } from './channels/whatsapp';

const channelHandlers: Map<string, ChannelHandler> = new Map([
  ['PANEL', new PanelChannel()],
  ['EMAIL', new EmailChannel()],
  ['WHATSAPP', new WhatsAppChannel()],
]);

export async function createNotification(payload: NotificationPayload): Promise<string> {
  const channels = payload.channels || ['PANEL'];
  const notification = await prisma.notification.create({
    data: {
      userId: payload.userId || null,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      data: payload.data || {},
      priority: payload.priority || 'NORMAL',
      channels,
      status: 'PENDING',
      scheduledFor: payload.scheduledFor || new Date(),
      maxRetries: payload.maxRetries || 3,
    },
  });

  await createAuditLog({
    userId: payload.userId || 'system',
    action: 'NOTIFICATION_CREATED',
    entity: 'Notification',
    entityId: notification.id,
    newData: { type: payload.type, channels, userId: payload.userId },
  });

  return notification.id;
}

export async function createBulkNotifications(payloads: NotificationPayload[]): Promise<string[]> {
  const ids: string[] = [];
  for (const payload of payloads) {
    const id = await createNotification(payload);
    ids.push(id);
  }
  return ids;
}

export async function sendNotification(notificationId: string): Promise<void> {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    include: { user: true },
  });

  if (!notification) {
    throw new Error(`Notification ${notificationId} not found`);
  }

  if (notification.status === 'SENT' || notification.status === 'DELIVERED') {
    return;
  }

  if (notification.scheduledFor && notification.scheduledFor > new Date()) {
    return;
  }

  await prisma.notification.update({
    where: { id: notificationId },
    data: { status: 'QUEUED' },
  });

  const results: ChannelResult[] = [];
  const channels = notification.channels as string[];

  for (const channelName of channels) {
    const handler = channelHandlers.get(channelName);
    if (!handler) {
      results.push({ success: false, error: `No handler for channel: ${channelName}` });
      continue;
    }

    try {
      const result = await handler.send(notification as NotificationWithRelations);
      results.push(result);
    } catch (error) {
      results.push({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  const allSuccess = results.every(r => r.success);
  const anySuccess = results.some(r => r.success);

  await prisma.notification.update({
    where: { id: notificationId },
    data: {
      status: allSuccess ? 'SENT' : (anySuccess ? 'SENT' : 'FAILED'),
      sentAt: allSuccess ? new Date() : null,
      failedAt: allSuccess ? null : new Date(),
      failureReason: allSuccess ? null : results.filter(r => !r.success).map(r => r.error).join('; '),
      retryCount: { increment: 1 },
    },
  });

  if (!allSuccess && notification.retryCount < notification.maxRetries) {
    const delayMs = Math.min(1000 * 2 ** notification.retryCount, 60000);
    setTimeout(() => sendNotification(notificationId), delayMs);
  }
}

export async function processNotificationQueue(): Promise<{ processed: number; failed: number }> {
  const pending = await prisma.notification.findMany({
    where: {
      status: { in: ['PENDING', 'QUEUED'] },
      scheduledFor: { lte: new Date() },
    },
    orderBy: [
      { priority: 'desc' },
      { scheduledFor: 'asc' },
      { createdAt: 'asc' },
    ],
    take: 50,
  });

  let processed = 0;
  let failed = 0;

  for (const notification of pending) {
    try {
      await sendNotification(notification.id);
      processed++;
    } catch (error) {
      failed++;
      console.error(`Failed to process notification ${notification.id}:`, error);
    }
  }

  return { processed, failed };
}

export async function createAppointmentReminders(appointmentId: string): Promise<void> {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { user: true, therapist: { include: { user: true } } },
  });

  if (!appointment) return;

  const settings = await prisma.appointmentSettings.findUnique({ where: { id: 'default' } });
  const reminderChannels = ((settings?.reminderChannels as string[]) || ['EMAIL']) as NotificationChannel[];

  if (settings?.reminder24hEnabled) {
    const reminderTime = new Date(appointment.date);
    const [hours, minutes] = appointment.startTime.split(':').map(Number);
    reminderTime.setHours(hours, minutes, 0, 0);
    reminderTime.setHours(reminderTime.getHours() - 24);

    await createNotification({
      type: 'APPOINTMENT_REMINDER_24H',
      title: 'Randevu Hatırlatması (24 Saat)',
      message: `Yarın ${appointment.startTime} saatinde ${appointment.appointmentType} randevunuz bulunmaktadır.`,
      data: { appointmentId: appointment.id },
      userId: appointment.userId,
      channels: reminderChannels,
      scheduledFor: reminderTime,
    });
  }

  if (settings?.reminder2hEnabled) {
    const reminderTime = new Date(appointment.date);
    const [hours, minutes] = appointment.startTime.split(':').map(Number);
    reminderTime.setHours(hours, minutes, 0, 0);
    reminderTime.setHours(reminderTime.getHours() - 2);

    await createNotification({
      type: 'APPOINTMENT_REMINDER_2H',
      title: 'Randevu Hatırlatması (2 Saat)',
      message: `2 saat sonra ${appointment.startTime} saatinde ${appointment.appointmentType} randevunuz bulunmaktadır.`,
      data: { appointmentId: appointment.id },
      userId: appointment.userId,
      channels: reminderChannels,
      scheduledFor: reminderTime,
    });
  }
}

export async function notifyAppointmentConfirmed(appointmentId: string): Promise<void> {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { user: true, therapist: { include: { user: true } } },
  });

  if (!appointment) return;

  const settings = await prisma.appointmentSettings.findUnique({ where: { id: 'default' } });
  const reminderChannels = ((settings?.reminderChannels as string[]) || ['EMAIL']) as NotificationChannel[];

  await createNotification({
    type: 'APPOINTMENT_CONFIRMED',
    title: 'Randevunuz Onaylandı',
    message: `Randevunuz ${appointment.date.toLocaleDateString('tr-TR')} ${appointment.startTime} saatine onaylandı.`,
    data: { appointmentId: appointment.id },
    userId: appointment.userId,
    channels: reminderChannels,
  });

  if (appointment.therapist?.userId) {
    await createNotification({
      type: 'APPOINTMENT_CONFIRMED',
      title: 'Yeni Randevu Onaylandı',
      message: `${appointment.user.name} adlı hasta için ${appointment.appointmentType} randevusu onaylandı.`,
      data: { appointmentId: appointment.id },
      userId: appointment.therapist.userId,
      channels: ['PANEL'],
    });
  }
}

export async function notifyAppointmentCancelled(appointmentId: string, reason?: string): Promise<void> {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { user: true, therapist: { include: { user: true } } },
  });

  if (!appointment) return;

  const settings = await prisma.appointmentSettings.findUnique({ where: { id: 'default' } });
  const reminderChannels = ((settings?.reminderChannels as string[]) || ['EMAIL']) as NotificationChannel[];

  await createNotification({
    type: 'APPOINTMENT_CANCELLED',
    title: 'Randevunuz İptal Edildi',
    message: `Randevunuz iptal edildi.${reason ? ` Sebep: ${reason}` : ''}`,
    data: { appointmentId: appointment.id, reason },
    userId: appointment.userId,
    channels: reminderChannels,
  });

  if (appointment.therapist?.userId) {
    await createNotification({
      type: 'APPOINTMENT_CANCELLED',
      title: 'Randevu İptal Edildi',
      message: `${appointment.user.name} adlı hastanın randevusu iptal edildi.`,
      data: { appointmentId: appointment.id, reason },
      userId: appointment.therapist.userId,
      channels: ['PANEL'],
    });
  }
}

export async function notifyNewContactMessage(messageId: string): Promise<void> {
  await createNotification({
    type: 'CONTACT_MESSAGE',
    title: 'Yeni İletişim Mesajı',
    message: 'Web sitesi üzerinden yeni bir iletişim mesajı alındı.',
    data: { messageId },
    userId: null,
    channels: ['PANEL', 'EMAIL'],
  });
}

export async function notifySystemAlert(title: string, message: string, data?: Record<string, any>): Promise<void> {
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
  for (const admin of admins) {
    await createNotification({
      type: 'SYSTEM_ALERT',
      title,
      message,
      data,
      userId: admin.id,
      channels: ['PANEL', 'EMAIL'],
      priority: 'HIGH',
    });
  }
}