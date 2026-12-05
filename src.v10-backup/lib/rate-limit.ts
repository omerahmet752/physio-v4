import { prisma } from '@/lib/prisma';

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfter: number;
}

/**
 * Veritabanı tabanlı kayan pencere (sliding window) rate limiter.
 * Form gönderimleri ve booking gibi halka açık uç noktalar için kullanılır.
 *
 * @param key Benzersiz istek anahtarı (ör. `contact:1.2.3.4`)
 * @param limit Pencere içinde izin verilen maksimum istek sayısı
 * @param windowSeconds Pencere uzunluğu (saniye)
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const windowMs = windowSeconds * 1000;

  try {
    const existing = await prisma.rateLimit.findUnique({ where: { key } });

    // Kayıt yoksa ilk istek
    if (!existing) {
      await prisma.rateLimit.create({
        data: {
          key,
          count: 1,
          windowStart: now,
          expiresAt: new Date(now.getTime() + windowMs),
        },
      });
      return { success: true, remaining: limit - 1, retryAfter: windowSeconds };
    }

    // Pencere dolmuşsa sıfırla
    if (existing.windowStart.getTime() + windowMs <= now.getTime()) {
      await prisma.rateLimit.update({
        where: { key },
        data: {
          count: 1,
          windowStart: now,
          expiresAt: new Date(now.getTime() + windowMs),
        },
      });
      return { success: true, remaining: limit - 1, retryAfter: windowSeconds };
    }

    // Limit aşıldıysa reddet
    if (existing.count >= limit) {
      const retryAfter = Math.ceil(
        (existing.windowStart.getTime() + windowMs - now.getTime()) / 1000
      );
      return { success: false, remaining: 0, retryAfter };
    }

    // Sayacı artır
    await prisma.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    const retryAfter = Math.ceil(
      (existing.windowStart.getTime() + windowMs - now.getTime()) / 1000
    );
    return { success: true, remaining: limit - existing.count - 1, retryAfter };
  } catch (error) {
    // Rate limiter hata verirse isteği engelleme — kullanılabilirlik öncelikli.
    console.error('Rate limit error:', error);
    return { success: true, remaining: limit, retryAfter: windowSeconds };
  }
}

/** İstek IP adresini çıkarır (proxy arkasında x-forwarded-for). */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') ?? 'unknown';
}
