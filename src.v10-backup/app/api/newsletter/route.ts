import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

const newsletterSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin'),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 10 req/min per IP for newsletter
    const ip = getClientIp(request);
    const rl = await rateLimit(`newsletter:${ip}`, 10, 60);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Çok fazla abonelik isteği. Lütfen biraz bekleyin.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    const body = await request.json();

    const result = newsletterSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Geçersiz veri', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email } = result.data;

    // Check if already subscribed
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (existing) {
      if (existing.confirmed) {
        return NextResponse.json(
          { error: 'Bu e-posta adresi zaten kayıtlı.' },
          { status: 409 }
        );
      } else {
        // Re-activate unconfirmed subscription
        await prisma.newsletterSubscriber.update({
          where: { email },
          data: {
            confirmed: true,
            unsubscribedAt: null,
          },
        });
      }
    } else {
      // Create new subscription
      await prisma.newsletterSubscriber.create({
        data: {
          email,
          confirmed: true,
        },
      });
    }

    // Log audit trail
    await prisma.auditLog.create({
      data: {
        action: 'SUBSCRIBE',
        entity: 'NewsletterSubscriber',
        entityId: email,
        newData: { email },
        ip: request.headers.get('x-forwarded-for') ?? 'unknown',
        userAgent: request.headers.get('user-agent') ?? 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Bültenimize başarıyla abone oldunuz.',
    });
  } catch (error) {
    console.error('Newsletter API error:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası. Lütfen daha sonra tekrar deneyin.' },
      { status: 500 }
    );
  }
}