import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

const AI_CONFIG_KEY = 'ai_assistant_config';

const DEFAULT_CONFIG = {
  enabled: false,
  provider: 'nvidia' as const,
  model: 'meta/llama-3.1-70b-instruct',
  baseUrl: 'https://integrate.api.nvidia.com/v1',
  welcomeMessage: 'Merhaba! Ben fizyoterapi kliniginizin yapay zeka asistanınızım. Size nasıl yardımcı olabilirim? Randevu almak, hizmetlerimiz hakkında bilgi almak veya sorularınızı yanıtlamak için buradayım.',
  tone: 'samimi' as const,
  knowledgeSources: ['FAQ', 'SERVICE', 'ABOUT'],
  approvedFAQs: [],
  humanHandoffRules: 'Kullanıcı insan destek istediğinde, acil durumlarda (112), karmaşık medikal durumlarda veya asistan yetkinin dışında kaldığında insan destek ekibine yönlendir.',
  appointmentCreationEnabled: true,
  dailyTokenLimit: 50000,
  monthlyTokenLimit: 1000000,
  dailyConversationLimit: 100,
  monthlyConversationLimit: 2000,
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 });
    }

    const setting = await prisma.setting.findUnique({
      where: { key: AI_CONFIG_KEY },
    });

    if (!setting) {
      return NextResponse.json({ config: DEFAULT_CONFIG });
    }

    try {
      const config = JSON.parse(setting.value);
      return NextResponse.json({ config: { ...DEFAULT_CONFIG, ...config } });
    } catch {
      return NextResponse.json({ config: DEFAULT_CONFIG });
    }
  } catch (error) {
    console.error('AI Asistan config get error:', error);
    return NextResponse.json({ error: 'Yapılandırma alınamadı' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 });
    }

    const formData = await request.formData();

    // Parse form data
    const config = {
      enabled: formData.get('enabled') === 'on',
      provider: 'nvidia' as const,
      model: formData.get('model') as string || DEFAULT_CONFIG.model,
      baseUrl: formData.get('baseUrl') as string || DEFAULT_CONFIG.baseUrl,
      welcomeMessage: formData.get('welcomeMessage') as string || DEFAULT_CONFIG.welcomeMessage,
      tone: (formData.get('tone') as 'samimi' | 'profesyonel' | 'dogal') || DEFAULT_CONFIG.tone,
      knowledgeSources: formData.getAll('knowledgeSources') as string[],
      approvedFAQs: formData.getAll('approvedFAQs') as string[],
      humanHandoffRules: formData.get('humanHandoffRules') as string || DEFAULT_CONFIG.humanHandoffRules,
      appointmentCreationEnabled: formData.get('appointmentCreationEnabled') === 'on',
      dailyTokenLimit: Number(formData.get('dailyTokenLimit')) || DEFAULT_CONFIG.dailyTokenLimit,
      monthlyTokenLimit: Number(formData.get('monthlyTokenLimit')) || DEFAULT_CONFIG.monthlyTokenLimit,
      dailyConversationLimit: Number(formData.get('dailyConversationLimit')) || DEFAULT_CONFIG.dailyConversationLimit,
      monthlyConversationLimit: Number(formData.get('monthlyConversationLimit')) || DEFAULT_CONFIG.monthlyConversationLimit,
    };

    // Validate required fields
    if (!config.model) {
      return NextResponse.json({ error: 'Model seçimi zorunludur' }, { status: 400 });
    }

    if (config.dailyTokenLimit < 1000) {
      return NextResponse.json({ error: 'Günlük token limiti en az 1000 olmalıdır' }, { status: 400 });
    }

    if (config.monthlyTokenLimit < 10000) {
      return NextResponse.json({ error: 'Aylık token limiti en az 10000 olmalıdır' }, { status: 400 });
    }

    const existing = await prisma.setting.findUnique({
      where: { key: AI_CONFIG_KEY },
    });

    const oldValue = existing?.value;
    const newValue = JSON.stringify(config);

    await prisma.setting.upsert({
      where: { key: AI_CONFIG_KEY },
      update: {
        value: newValue,
        type: 'JSON',
        description: 'AI Asistanı konfigürasyonu (NVIDIA API, model, ton, bilgi kaynakları, limitler)',
        isPublic: false,
        isSecret: false,
        updatedAt: new Date(),
      },
      create: {
        key: AI_CONFIG_KEY,
        value: newValue,
        type: 'JSON',
        description: 'AI Asistanı konfigürasyonu (NVIDIA API, model, ton, bilgi kaynakları, limitler)',
        isPublic: false,
        isSecret: false,
      },
    });

    // Log the change
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'ai_assistant_config_updated',
        entity: 'setting',
        entityId: AI_CONFIG_KEY,
        oldData: oldValue ? { config: JSON.parse(oldValue) } : Prisma.JsonNull,
        newData: { config },
        ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.redirect(new URL('/panel/admin/ai-asistan?saved=1', request.url));
  } catch (error) {
    console.error('AI Asistan config save error:', error);
    return NextResponse.json({ error: 'Ayarlar kaydedilemedi' }, { status: 500 });
  }
}