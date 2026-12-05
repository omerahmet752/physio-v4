import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { createNotification, notifyNewContactMessage } from '@/lib/notifications/service';

const contactSchema = z.object({
  name: z.string().min(2, 'Ad soyad en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Konu en az 3 karakter olmalı'),
  message: z.string().min(10, 'Mesaj en az 10 karakter olmalı').max(2000, 'Mesaj çok uzun'),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 req/min per IP for contact form
    const ip = getClientIp(request);
    const rl = await rateLimit(`contact:${ip}`, 5, 60);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Çok fazla mesaj gönderimi. Lütfen biraz bekleyin.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    const body = await request.json();

    const result = contactSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Geçersiz veri', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Store contact message
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        read: false,
      },
    });

    // Log audit trail
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'ContactMessage',
        entityId: contactMessage.id,
        newData: {
          email: data.email,
          subject: data.subject,
        },
        ip: request.headers.get('x-forwarded-for') ?? 'unknown',
        userAgent: request.headers.get('user-agent') ?? 'unknown',
      },
    });

    // Create notification for new contact message
    await notifyNewContactMessage(contactMessage.id);

    return NextResponse.json({
      success: true,
      message: 'Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.',
    });
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası. Lütfen daha sonra tekrar deneyin.' },
      { status: 500 }
    );
  }
}