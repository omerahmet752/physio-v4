import { PrismaClient } from '@prisma/client';
import { ChannelHandler, ChannelResult, NotificationWithRelations } from '../types';

const prisma = new PrismaClient();

export class PanelChannel implements ChannelHandler {
  async send(notification: NotificationWithRelations): Promise<ChannelResult> {
    try {
      if (notification.userId) {
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: 'DELIVERED' },
        });
        return { success: true };
      }

      const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
      const therapists = await prisma.user.findMany({ where: { role: 'THERAPIST' } });
      const recipients = [...admins, ...therapists];

      for (const recipient of recipients) {
        await prisma.notification.create({
          data: {
            userId: recipient.id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            data: notification.data || {},
            priority: notification.priority,
            channels: ['PANEL'],
            status: 'DELIVERED',
            sentAt: new Date(),
          },
        });
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Panel notification failed' };
    }
  }
}