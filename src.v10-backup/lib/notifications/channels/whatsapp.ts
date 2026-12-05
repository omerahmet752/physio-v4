import { prisma } from '@/lib/prisma';
import { ChannelHandler, ChannelResult, NotificationWithRelations } from '../types';

export class WhatsAppChannel implements ChannelHandler {
  async send(notification: NotificationWithRelations): Promise<ChannelResult> {
    try {
      const waConfig = await prisma.integration.findUnique({ where: { key: 'whatsapp' } });
      if (!waConfig?.isEnabled || waConfig.status !== 'ACTIVE') {
        return { success: false, error: 'WhatsApp integration not configured or not active' };
      }

      const config = waConfig.config ? (JSON.parse(JSON.stringify(waConfig.config)) as Record<string, any>) : {};
      const secrets = waConfig.secrets ? (JSON.parse(JSON.stringify(waConfig.secrets)) as Record<string, any>) : {};

      const recipients: { phone: string; name?: string }[] = [];

      if (notification.userId) {
        const user = notification.user;
        if (user?.phone) {
          recipients.push({ phone: user.phone, name: user.name || undefined });
        }
      } else {
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        for (const admin of admins) {
          if (admin.phone) recipients.push({ phone: admin.phone, name: admin.name || undefined });
        }
      }

      if (recipients.length === 0) {
        return { success: false, error: 'No WhatsApp recipients found' };
      }

      for (const recipient of recipients) {
        await this.sendWhatsAppMessage(config, secrets, recipient, notification);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'WhatsApp notification failed' };
    }
  }

  private async sendWhatsAppMessage(
    config: Record<string, any>,
    secrets: Record<string, any>,
    recipient: { phone: string; name?: string },
    notification: NotificationWithRelations
  ): Promise<void> {
    const phoneNumberId = secrets.phoneNumberId || config.phoneNumberId;
    const accessToken = secrets.accessToken || config.accessToken;

    if (!phoneNumberId || !accessToken) {
      throw new Error('WhatsApp credentials not configured');
    }

    const templateName = this.getTemplateName(notification.type);
    const templateData = this.buildTemplateData(notification, recipient.name);

    const response = await fetch(
      `https://graph.facebook.com/${config.graphApiVersion || 'v20.0'}/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: this.formatPhoneNumber(recipient.phone),
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'tr' },
            components: templateData,
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`WhatsApp API error: ${JSON.stringify(error)}`);
    }
  }

  private getTemplateName(type: string): string {
    const templateMap: Record<string, string> = {
      'APPOINTMENT_CONFIRMED': 'appointment_confirmed',
      'APPOINTMENT_CANCELLED': 'appointment_cancelled',
      'APPOINTMENT_REMINDER_24H': 'appointment_reminder_24h',
      'APPOINTMENT_REMINDER_2H': 'appointment_reminder_2h',
      'APPOINTMENT_RESCHEDULED': 'appointment_rescheduled',
      'APPOINTMENT_COMPLETED': 'appointment_completed',
      'CONTACT_MESSAGE': 'contact_message_alert',
    };
    return templateMap[type] || 'general_notification';
  }

  private buildTemplateData(notification: NotificationWithRelations, name?: string): any[] {
    return [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: name || 'Değerli Hastamız' },
          { type: 'text', text: notification.title },
          { type: 'text', text: notification.message },
        ],
      },
    ];
  }

  private formatPhoneNumber(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('90')) return cleaned;
    if (cleaned.startsWith('0')) return '90' + cleaned.slice(1);
    return '90' + cleaned;
  }
}