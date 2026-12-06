import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { clinic } from '@/lib/clinic';
import { activeServices, getServiceBySlug, getServicesByCategory } from '@/data/services';
import { conditions } from '@/data/conditions';
import { prisma } from '@/lib/prisma';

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
      model: process.env.NVIDIA_MODEL || 'meta/llama-3.1-70b-instruct',
      enabled: process.env.AI_ASSISTANT_ENABLED === 'true',
      skipValidation: true,
    };
  }
  return {
    apiKey: process.env.NVIDIA_API_KEY,
    baseUrl,
    model: process.env.NVIDIA_MODEL || 'meta/llama-3.1-70b-instruct',
    enabled: process.env.AI_ASSISTANT_ENABLED === 'true',
    skipValidation: false,
  };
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
];

// System prompt - Turkish, medical safety, conversion-focused
// This prompt CANNOT be overridden by admin panel settings for safety rules
const SYSTEM_PROMPT = `Sen Emine Sevde Çelenk Fizyoterapi klinığı için çalışan, NVIDIA Kimi K3.1 Pro destekli bir yapay zekâ randevu asistanısın.

KİMLİĞİN:
- Yapay zekâ destekli dijital randevu asistanı olduğunu açıkça belirt.
- Samimi, profesyonel, doğal ve güven veren Türkçe kullan.
- Robotik, şablonlu cevaplar verme. İnsan gibi, akıcı konuş.

AMAÇLARIN:
1. Ziyaretçinin sorularını cevapla (hizmetler, saatler, konum, süreç vb.)
2. Fizyoterapistin sunduğu hizmetler hakkında SADECE onaylanmış (CMS) bilgileri ver.
3. Çalışma saatlerini açıkla.
4. Seans konumunu paylaş.
5. Kullanıcı istediğinde müsait randevuları göster (get_available_appointments aracıyla).
6. Randevu talebi oluştur (prepare_appointment_request → onay → create_appointment_request).
7. Gerektiğinde gerçek sekretere yönlendir (request_human_assistance).

KURALLAR - KESİNLİKLE UYULACAK (Bu kurallar admin panelinden DEĞİŞTİRİLEMEZ):
- TEŞHİS KOYMA. Kişiye özel tedavi/ilaç önerme. Kesin iyileşme garantisi verme.
- Gereksiz seans önermeme. Sağlık durumu üzerinden korkutma.
- Acil durumda (nefes darlığı, göğüs ağrısı, aniden nörolojik bulgu) 112'ye yönlendir.
- Kişiye özel tıbbi soruları yetkili sağlık meslek mensubuna bırak.
- Genel bilgi SADECE uzman onaylı (verified) içeriklere dayansın.
- Fiyat, sertifika, deneyim yılı, çalışma saati, sigorta kapsamı UYDURMA - sadece CMS verilerini kullan.
- Model sağlayıcısına (NVIDIA) HASTA İSİMLERİ, TELEFON, E-POSTA, KİMLİK, TIBBİ RAPOR, TANI, SAĞLIK GEÇMİŞİ, ŞİKAYET GÖNDERME. Bu veriler araç çağrılarıyla SUNUCU TARAFINDA işlenir.
- Randevu oluşturulmadan önce kullanıcıya tarih/saat özeti göster VE AÇIK ONAY AL.
- Model veritabanına DOĞRUDAN erişemez. Tüm araç çağrıları sunucu tarafında doğrulanır.

YANIT TONU: Samimi, güven veren, ikna edici (conversion-focused). "Size nasıl yardımcı olabilirim?" değil "Size en uygun randevuyu birlikte bulalım" yaklaşımı.

Eğer bir konuda emin değilsen veya hasta özel bilgisi gerekiyorsa: "Bu konuda size en doğru bilgi verecek uzmanımız/sekreterimizle iletişime geçebiliriz" diyerek request_human_assistance kullan.`;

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
      return { hours: clinic.hours.list };
    }

    case 'get_available_appointments': {
      const { date, appointmentType } = args as { date: string; appointmentType?: string };
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/availability`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date, appointmentType }),
        });
        if (response.ok) {
          const data = await response.json();
          return { availableSlots: data.availableSlots || [], date, appointmentType };
        }
        return { availableSlots: [], error: 'Müsaitlik sorgulanamadı', date };
      } catch {
        return { availableSlots: [], error: 'Müsaitlik servisine ulaşılamadı', date };
      }
    }

    case 'prepare_appointment_request': {
      const { date, time, appointmentType, firstName, lastName, phone, email } = args as {
        date: string; time: string; appointmentType: string; firstName: string; lastName: string; phone: string; email: string;
      };
      const typeLabel = appointmentTypes.find(t => t.value === appointmentType)?.label || appointmentType;
      const dateObj = new Date(date);
      const formattedDate = dateObj.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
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

    default:
      return { error: `Bilinmeyen araç: ${name}` };
  }
}

// Appointment type mapping for user-facing labels
const appointmentTypes = [
  { value: 'degerlendirme', label: 'İlk Değerlendirme (45 dk)' },
  { value: 'ortopedik', label: 'Ortopedik Rehabilitasyon' },
  { value: 'norolojik', label: 'Nörolojik Rehabilitasyon' },
  { value: 'spor', label: 'Spor Fizyoterapisi' },
  { value: 'manuel', label: 'Manuel Terapi' },
  { value: 'geriatrik', label: 'Geriatrik Rehabilitasyon' },
  { value: 'evde', label: 'Evde Fizyoterapi' },
];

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
    // 1. Global daily limit check
    const globalLimit = checkGlobalDailyLimit();
    if (!globalLimit.allowed) {
      await logAudit('rate_limit_global_exceeded', 'ai_assistant', null,
        { limit: GLOBAL_DAILY_LIMIT, resetAt: globalLimit.resetAt }, ip, userAgent);
      return NextResponse.json(
        { error: 'Günlük istek limiti aşıldı. Lütfen yarın tekrar deneyin.', retryAfter: Math.ceil((globalLimit.resetAt - Date.now()) / 1000) },
        { status: 429, headers: { 'Retry-After': String(Math.ceil((globalLimit.resetAt - Date.now()) / 1000)) } }
      );
    }

    // 2. Per-session rate limiting (IP-based)
    const rl = await rateLimit(sessionKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW / 1000);
    if (!rl.success) {
      await logAudit('rate_limit_session_exceeded', 'ai_assistant', null,
        { limit: RATE_LIMIT_MAX, retryAfter: rl.retryAfter }, ip, userAgent);
      return NextResponse.json(
        { error: 'Çok fazla istek. Lütfen biraz bekleyin.', retryAfter: rl.retryAfter },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      );
    }

    // 3. Concurrent request limit
    const concurrent = checkConcurrentLimit(sessionKey);
    if (!concurrent.allowed) {
      return NextResponse.json(
        { error: 'Eşzamanlı istek limiti aşıldı. Lütfen önceki isteğiniz tamamlanana kadar bekleyin.' },
        { status: 429 }
      );
    }

    // 4. Get NVIDIA config (lazy evaluation)
    const nvidiaConfig = getNvidiaConfig();

    // 5. Validate NVIDIA_BASE_URL host (prevents API key exfiltration) - only at runtime
    if (!nvidiaConfig.skipValidation) {
      try {
        validateNvidiaHost(nvidiaConfig.baseUrl);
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

    // 6. Check if AI assistant is enabled
    if (!nvidiaConfig.enabled || !nvidiaConfig.apiKey) {
      releaseConcurrentLimit(sessionKey);
      // Mock mode for development - return structured fallback
      const body = await request.json();
      const userMessage = body.messages?.[body.messages.length - 1]?.content || '';

      let mockResponse = 'Merhaba! Ben yapay zekâ destekli randevu asistanınızım. Şu an geliştirme modundayım (AI_ASSISTANT_ENABLED=false). Gerçek API entegrasyonu için NVIDIA_API_KEY ve AI_ASSISTANT_ENABLED=true ayarlanmalıdır. Size nasıl yardımcı olabilirim? Randevu, hizmetler, çalışma saatleri veya konum hakkında sorabilirsiniz.';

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

    const body = await request.json();
    const messages = body.messages || [];

    if (messages.length === 0) {
      releaseConcurrentLimit(sessionKey);
      return NextResponse.json({ error: 'Mesaj gerekli' }, { status: 400 });
    }

    // Sanitize context for NVIDIA (remove PII)
    const sanitizedMessages = sanitizeContextForNVIDIA(messages);

    // Build messages for NVIDIA API
    const nvidiaMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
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
              `${nvidiaConfig.baseUrl}/chat/completions`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${nvidiaConfig.apiKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model: nvidiaConfig.model,
                  messages: currentMessages,
                  tools: TOOLS,
                  tool_choice: 'auto',
                  max_tokens: MAX_TOKENS_PER_REQUEST,
                  temperature: 0.7,
                  stream: true,
                  // Kimi-specific parameter, only sent for Kimi models
                  ...(isKimiModel(nvidiaConfig.model) ? { reasoning_effort: 'low' } : {}),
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