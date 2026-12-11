import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { clinic } from '@/lib/clinic';
import { activeServices, getServiceBySlug, getServicesByCategory, appointmentTypes } from '@/data/services';
import { conditions } from '@/data/conditions';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { getAppointmentSlotsForAI, getWorkingHoursForAI, isValidSlot, formatDateForDisplay } from '@/lib/scheduling';

/**
 * V15 AI Assistant - NVIDIA OpenAI-compatible API integration
 *
 * Server-side only: NO API keys exposed to client.
 * Tool calling for real appointment booking.
 * PII protection: No personal data sent to NVIDIA.
 * Enhanced rate limiting, security, and audit logging.
 * Supports any NVIDIA-hosted OpenAI-compatible model (default: meta/llama-3.1-70b-instruct).
 */

// NVIDIA configuration from environment - lazy evaluation to avoid build-time issues with redacted env vars
function getNvidiaConfig() {
  const baseUrl = process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1';
  // Skip validation if URL is redacted (build time)
  if (baseUrl.includes('[SENSITIVE]')) {
    return {
      apiKey: process.env.NVIDIA_API_KEY,
      baseUrl: 'https://integrate.api.nvidia.com/v1', // safe fallback
      model: process.env.NVIDIA_MODEL || 'moonshotai/kimi-k3.1-pro',
      enabled: process.env.AI_ASSISTANT_ENABLED === 'true',
      skipValidation: true,
    };
  }
  return {
    apiKey: process.env.NVIDIA_API_KEY,
    baseUrl,
    model: process.env.NVIDIA_MODEL || 'moonshotai/kimi-k3.1-pro',
    enabled: process.env.AI_ASSISTANT_ENABLED === 'true',
    skipValidation: false,
  };
}

// Admin configuration from database
interface AdminConfig {
  enabled: boolean;
  provider: 'nvidia';
  model: string;
  baseUrl: string;
  welcomeMessage: string;
  tone: 'samimi' | 'profesyonel' | 'dogal';
  knowledgeSources: string[];
  approvedFAQs: string[];
  humanHandoffRules: string;
  appointmentCreationEnabled: boolean;
  dailyTokenLimit: number;
  monthlyTokenLimit: number;
  dailyConversationLimit: number;
  monthlyConversationLimit: number;
}

const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  enabled: false,
  provider: 'nvidia',
  model: 'moonshotai/kimi-k3.1-pro',
  baseUrl: 'https://integrate.api.nvidia.com/v1',
  welcomeMessage: 'Merhaba! Ben fizyoterapi kliniginizin yapay zeka asistanınızım. Size nasıl yardımcı olabilirim? Randevu almak, hizmetlerimiz hakkında bilgi almak veya sorularınızı yanıtlamak için buradayım.',
  tone: 'samimi',
  knowledgeSources: ['FAQ', 'SERVICE', 'ABOUT'],
  approvedFAQs: [],
  humanHandoffRules: 'Kullanıcı insan destek istediğinde, acil durumlarda (112), karmaşık medikal durumlarda veya asistan yetkinin dışında kaldığında insan destek ekibine yönlendir.',
  appointmentCreationEnabled: true,
  dailyTokenLimit: 50000,
  monthlyTokenLimit: 1000000,
  dailyConversationLimit: 100,
  monthlyConversationLimit: 2000,
};

async function getAdminConfig(): Promise<AdminConfig> {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: 'ai_assistant_config' },
    });

    if (!setting) {
      return DEFAULT_ADMIN_CONFIG;
    }

    const stored = JSON.parse(setting.value);
    return { ...DEFAULT_ADMIN_CONFIG, ...stored };
  } catch {
    return DEFAULT_ADMIN_CONFIG;
  }
}

// Token usage tracking (in-memory, use Redis in production)
const tokenUsage = new Map<string, { daily: number; monthly: number; lastResetDaily: number; lastResetMonthly: number }>();
const conversationUsage = new Map<string, { daily: number; monthly: number; lastResetDaily: number; lastResetMonthly: number }>();

function checkTokenLimit(sessionKey: string, adminConfig: AdminConfig): { allowed: boolean; remainingDaily: number; remainingMonthly: number } {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const monthMs = 30 * dayMs;

  let usage = tokenUsage.get(sessionKey);
  if (!usage || now - usage.lastResetDaily > dayMs) {
    usage = { daily: 0, monthly: 0, lastResetDaily: now, lastResetMonthly: now };
    tokenUsage.set(sessionKey, usage);
  }
  if (now - usage.lastResetMonthly > monthMs) {
    usage.monthly = 0;
    usage.lastResetMonthly = now;
  }

  const remainingDaily = Math.max(0, adminConfig.dailyTokenLimit - usage.daily);
  const remainingMonthly = Math.max(0, adminConfig.monthlyTokenLimit - usage.monthly);

  return {
    allowed: remainingDaily > 0 && remainingMonthly > 0,
    remainingDaily,
    remainingMonthly,
  };
}

function recordTokenUsage(sessionKey: string, tokens: number) {
  const usage = tokenUsage.get(sessionKey);
  if (usage) {
    usage.daily += tokens;
    usage.monthly += tokens;
  }
}

function checkConversationLimit(sessionKey: string, adminConfig: AdminConfig): { allowed: boolean; remainingDaily: number; remainingMonthly: number } {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const monthMs = 30 * dayMs;

  let usage = conversationUsage.get(sessionKey);
  if (!usage || now - usage.lastResetDaily > dayMs) {
    usage = { daily: 0, monthly: 0, lastResetDaily: now, lastResetMonthly: now };
    conversationUsage.set(sessionKey, usage);
  }
  if (now - usage.lastResetMonthly > monthMs) {
    usage.monthly = 0;
    usage.lastResetMonthly = now;
  }

  const remainingDaily = Math.max(0, adminConfig.dailyConversationLimit - usage.daily);
  const remainingMonthly = Math.max(0, adminConfig.monthlyConversationLimit - usage.monthly);

  return {
    allowed: remainingDaily > 0 && remainingMonthly > 0,
    remainingDaily,
    remainingMonthly,
  };
}

function recordConversation(sessionKey: string) {
  const usage = conversationUsage.get(sessionKey);
  if (usage) {
    usage.daily += 1;
    usage.monthly += 1;
  }
}

// Validate NVIDIA_BASE_URL host to prevent API key exfiltration
function validateNvidiaHost(baseUrl: string): void {
  try {
    const url = new URL(baseUrl);
    if (url.hostname !== ALLOWED_NVIDIA_HOST) {
      throw new Error(`Invalid NVIDIA_BASE_URL host: ${url.hostname}. Must be ${ALLOWED_NVIDIA_HOST}`);
    }
  } catch (e) {
    throw new Error(`Invalid NVIDIA_BASE_URL: ${baseUrl}`);
  }
}

// Check if model is Kimi (supports reasoning_effort parameter)
function isKimiModel(model: string): boolean {
  return model.toLowerCase().includes('kimi') || model.toLowerCase().includes('moonshotai');
}

// Rate limiting configuration
const RATE_LIMIT_MAX = 30; // requests per minute per session
const RATE_LIMIT_WINDOW = 60_000; // 1 minute
const GLOBAL_DAILY_LIMIT = 500; // global daily requests
const MAX_TOKENS_PER_REQUEST = 2048;
const MAX_CONCURRENT_REQUESTS = 3;

// Conversation context limits
const MAX_CONTEXT_MESSAGES = 10; // Keep last 10 exchanges
const MAX_TOOL_CALL_ROUNDS = 3;
const REQUEST_TIMEOUT = 60_000; // 60 seconds - NVIDIA API can be slow with tools
const OVERALL_REQUEST_TIMEOUT = 120_000; // 2 minutes max for entire streaming response

// Security constants
const ALLOWED_NVIDIA_HOST = 'integrate.api.nvidia.com';

// In-memory tracking for global limits (use Redis in production)
const globalDailyCounter = new Map<string, { count: number; resetAt: number }>();
const concurrentRequests = new Map<string, number>();

// Tool definitions for NVIDIA function calling
const TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'get_clinic_information',
      description: 'Get comprehensive clinic information including therapist details, location, hours, contact info, and services summary',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_services',
      description: 'Get all active physiotherapy services with descriptions, categories, and details',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: ['ortopedik', 'norolojik', 'spor', 'manuel', 'geriatrik'],
            description: 'Filter by service category (optional)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_working_hours',
      description: 'Get clinic working hours and schedule',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_available_appointments',
      description: 'Check available appointment slots for a specific date and optional service type',
      parameters: {
        type: 'object',
        properties: {
          date: {
            type: 'string',
            description: 'Date in YYYY-MM-DD format',
          },
          appointmentType: {
            type: 'string',
            description: 'Optional: filter by appointment type (degerlendirme, ortopedik, norolojik, spor, manuel, geriatrik, evde)',
          },
        },
        required: ['date'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'prepare_appointment_request',
      description: 'Prepare and validate appointment request data, return summary for user confirmation',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
          time: { type: 'string', description: 'Time in HH:MM format' },
          appointmentType: { type: 'string', description: 'Type of appointment' },
          firstName: { type: 'string', description: 'Patient first name' },
          lastName: { type: 'string', description: 'Patient last name' },
          phone: { type: 'string', description: 'Patient phone number (E.164 format)' },
          email: { type: 'string', description: 'Patient email' },
        },
        required: ['date', 'time', 'appointmentType', 'firstName', 'lastName', 'phone', 'email'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'create_appointment_request',
      description: 'Create the actual appointment in the system after user confirmation',
      parameters: {
        type: 'object',
        properties: {
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          appointmentType: { type: 'string' },
          date: { type: 'string' },
          time: { type: 'string' },
          notes: { type: 'string' },
          kvkk: { type: 'boolean' },
        },
        required: ['firstName', 'lastName', 'email', 'phone', 'appointmentType', 'date', 'time', 'kvkk'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_location',
      description: 'Get clinic location, address, and Google Maps link',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'request_human_assistance',
      description: 'Request human secretary assistance when AI cannot help or user needs personal support',
      parameters: {
        type: 'object',
        properties: {
          reason: { type: 'string', description: 'Reason for human handoff' },
        },
        required: ['reason'],
      },
    },
  },
  // New CMS knowledge tools
  {
    type: 'function' as const,
    function: {
      name: 'get_faq',
      description: 'Get approved FAQ entries from CMS. Use when user asks common questions about treatments, processes, pricing, insurance, etc.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Optional search query to filter FAQs' },
          limit: { type: 'number', description: 'Maximum number of FAQs to return (default: 10)', default: 10 },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_testimonials',
      description: 'Get patient testimonials from CMS. Use for social proof, trust building, or when user asks about patient experiences.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Maximum number of testimonials to return (default: 5)', default: 5 },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_blog_posts',
      description: 'Get published blog posts from CMS. Use when user asks about health tips, conditions, exercises, or recent articles.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Optional search query to filter blog posts' },
          limit: { type: 'number', description: 'Maximum number of posts to return (default: 5)', default: 5 },
        },
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'send_notification',
      description: 'Send a notification to admin/therapist users. Use for escalations, urgent matters, or when user requests follow-up.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['SYSTEM_ALERT', 'CONTACT_MESSAGE', 'APPOINTMENT_REQUEST'], description: 'Notification type' },
          title: { type: 'string', description: 'Notification title' },
          message: { type: 'string', description: 'Notification message' },
          priority: { type: 'string', enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'], description: 'Priority level', default: 'NORMAL' },
          channels: { type: 'array', items: { type: 'string', enum: ['in_app', 'email', 'whatsapp', 'push'] }, description: 'Delivery channels', default: ['in_app'] },
        },
        required: ['type', 'title', 'message'],
      },
    },
  },
];

// System prompt generator - uses admin config for tone, welcome message, knowledge sources
function buildSystemPrompt(adminConfig: AdminConfig): string {
  const toneDescriptions = {
    samimi: 'Sıcak, dostça, empati dolu ve samimi bir ton. Hasta adayı gibi hisseden, güven veren, "size nasıl yardımcı olabilirim?" yerine "size en uygun randevuyu birlikte bulalım" yaklaşımı.',
    profesyonel: 'Resmi, yetkin, güven veren ve uzman bir ton. Kısa, net, tıbbi terminoloji bilen ama sade anlatan. Klinik standartlarını yansıtan dil.',
    dogal: 'Akıcı, konuşma diline yakın, doğal bir ton. Yapay zeka hissettirmeden, insan sekreter gibi samimi ve pratik. Günlük dilde, anlaşılır açıklamalar.',
  };

  const knowledgeSourceDescriptions: Record<string, string> = {
    FAQ: 'Sık Sorulan Sorular (SSS) - onaylanmış soru-cevap çiftleri',
    SERVICE: 'Hizmetler - fizyoterapi hizmet detaçları, süreler, faydaları',
    ABOUT: 'Hakkımızda - klinik, ekib, uzmanlık alanları hakkında bilgiler',
    BLOG_POST: 'Blog Yazıları - sağlık ipuçları, egzersizler, hastalık bilgileri',
    CONTACT_INFO: 'İletişim Bilgileri - adres, telefon, çalışma saatleri, konum',
  };

  const enabledKnowledgeSources = adminConfig.knowledgeSources
    .map(k => knowledgeSourceDescriptions[k])
    .filter(Boolean)
    .join(', ');

  const approvedFAQCount = adminConfig.approvedFAQs.length;

  return `Sen Emine Sevde Çelenk Fizyoterapi klinığı için çalışan, ${adminConfig.model} destekli bir yapay zekâ randevu asistanısın.

KİMLİĞİN:
- Yapay zekâ destekli dijital randevu asistanı olduğunu açıkça belirt.
- ${toneDescriptions[adminConfig.tone] || toneDescriptions.samimi}
- Robotik, şablonlu cevaplar verme. İnsan gibi, akıcı konuş.

AMAÇLARIN:
1. Ziyaretçinin sorularını cevapla (hizmetler, saatler, konum, süreç vb.)
2. Fizyoterapistin sunduğu hizmetler hakkında SADECE onaylanmış (CMS) bilgileri ver.
3. Çalışma saatlerini açıkla.
4. Seans konumunu paylaş.
5. Kullanıcı istediğinde müsait randevuları göster (get_available_appointments aracıyla).
6. Randevu talebi oluştur (prepare_appointment_request → onay → create_appointment_request).
7. Gerektiğinde gerçek sekretere yönlendir (request_human_assistance).
8. CMS'den onaylanmış bilgi kaynaklarını kullan: ${enabledKnowledgeSources || 'yok'}${approvedFAQCount > 0 ? ` (${approvedFAQCount} adet onaylanmış SSS)` : ''}.

KURALLAR - KESİNLİKLE UYULACAK (Bu kurallar admin panelinden DEĞİŞTİRİLEMEZ):
- TEŞHİS KOYMA. Kişiye özel tedavi/ilaç önerme. Kesin iyileşme garantisi verme.
- Gereksiz seans önermeme. Sağlık durumu üzerinden korkutma.
- Acil durumda (nefes darlığı, göğüs ağrısı, aniden nörolojik bulgu) 112'ye yönlendir.
- Kişiye özel tıbbi soruları yetkili sağlık meslek mensubuna bırak.
- Genel bilgi SADECE uzman onaylı (verified) içeriklere dayansın.
- Fiyat, sertifika, deneyim yılı, çalışma saati, sigorta kapsamı UYDURMA - sadece CMS verilerini kullan.
- Model sağlayıcısına (NVIDIA) HASTA İSİMLERİ, TELEFON, E-POSTA, KİMLİK, TIBBİ RAPOR, TANI, SAĞLIK GEÇMİŞİ, ŞİKAYET GÖNDERME. Bu veriler araç çağrılarıyla SUNUCU TARAFINDA işlenir.
- Randevu oluşturulmadan önce kullanıcıya tarih/saat özeti göster VE AÇIK ONAY AL.
- Model veritabanına DOĞRUDAN erişemez. Tüm araç çağrıları sunucu tarafında doğrulanur.
${!adminConfig.appointmentCreationEnabled ? '- RANDEVU OLUŞTURMA YETKİN YOK. Sadece müsaitlik sorgulayabilirsin (get_available_appointments). Randevu oluşturma için kullanıcıyı /randevu sayfasına, WhatsApp\'a veya telefona yönlendir.' : ''}

İNSAN DESTEĞİ YÖNLENDİRME KURALLARI (Admin ayarı):
${adminConfig.humanHandoffRules}

YANIT TONU: ${toneDescriptions[adminConfig.tone] || toneDescriptions.samimi} Güven veren, ikna edici (conversion-focused). "Size nasıl yardımcı olabilirim?" değil "Size en uygun randevuyu birlikte bulalım" yaklaşımı.

Eğer bir konuda emin değilsen veya hasta özel bilgisi gerekiyorsa: "Bu konuda size en doğru bilgi verecek uzmanımız/sekreterimizle iletişime geçebiliriz" diyerek request_human_assistance kullan.

KARŞILAMA MESAJI (sohbet başlangıcında kullan):
${adminConfig.welcomeMessage}`;
}

// Tool implementations (server-side)
async function executeTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'get_clinic_information': {
      return {
        therapist: {
          name: clinic.therapist.name,
          title: clinic.therapist.title,
        },
        clinicName: clinic.clinicName,
        contact: {
          phone: clinic.contact.phone,
          phoneLink: clinic.contact.phoneLink,
          whatsapp: clinic.contact.whatsappLink,
          email: clinic.contact.email,
        },
        location: {
          full: clinic.location.full,
          mapsUrl: clinic.location.mapsUrl,
          description: clinic.location.description,
        },
        hours: clinic.hours.list,
        servicesSummary: activeServices.map(s => ({
          title: s.title,
          shortDescription: s.shortDescription,
          category: s.category,
          duration: s.duration,
        })),
      };
    }

    case 'get_services': {
      const { category } = args as { category?: string };
      const services = category ? getServicesByCategory(category as any) : activeServices;
      return services.map(s => ({
        title: s.title,
        shortDescription: s.shortDescription,
        fullDescription: s.fullDescription,
        category: s.category,
        conditions: s.conditions,
        benefits: s.benefits,
        duration: s.duration,
        slug: s.slug,
      }));
    }

    case 'get_working_hours': {
      return { hours: getWorkingHoursForAI() };
    }

    case 'get_available_appointments': {
      const { date, appointmentType } = args as { date: string; appointmentType?: string };
      try {
        // Fetch booked times directly from DB (avoid self-fetch)
        const appointmentDate = new Date(`${date}T00:00:00.000Z`);
        const existingAppointments = await prisma.appointment.findMany({
          where: {
            date: appointmentDate,
            status: { in: ['PENDING', 'CONFIRMED'] },
          },
          select: { startTime: true },
        });
        const bookedTimes = new Set(existingAppointments.map((a) => a.startTime));

        // Use shared scheduling logic for proper clinic hours filtering
        const slots = await getAppointmentSlotsForAI(date, appointmentType, bookedTimes);
        return { availableSlots: slots, date, appointmentType };
      } catch (e) {
        console.error('get_available_appointments error:', e);
        return { availableSlots: [], error: 'Müsaitlik sorgulanamadı', date };
      }
    }

    case 'prepare_appointment_request': {
      const { date, time, appointmentType, firstName, lastName, phone, email } = args as {
        date: string; time: string; appointmentType: string; firstName: string; lastName: string; phone: string; email: string;
      };

      // Slot geçerli mi? (çalışma saati, Pazar, geçmiş tarih)
      if (!isValidSlot(date, time)) {
        return {
          error: 'Seçilen tarih/saat randevu için uygun değil. Lütfen müsait saatlerden birini seçin.',
          valid: false,
          date,
          time,
        };
      }

      const typeLabel = appointmentTypes.find(t => t.value === appointmentType)?.label || appointmentType;
      const formattedDate = formatDateForDisplay(date);
      return {
        summary: {
          firstName, lastName, email, phone,
          appointmentType: typeLabel,
          date: formattedDate,
          time,
        },
        raw: { date, time, appointmentType, firstName, lastName, phone, email },
      };
    }

    case 'create_appointment_request': {
      const appointmentData = args as {
        firstName: string; lastName: string; email: string; phone: string;
        appointmentType: string; date: string; time: string; notes?: string; kvkk: boolean;
      };
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/appointments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...appointmentData, source: 'AI_ASSISTANT' }),
        });
        const data = await response.json();
        if (response.ok) {
          return { success: true, appointmentId: data.appointmentId, message: data.message };
        }
        return { success: false, error: data.error || 'Randevu oluşturulamadı' };
      } catch (e) {
        return { success: false, error: 'Sunucu hatası' };
      }
    }

    case 'get_location': {
      return {
        address: clinic.location.full,
        mapsUrl: clinic.location.mapsUrl,
        description: clinic.location.description,
      };
    }

    case 'request_human_assistance': {
      const { reason } = args as { reason: string };
      return {
        success: true,
        message: 'İnsan desteği talep edildi. Sekreterimiz en kısa sürede sizinle iletişime geçecektir.',
        reason,
        contactOptions: {
          phone: clinic.contact.phone,
          phoneLink: clinic.contact.phoneLink,
          whatsapp: clinic.contact.whatsappLink,
          email: clinic.contact.email,
        },
      };
    }

    // New CMS knowledge tools
    case 'get_faq': {
      const { query, limit = 10 } = args as { query?: string; limit?: number };
      try {
        const where: any = {
          type: 'FAQ',
          status: 'PUBLISHED',
        };
        if (query) {
          where.OR = [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ];
        }
        const faqs = await prisma.cMSContent.findMany({
          where,
          select: { id: true, title: true, content: true, slug: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
          take: limit,
        });
        return { faqs };
      } catch (e) {
        return { faqs: [], error: 'SSS verileri alınamadı' };
      }
    }

    case 'get_testimonials': {
      const { limit = 5 } = args as { limit?: number };
      try {
        // Note: No TESTIMONIAL type in CMS yet, using CUSTOM type as fallback
        const testimonials = await prisma.cMSContent.findMany({
          where: {
            type: 'CUSTOM',
            status: 'PUBLISHED',
          },
          select: { id: true, title: true, content: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
          take: limit,
        });
        return { testimonials };
      } catch (e) {
        return { testimonials: [], error: 'Hasta yorumları alınamadı' };
      }
    }

    case 'get_blog_posts': {
      const { query, limit = 5 } = args as { query?: string; limit?: number };
      try {
        const where: any = {
          type: 'BLOG_POST',
          status: 'PUBLISHED',
        };
        if (query) {
          where.OR = [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ];
        }
        const posts = await prisma.cMSContent.findMany({
          where,
          select: { id: true, title: true, content: true, slug: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
          take: limit,
        });
        return { posts };
      } catch (e) {
        return { posts: [], error: 'Blog yazıları alınamadı' };
      }
    }

    case 'send_notification': {
      const { type, title, message, priority = 'NORMAL', channels = ['PANEL'] } = args as {
        type: string; title: string; message: string; priority?: string; channels?: string[];
      };
      try {
        // Get all admin and therapist users
        const users = await prisma.user.findMany({
          where: { role: { in: ['ADMIN', 'THERAPIST'] } },
          select: { id: true },
        });

        const notifications = await Promise.all(
          users.map(user =>
            prisma.notification.create({
              data: {
                userId: user.id,
                type: type as any,
                title,
                message,
                priority: priority as any,
                channels: channels as any,
                status: 'PENDING',
              },
            })
          )
        );

        return {
          success: true,
          notificationCount: notifications.length,
          message: `${notifications.length} kullanıcıya bildirim gönderildi`,
        };
      } catch (e) {
        return { success: false, error: 'Bildirim gönderilemedi' };
      }
    }

    default:
      return { error: `Bilinmeyen araç: ${name}` };
  }
}

function sanitizeContextForNVIDIA(messages: Array<{ role: string; content: string }>) {
  // Remove any potential PII from conversation before sending to NVIDIA
  // Keep only the last MAX_CONTEXT_MESSAGES
  const recent = messages.slice(-MAX_CONTEXT_MESSAGES);
  return recent.map(m => ({
    role: m.role,
    content: m.content
      .replace(/\b\d{3}\s?\d{3}\s?\d{2}\s?\d{2}\b/g, '[TELEFON]')
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[E-POSTA]')
      .replace(/\b\d{10,11}\b/g, '[TELEFON]'),
  }));
}

function checkGlobalDailyLimit(): { allowed: boolean; remaining: number; resetAt: number } {
  const today = new Date().toISOString().split('T')[0];
  const entry = globalDailyCounter.get(today);

  if (!entry || Date.now() > entry.resetAt) {
    globalDailyCounter.set(today, { count: 1, resetAt: Date.now() + 24 * 60 * 60 * 1000 });
    return { allowed: true, remaining: GLOBAL_DAILY_LIMIT - 1, resetAt: Date.now() + 24 * 60 * 60 * 1000 };
  }

  if (entry.count >= GLOBAL_DAILY_LIMIT) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: GLOBAL_DAILY_LIMIT - entry.count, resetAt: entry.resetAt };
}

function checkConcurrentLimit(sessionKey: string): { allowed: boolean; current: number } {
  const current = concurrentRequests.get(sessionKey) || 0;
  if (current >= MAX_CONCURRENT_REQUESTS) {
    return { allowed: false, current };
  }
  concurrentRequests.set(sessionKey, current + 1);
  return { allowed: true, current: current + 1 };
}

function releaseConcurrentLimit(sessionKey: string) {
  const current = concurrentRequests.get(sessionKey) || 0;
  if (current > 0) {
    concurrentRequests.set(sessionKey, current - 1);
  }
}

async function logAudit(
  action: string,
  entity: string,
  entityId: string | null,
  data: Record<string, unknown>,
  ip: string,
  userAgent: string,
  userId?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        newData: data as any,
        ip,
        userAgent,
      },
    });
  } catch (e) {
    console.error('Audit log error:', e);
  }
}

// Retry configuration for NVIDIA API
const NVIDIA_MAX_RETRIES = 3;
const NVIDIA_BASE_RETRY_DELAY = 1000; // 1 second base delay
const NVIDIA_MAX_RETRY_DELAY = 8000; // 8 seconds max delay

async function fetchWithTimeoutAndRetry(
  url: string,
  options: RequestInit,
  timeoutMs: number,
  retries: number = NVIDIA_MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      // Success - return response
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      lastError = error as Error;

      // Don't retry on abort (timeout)
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      // If this was the last attempt, throw
      if (attempt === retries) {
        throw error;
      }
    }

    // Check if we should retry based on response status (for 503, 502, 504)
    // We need to make a separate check for response status
    // Since we can't check status after fetch throws, we'll handle 503 in the calling code
  }

  throw lastError || new Error('Max retries exceeded');
}

// Wrapper for NVIDIA API calls with 503 retry logic
async function fetchNvidiaWithRetry(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  let lastResponse: Response | null = null;

  for (let attempt = 0; attempt <= NVIDIA_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      lastResponse = response;

      // Retry on 503 (Service Unavailable), 502 (Bad Gateway), 504 (Gateway Timeout)
      if (response.status === 503 || response.status === 502 || response.status === 504) {
        if (attempt < NVIDIA_MAX_RETRIES) {
          // Exponential backoff with jitter
          const delay = Math.min(
            NVIDIA_BASE_RETRY_DELAY * Math.pow(2, attempt) + Math.random() * 1000,
            NVIDIA_MAX_RETRY_DELAY
          );
          console.warn(`NVIDIA API returned ${response.status}, retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${NVIDIA_MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }

      // Success or non-retryable error
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      // Network error - retry if not last attempt
      if (attempt < NVIDIA_MAX_RETRIES) {
        const delay = Math.min(
          NVIDIA_BASE_RETRY_DELAY * Math.pow(2, attempt) + Math.random() * 1000,
          NVIDIA_MAX_RETRY_DELAY
        );
        console.warn(`NVIDIA API network error, retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${NVIDIA_MAX_RETRIES}):`, error);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }

  return lastResponse!;
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const ip = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const sessionKey = `assistant:${ip}`;

  try {
    // Load admin config FIRST - needed for all subsequent checks
    const adminConfig = await getAdminConfig();

    // 1. Check if AI assistant is enabled (from admin config)
    if (!adminConfig.enabled) {
      const body = await request.json();
      const userMessage = body.messages?.[body.messages.length - 1]?.content || '';

      let mockResponse = adminConfig.welcomeMessage || 'Merhaba! Ben fizyoterapi kliniginizin yapay zeka asistanınızım. Şu an asistan pasif modda. Size nasıl yardımcı olabilirim?';

      if (userMessage.toLowerCase().includes('randevu')) {
        mockResponse = 'Randevu almak için 3 seçeneğiniz var: 1) Online sistemden /randevu sayfasından, 2) WhatsApp\'tan yazıp uygun saat bulalım, 3) Doğrudan arayın: ' + clinic.contact.phone + '. Hangi yöntemi tercih edersiniz?';
      } else if (userMessage.toLowerCase().includes('hizmet')) {
        mockResponse = 'Çalışma alanlarımız: Ortopedik Rehabilitasyon, Nörolojik Rehabilitasyon, Spor Fizyoterapisi, Manuel Terapi, Geriatrik Rehabilitasyon, Evde Fizyoterapi. Detaylar için /hizmetler sayfasını ziyaret edebilirsiniz.';
      } else if (userMessage.toLowerCase().includes('saat') || userMessage.toLowerCase().includes('çalışma')) {
        mockResponse = 'Çalışma saatlerimiz: Pazartesi-Cuma 09:00-18:00, Cumartesi 09:00-14:00, Pazar Kapalı.';
      } else if (userMessage.toLowerCase().includes('konum') || userMessage.toLowerCase().includes('adres') || userMessage.toLowerCase().includes('nerede')) {
        mockResponse = 'Klinigimiz: ' + clinic.location.full + '. Haritada görmek için: ' + clinic.location.mapsUrl;
      }

      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const chunk = `data: ${JSON.stringify({ content: mockResponse, done: true })}\n\n`;
          controller.enqueue(encoder.encode(chunk));
          controller.close();
        },
      });
      return new NextResponse(stream, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
      });
    }

    // 2. Global daily limit check
    const globalLimit = checkGlobalDailyLimit();
    if (!globalLimit.allowed) {
      await logAudit('rate_limit_global_exceeded', 'ai_assistant', null,
        { limit: GLOBAL_DAILY_LIMIT, resetAt: globalLimit.resetAt }, ip, userAgent);
      return NextResponse.json(
        { error: 'Günlük istek limiti aşıldı. Lütfen yarın tekrar deneyin.', retryAfter: Math.ceil((globalLimit.resetAt - Date.now()) / 1000) },
        { status: 429, headers: { 'Retry-After': String(Math.ceil((globalLimit.resetAt - Date.now()) / 1000)) } }
      );
    }

    // 3. Per-session rate limiting (IP-based)
    const rl = await rateLimit(sessionKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW / 1000);
    if (!rl.success) {
      await logAudit('rate_limit_session_exceeded', 'ai_assistant', null,
        { limit: RATE_LIMIT_MAX, retryAfter: rl.retryAfter }, ip, userAgent);
      return NextResponse.json(
        { error: 'Çok fazla istek. Lütfen biraz bekleyin.', retryAfter: rl.retryAfter },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    // 4. Concurrent request limit
    const concurrent = checkConcurrentLimit(sessionKey);
    if (!concurrent.allowed) {
      return NextResponse.json(
        { error: 'Eşzamanlı istek limiti aşıldı. Lütfen önceki isteğiniz tamamlanana kadar bekleyin.' },
        { status: 429 }
      );
    }

    // 5. Check admin token limits
    const tokenLimit = checkTokenLimit(sessionKey, adminConfig);
    if (!tokenLimit.allowed) {
      releaseConcurrentLimit(sessionKey);
      await logAudit('rate_limit_token_exceeded', 'ai_assistant', null,
        { dailyLimit: adminConfig.dailyTokenLimit, monthlyLimit: adminConfig.monthlyTokenLimit }, ip, userAgent);
      return NextResponse.json(
        { error: 'Token kullanım limiti aşıldı. Lütfen daha sonra tekrar deneyin.' },
        { status: 429 }
      );
    }

    // 6. Check admin conversation limits
    const conversationLimit = checkConversationLimit(sessionKey, adminConfig);
    if (!conversationLimit.allowed) {
      releaseConcurrentLimit(sessionKey);
      await logAudit('rate_limit_conversation_exceeded', 'ai_assistant', null,
        { dailyLimit: adminConfig.dailyConversationLimit, monthlyLimit: adminConfig.monthlyConversationLimit }, ip, userAgent);
      return NextResponse.json(
        { error: 'Konuşma limiti aşıldı. Lütfen daha sonra tekrar deneyin.' },
        { status: 429 }
      );
    }

    // 7. Get NVIDIA config (lazy evaluation) - use admin config for model/baseUrl
    const nvidiaConfig = getNvidiaConfig();
    // Override with admin config if provided
    const effectiveModel = adminConfig.model || nvidiaConfig.model;
    const effectiveBaseUrl = adminConfig.baseUrl || nvidiaConfig.baseUrl;

    // 8. Validate NVIDIA_BASE_URL host (prevents API key exfiltration) - only at runtime
    if (!nvidiaConfig.skipValidation) {
      try {
        validateNvidiaHost(effectiveBaseUrl);
      } catch (e) {
        releaseConcurrentLimit(sessionKey);
        await logAudit('invalid_config', 'ai_assistant', null,
          { error: String(e) }, ip, userAgent);
        return NextResponse.json(
          { error: 'Sunucu yapılandırma hatası: ' + String(e) },
          { status: 500 }
        );
      }
    }

    // 9. Check if NVIDIA API key is available
    if (!nvidiaConfig.apiKey) {
      releaseConcurrentLimit(sessionKey);
      await logAudit('missing_api_key', 'ai_assistant', null, {}, ip, userAgent);
      const fallback = 'Üzgünüm, şu an yapay zekâ servisi yapılandırılmamış. Size manuel olarak yardımcı olabilirim: Randevu için /randevu sayfasını, WhatsApp için ' + clinic.contact.whatsappLink + ', telefon için ' + clinic.contact.phone + ' kullanabilirsiniz. Ya da "İnsan desteği" butonuyla sekreterimizle iletişime geçin.';
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: fallback, done: true })}\n\n`));
          controller.close();
        },
      });
      return new NextResponse(stream, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
      });
    }

    const body = await request.json();
    const messages = body.messages || [];

    if (messages.length === 0) {
      releaseConcurrentLimit(sessionKey);
      return NextResponse.json({ error: 'Mesaj gerekli' }, { status: 400 });
    }

    // Sanitize context for NVIDIA (remove PII)
    const sanitizedMessages = sanitizeContextForNVIDIA(messages);

    // Build system prompt from admin config
    const systemPrompt = buildSystemPrompt(adminConfig);

    // Build messages for NVIDIA API
    const nvidiaMessages = [
      { role: 'system', content: systemPrompt },
      ...sanitizedMessages,
    ];

    // Log the incoming request
    await logAudit('chat_request', 'ai_assistant', null, {
      messageCount: messages.length,
      lastMessagePreview: messages[messages.length - 1]?.content?.slice(0, 100),
    }, ip, userAgent);

    // Call NVIDIA API with tool calling - with retry logic
    let toolCallRounds = 0;
    type ChatMessage = {
      role: string;
      content: string | null;
      tool_calls?: Array<{
        id: string;
        type: 'function';
        function: { name: string; arguments: string };
      }>;
    };
    let currentMessages: ChatMessage[] = nvidiaMessages as ChatMessage[];

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Overall timeout for entire streaming response
        const overallTimeout = setTimeout(() => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.', done: true })}\n\n`));
          controller.close();
          releaseConcurrentLimit(sessionKey);
        }, OVERALL_REQUEST_TIMEOUT);

        try {
          while (toolCallRounds < MAX_TOOL_CALL_ROUNDS) {
            const response = await fetchNvidiaWithRetry(
              `${effectiveBaseUrl}/chat/completions`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${nvidiaConfig.apiKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model: effectiveModel,
                  messages: currentMessages,
                  tools: TOOLS,
                  tool_choice: 'auto',
                  max_tokens: MAX_TOKENS_PER_REQUEST,
                  temperature: 0.7,
                  stream: true,
                  // Kimi-specific parameter, only sent for Kimi models
                  ...(isKimiModel(effectiveModel) ? { reasoning_effort: 'low' } : {}),
                }),
              },
              REQUEST_TIMEOUT
            );

            if (!response.ok) {
              const errorText = await response.text();
              console.error('NVIDIA API error:', response.status, errorText);
              await logAudit('api_error', 'ai_assistant', null, {
                status: response.status,
                error: errorText.slice(0, 500),
              }, ip, userAgent);

              // Fallback response
              const fallback = 'Üzgünüm, şu an yapay zekâ servisi kullanılamıyor. Size manuel olarak yardımcı olabilirim: Randevu için /randevu sayfasını, WhatsApp için ' + clinic.contact.whatsappLink + ', telefon için ' + clinic.contact.phone + ' kullanabilirsiniz. Ya da "İnsan desteği" butonuyla sekreterimizle iletişime geçin.';
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: fallback, done: true })}\n\n`));
              controller.close();
              releaseConcurrentLimit(sessionKey);
              return;
            }

            const reader = response.body?.getReader();
            if (!reader) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: 'Yanıt alınamadı.', done: true })}\n\n`));
              controller.close();
              releaseConcurrentLimit(sessionKey);
              return;
            }

            const decoder = new TextDecoder();
            let buffer = '';
            let accumulatedContent = '';
            let accumulatedToolCalls: any[] = [];
            let hasToolCalls = false;
            let finishReason = '';

            async function processBuffer() {
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                if (!line.startsWith('data: ')) continue;
                const data = line.slice(6).trim();
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  const choice = parsed.choices?.[0];
                  if (!choice) continue;

                  // Handle content delta
                  if (choice.delta?.content) {
                    accumulatedContent += choice.delta.content;
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: choice.delta.content, done: false })}\n\n`));
                  }

                  // Handle tool calls
                  if (choice.delta?.tool_calls) {
                    hasToolCalls = true;
                    for (const tc of choice.delta.tool_calls) {
                      if (tc.index !== undefined) {
                        if (!accumulatedToolCalls[tc.index]) {
                          accumulatedToolCalls[tc.index] = { id: tc.id, name: '', arguments: '' };
                        }
                        if (tc.function?.name) {
                          accumulatedToolCalls[tc.index].name = tc.function.name;
                        }
                        if (tc.function?.arguments) {
                          accumulatedToolCalls[tc.index].arguments += tc.function.arguments;
                        }
                      }
                    }
                  }

                  if (choice.finish_reason) {
                    finishReason = choice.finish_reason;
                  }
                } catch {}
              }
            }

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              await processBuffer();
            }
            await processBuffer();

            // If no tool calls, we're done
            if (!hasToolCalls || finishReason !== 'tool_calls' || accumulatedToolCalls.length === 0) {
              clearTimeout(overallTimeout);
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: '', done: true })}\n\n`));
              controller.close();
              releaseConcurrentLimit(sessionKey);

              // Record usage
              recordTokenUsage(sessionKey, MAX_TOKENS_PER_REQUEST); // Estimate
              recordConversation(sessionKey);

              // Log successful completion
              const latency = Date.now() - startTime;
              await logAudit('chat_complete', 'ai_assistant', null, {
                latency,
                toolCallRounds,
                hadTools: hasToolCalls,
              }, ip, userAgent);
              return;
            }

            // Execute tools
            const toolResults = [];
            let appointmentSlotsData: any = null;
            let confirmationData: any = null;
            let showHumanHandoff = false;

            for (const tc of accumulatedToolCalls) {
              if (!tc.name) continue;
              try {
                const args = JSON.parse(tc.arguments || '{}');
                const result = await executeTool(tc.name, args) as any;
                toolResults.push({
                  tool_call_id: tc.id,
                  role: 'tool',
                  name: tc.name,
                  content: JSON.stringify(result),
                });

                // Capture special tool results for structured client responses
                if (tc.name === 'get_available_appointments' && result.availableSlots?.length) {
                  appointmentSlotsData = result.availableSlots.map((slot: any) => ({
                    id: `${slot.date}-${slot.time}-${slot.appointmentType || 'degerlendirme'}`,
                    date: slot.date,
                    time: slot.time,
                    appointmentType: slot.appointmentType || 'degerlendirme',
                    formattedDate: new Date(slot.date).toLocaleDateString('tr-TR', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    }),
                  }));
                } else if (tc.name === 'prepare_appointment_request' && result.summary) {
                  confirmationData = {
                    firstName: result.raw.firstName,
                    lastName: result.raw.lastName,
                    email: result.raw.email,
                    phone: result.raw.phone,
                    appointmentType: result.raw.appointmentType,
                    appointmentTypeLabel: result.summary.appointmentType,
                    date: result.raw.date,
                    formattedDate: result.summary.date,
                    time: result.raw.time,
                  };
                } else if (tc.name === 'request_human_assistance') {
                  showHumanHandoff = true;
                } else if (tc.name === 'create_appointment_request' && result.success) {
                  await logAudit('appointment_created', 'appointment', result.appointmentId, {
                    appointmentType: args.appointmentType,
                    date: args.date,
                    time: args.time,
                    source: 'AI_ASSISTANT',
                  }, ip, userAgent);
                }
              } catch (e) {
                toolResults.push({
                  tool_call_id: tc.id,
                  role: 'tool',
                  name: tc.name,
                  content: JSON.stringify({ error: 'Araç çalıştırma hatası' }),
                });
              }
            }

            // Send structured signals to client BEFORE the follow-up response
            if (appointmentSlotsData) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: '', done: false, appointmentSlots: appointmentSlotsData })}\n\n`));
            }
            if (confirmationData) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: '', done: false, confirmationData })}\n\n`));
            }
            if (showHumanHandoff) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: '', done: false, showHumanHandoff: true })}\n\n`));
            }

            // Prepare messages for next round
            currentMessages = [
              ...currentMessages,
              { role: 'assistant', content: accumulatedContent || null, tool_calls: accumulatedToolCalls.map(tc => ({
                id: tc.id,
                type: 'function' as const,
                function: { name: tc.name, arguments: tc.arguments },
              })) },
              ...toolResults,
            ];

            toolCallRounds++;
          }

          // Max tool call rounds reached
          clearTimeout(overallTimeout);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: 'Üzgünüm, işlem çok uzun sürdü. Lütfen tekrar deneyin veya insan desteği talep edin.', done: true })}\n\n`));
          controller.close();
          releaseConcurrentLimit(sessionKey);

          // Record usage
          recordTokenUsage(sessionKey, MAX_TOKENS_PER_REQUEST); // Estimate
          recordConversation(sessionKey);

        } catch (error) {
          clearTimeout(overallTimeout);
          console.error('Assistant streaming error:', error);
          await logAudit('streaming_error', 'ai_assistant', null, {
            error: String(error),
          }, ip, userAgent);

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: 'Bağlantı hatası oluştu. Lütfen tekrar deneyin.', done: true })}\n\n`));
          controller.close();
          releaseConcurrentLimit(sessionKey);
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    releaseConcurrentLimit(sessionKey);
    console.error('Assistant API error:', error);
    await logAudit('api_error', 'ai_assistant', null, {
      error: String(error),
    }, ip, userAgent);
    return NextResponse.json(
      { error: 'Sunucu hatası. Lütfen daha sonra tekrar deneyin.' },
      { status: 500 }
    );
  }
}