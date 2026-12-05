import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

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
  const reply = formData.get('reply') as string;
  const channel = (formData.get('channel') as string) || 'email';

  if (!reply?.trim()) {
    return NextResponse.json({ error: 'Cevap boş olamaz' }, { status: 400 });
  }

  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) {
    return NextResponse.json({ error: 'Mesaj bulunamadı' }, { status: 404 });
  }

  let sent = false;
  let error: string | null = null;

  if (channel === 'email') {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: message.email,
        subject: `Re: ${message.subject}`,
        text: reply,
        html: `<div style="font-family: system-ui, sans-serif; line-height: 1.6;">${reply.replace(/\n/g, '<br>')}</div>`,
      });

      sent = true;
    } catch (e) {
      error = e instanceof Error ? e.message : 'E-posta gönderilemedi';
      console.error('Email send error:', e);
    }
  } else if (channel === 'whatsapp') {
    // TODO: Implement WhatsApp sending via WhatsApp Business Cloud API
    error = 'WhatsApp entegrasyonu henüz yapılandırılmadı';
  }

  if (sent) {
    await prisma.contactMessage.update({
      where: { id },
      data: { status: 'REPLIED', repliedAt: new Date(), repliedBy: session.user.id },
    });

    await createAuditLog({
      userId: session.user.id,
      action: 'MESSAGE_REPLY',
      entity: 'ContactMessage',
      entityId: id,
      newData: { reply: reply.substring(0, 500), channel },
    });
  }

  return NextResponse.redirect(
    new URL(`/panel/admin/mesajlar/${id}?${sent ? 'sent=1' : 'error=' + encodeURIComponent(error || 'Gönderilemedi')}`, request.url)
  );
}
