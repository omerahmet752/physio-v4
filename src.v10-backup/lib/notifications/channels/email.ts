import { prisma } from '@/lib/prisma';
import { ChannelHandler, ChannelResult, NotificationWithRelations } from '../types';

export class EmailChannel implements ChannelHandler {
  async send(notification: NotificationWithRelations): Promise<ChannelResult> {
    try {
      const emailConfig = await prisma.integration.findUnique({ where: { key: 'email' } });
      if (!emailConfig?.isEnabled || emailConfig.status !== 'ACTIVE') {
        return { success: false, error: 'Email integration not configured or not active' };
      }

      const config = emailConfig.config ? (JSON.parse(JSON.stringify(emailConfig.config)) as Record<string, any>) : {};
      const secrets = emailConfig.secrets ? (JSON.parse(JSON.stringify(emailConfig.secrets)) as Record<string, any>) : {};

      const recipients: { email: string; name?: string }[] = [];

      if (notification.userId) {
        const user = notification.user;
        if (user?.email) {
          recipients.push({ email: user.email, name: user.name || undefined });
        }
      } else {
        const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
        for (const admin of admins) {
          if (admin.email) recipients.push({ email: admin.email, name: admin.name || undefined });
        }
      }

      if (recipients.length === 0) {
        return { success: false, error: 'No email recipients found' };
      }

      await this.sendEmails(config, secrets, recipients, notification);

      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Email notification failed' };
    }
  }

  private async sendEmails(
    config: Record<string, any>,
    secrets: Record<string, any>,
    recipients: { email: string; name?: string }[],
    notification: NotificationWithRelations
  ): Promise<void> {
    const transporter = await this.createTransporter(config, secrets);

    for (const recipient of recipients) {
      const html = this.renderEmail(notification, recipient.name);
      const text = this.renderTextEmail(notification, recipient.name);

      await transporter.sendMail({
        from: config.from || secrets.from || 'noreply@physio.local',
        to: recipient.email,
        subject: notification.title,
        text,
        html,
      });
    }
  }

  private async createTransporter(config: Record<string, any>, secrets: Record<string, any>) {
    const nodemailer = await import('nodemailer');
    return nodemailer.default.createTransport({
      host: config.host || 'smtp.gmail.com',
      port: config.port || 587,
      secure: config.secure || false,
      auth: {
        user: secrets.user || config.user,
        pass: secrets.password || config.password,
      },
    });
  }

  private renderEmail(notification: NotificationWithRelations, name?: string): string {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #23463C; color: #F5F2EB; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Emine Sevde Çelenk Fizyoterapi</h1>
        </div>
        <div style="background: #F5F2EB; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #C5A77D;">
          <p style="margin-top: 0;">${name ? `Merhaba ${name},` : 'Merhaba,'}</p>
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #23463C; margin: 20px 0;">
            <h2 style="margin-top: 0; color: #23463C;">${notification.title}</h2>
            <p style="margin-bottom: 0;">${notification.message}</p>
          </div>
          <p style="font-size: 12px; color: #8DA99A; margin-top: 30px;">
            Bu e-posta Emine Sevde Çelenk Fizyoterapi sisteminden otomatik olarak gönderilmiştir.
          </p>
        </div>
      </body>
      </html>
    `;
  }

  private renderTextEmail(notification: NotificationWithRelations, name?: string): string {
    return `
${name ? `Merhaba ${name},` : 'Merhaba,'}

${notification.title}
${notification.message}

---
Bu e-posta Emine Sevde Çelenk Fizyoterapi sisteminden otomatik olarak gönderilmiştir.
    `.trim();
  }
}