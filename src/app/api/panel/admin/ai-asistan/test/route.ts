import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * AI Asistan bağlantı testi.
 * API anahtarı sadece sunucu tarafında okunur, istemciye sadece
 * bağlantı durumu ve model bilgisi döner.
 * NVIDIA_API_KEY asla istemciye döndürülmez.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 });
    }

    // Get current config from database
    const setting = await prisma.setting.findUnique({
      where: { key: 'ai_assistant_config' },
    });

    let config: any = {};
    if (setting) {
      try {
        config = JSON.parse(setting.value);
      } catch {
        config = {};
      }
    }

    const baseUrl = config.baseUrl || process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1';
    const model = config.model || process.env.NVIDIA_MODEL || 'moonshotai/kimi-k3.1-pro';
    const enabled = config.enabled ?? (process.env.AI_ASSISTANT_ENABLED === 'true');

    const apiKey = process.env.NVIDIA_API_KEY;

    if (!apiKey) {
      // Log failed test
      await prisma.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'ai_assistant_test_failed',
          entity: 'ai_assistant',
          newData: { reason: 'API_KEY_NOT_CONFIGURED', baseUrl, model },
          ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      });

      return NextResponse.json({
        success: false,
        status: 'NOT_CONFIGURED',
        message: 'NVIDIA_API_KEY tanımlı değil. .env.local dosyasına NVIDIA_API_KEY ekleyin.',
        baseUrl,
        model,
        enabled,
      });
    }

    const startTime = Date.now();

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Bağlantı testi. Sadece "OK" yaz.' }],
          max_tokens: 10,
          temperature: 0,
        }),
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });

      const latency = Date.now() - startTime;

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Bilinmeyen hata';
        try {
          const parsed = JSON.parse(errorText);
          errorMessage = parsed.error?.message || parsed.detail || errorText;
        } catch {
          errorMessage = errorText.slice(0, 300);
        }

        // Log failed test
        await prisma.auditLog.create({
          data: {
            userId: session.user.id,
            action: 'ai_assistant_test_failed',
            entity: 'ai_assistant',
            newData: { reason: 'API_ERROR', status: response.status, error: errorMessage, latency, baseUrl, model },
            ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
            userAgent: request.headers.get('user-agent') || 'unknown',
          },
        });

        return NextResponse.json({
          success: false,
          status: response.status === 401 ? 'INVALID_KEY' : 'ERROR',
          message: `Bağlantı başarısız: ${errorMessage}`,
          latency,
          baseUrl,
          model,
        });
      }

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content?.trim() || '';

      // Log successful test
      await prisma.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'ai_assistant_test_success',
          entity: 'ai_assistant',
          newData: { latency, baseUrl, model, modelReported: data.model, reply: reply.slice(0, 100) },
          ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      });

      return NextResponse.json({
        success: true,
        status: 'CONNECTED',
        message: 'Bağlantı başarılı. NVIDIA API yanıt veriyor.',
        reply,
        latency,
        baseUrl,
        model,
        modelReported: data.model,
        enabled,
      });
    } catch (fetchError) {
      const latency = Date.now() - startTime;
      const errorMessage = fetchError instanceof Error ? fetchError.message : 'Ağ hatası';

      // Log network error
      await prisma.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'ai_assistant_test_failed',
          entity: 'ai_assistant',
          newData: { reason: 'NETWORK_ERROR', error: errorMessage, latency, baseUrl, model },
          ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        },
      });

      return NextResponse.json({
        success: false,
        status: 'NETWORK_ERROR',
        message: `Bağlantı hatası: ${errorMessage}`,
        latency,
        baseUrl,
        model,
      });
    }
  } catch (error) {
    console.error('AI Asistan test hatası:', error);
    return NextResponse.json(
      { success: false, status: 'ERROR', message: 'Sunucu hatası' },
      { status: 500 }
    );
  }
}