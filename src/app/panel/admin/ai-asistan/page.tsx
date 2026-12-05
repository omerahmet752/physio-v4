import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Bot, Settings, Save, Zap, CheckCircle, AlertCircle, Clock, BarChart2, RefreshCw, WifiOff, Terminal, MessageSquare, Calendar, Users, Shield, Edit3, FileText, Brain, Mic, Volume2, SlidersHorizontal, Key, Activity, TrendingUp, AlertTriangle, Lock, ShieldCheck, Users as UsersIcon, HelpCircle, Info } from 'lucide-react';
import { formatDate, formatDateTime, cn } from '@/lib/utils';
import { AIAsistanClient } from '@/components/admin/AIAsistanClient';

export const metadata: Metadata = {
  title: 'AI Asistanı - Yönetim Paneli',
  description: 'NVIDIA API konfigürasyonu, bağlantı testi ve kullanım istatistikleri',
};

interface AIAsistanConfig {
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

const NVIDIA_KNOWN_MODELS = [
  { id: 'moonshotai/kimi-k3.1-pro', name: 'Kimi K3.1 Pro', description: 'Moonshot AI\'nın gelişmiş reasoning modeli (NVIDIA)' },
  { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B Instruct', description: 'Genel amaçlı, güçlü model' },
  { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B Instruct', description: 'Hızlı, hafif model' },
  { id: 'nvidia/nemotron-3-ultra', name: 'Nemotron 3 Ultra', description: 'NVIDIA\'nın en güçlü modeli' },
  { id: 'google/gemma-2-9b-it', name: 'Gemma 2 9B IT', description: 'Google\'ın açık kaynak modeli' },
  { id: 'mistralai/mixtral-8x7b-instruct-v0.1', name: 'Mixtral 8x7B Instruct', description: 'Mistral\'ın mixture-of-experts modeli' },
  { id: 'mistralai/mistral-7b-instruct-v0.2', name: 'Mistral 7B Instruct v0.2', description: 'Hızlı ve verimli Mistral modeli' },
  { id: 'microsoft/phi-3-medium-128k-instruct', name: 'Phi-3 Medium 128K', description: 'Microsoft\'un uzun context modeli' },
  { id: 'meta/llama-3.2-3b-instruct', name: 'Llama 3.2 3B Instruct', description: 'Küçük ve hızlı Llama modeli' },
  { id: 'nvidia/nemotron-4-340b-instruct', name: 'Nemotron 4 340B Instruct', description: 'NVIDIA\'nın yeni nesil ultra modeli' },
];

const TONE_OPTIONS = [
  { value: 'samimi', label: 'Samimi', description: 'Sıcak, dostça ve empati dolu ton', icon: UsersIcon },
  { value: 'profesyonel', label: 'Profesyonel', description: 'Resmi, yetkin ve güven veren ton', icon: Shield },
  { value: 'dogal', label: 'Doğal', description: 'Akıcı, konuşma diline yakın ton', icon: MessageSquare },
];

const KNOWLEDGE_SOURCE_TYPES = [
  { value: 'FAQ', label: 'Sık Sorulan Sorular (FAQ)', description: 'Onaylanmış SSS içerikleri', icon: HelpCircle },
  { value: 'SERVICE', label: 'Hizmetler', description: 'Fizyoterapi hizmet detayları', icon: Activity },
  { value: 'ABOUT', label: 'Hakkımızda', description: 'Klinik ve ekib hakkında bilgiler', icon: Info },
  { value: 'BLOG_POST', label: 'Blog Yazıları', description: 'Sağlık ve fizyoterapi makaleleri', icon: FileText },
  { value: 'CONTACT_INFO', label: 'İletişim Bilgileri', description: 'Adres, telefon, çalışma saatleri', icon: UsersIcon },
];

const DEFAULT_CONFIG: AIAsistanConfig = {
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

async function getAiConfig(): Promise<AIAsistanConfig> {
  const setting = await prisma.setting.findUnique({
    where: { key: 'ai_assistant_config' },
  });

  if (!setting) {
    return DEFAULT_CONFIG;
  }

  try {
    const stored = JSON.parse(setting.value);
    return { ...DEFAULT_CONFIG, ...stored };
  } catch {
    return DEFAULT_CONFIG;
  }
}

async function getErrorLogs() {
  return prisma.auditLog.findMany({
    where: {
      entity: 'ai_assistant',
      action: { in: ['error', 'api_error', 'rate_limit_exceeded', 'streaming_error', 'rate_limit_global_exceeded', 'rate_limit_session_exceeded'] },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { action: true, entityId: true, oldData: true, newData: true, ip: true, createdAt: true },
  });
}

async function getAppointmentCounts() {
  const [
    totalAppointments,
    todayAppointments,
    pendingAppointments,
    confirmedAppointments,
    aiCreatedAppointments,
  ] = await Promise.all([
    prisma.appointment.count(),
    prisma.appointment.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),
    prisma.appointment.count({ where: { status: 'PENDING' } }),
    prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
    // AI-created appointments tracked via audit log since source enum doesn't have AI_ASSISTANT
    prisma.auditLog.count({
      where: {
        entity: 'appointment',
        action: 'appointment_created',
        newData: {
          path: ['source'],
          equals: 'AI_ASSISTANT',
        },
      },
    }),
  ]);

  return { totalAppointments, todayAppointments, pendingAppointments, confirmedAppointments, aiCreatedAppointments };
}

async function getApprovedFAQs() {
  return prisma.cMSContent.findMany({
    where: {
      type: 'FAQ',
      status: 'PUBLISHED',
    },
    select: { id: true, title: true, slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });
}

export default async function AIAsistanPage() {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const [config, errorLogs, appointmentCounts, approvedFAQs] = await Promise.all([
    getAiConfig(),
    getErrorLogs(),
    getAppointmentCounts(),
    getApprovedFAQs(),
  ]);

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest flex items-center gap-3"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Bot className="h-8 w-8 text-champagne" />
            AI Asistanı
          </h1>
          <p className="text-text-muted mt-1">NVIDIA API konfigürasyonu, model ayarları, bilgi kaynakları ve kullanım analitiği</p>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="surface-white border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-champagne/10 flex items-center justify-center">
              <Bot className="h-6 w-6 text-champagne" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Asistan Durumu</p>
              <p className="font-semibold text-deep-forest">
                {config.enabled ? 'Aktif' : 'Pasif'}
              </p>
            </div>
          </div>
        </div>
        <div className="surface-white border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Bugünkü Randevular</p>
              <p className="font-semibold text-deep-forest">{appointmentCounts.todayAppointments}</p>
            </div>
          </div>
        </div>
        <div className="surface-white border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">AI Oluşturulan Randevular</p>
              <p className="font-semibold text-deep-forest">{appointmentCounts.aiCreatedAppointments}</p>
            </div>
          </div>
        </div>
        <div className="surface-white border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Bekleyen</p>
              <p className="font-semibold text-deep-forest">{appointmentCounts.pendingAppointments}</p>
            </div>
          </div>
        </div>
        <div className="surface-white border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Onaylanmış SSS</p>
              <p className="font-semibold text-deep-forest">{approvedFAQs.length}</p>
            </div>
          </div>
        </div>
      </div>

      <form action="/api/panel/admin/ai-asistan/settings" method="POST" className="space-y-6">
        {/* Temel Ayarlar */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Settings className="h-5 w-5 text-champagne" />
            Temel Ayarlar
          </legend>

          <div className="space-y-4">
            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label className="text-sm font-medium text-text-muted pt-1">
                Asistan Durumu
                <p className="text-xs text-text-subtle mt-0.5">Asistanı siteye ekler/kaldırır</p>
              </label>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="enabled"
                    defaultChecked={config.enabled}
                    className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-text">Etkin</span>
                </label>
                <span className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  config.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                )}>
                  {config.enabled ? 'Aktif' : 'Pasif'}
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label className="text-sm font-medium text-text-muted pt-1">
                Sağlayıcı
                <p className="text-xs text-text-subtle mt-0.5">Yapay zeka servis sağlayıcısı</p>
              </label>
              <div>
                <select
                  name="provider"
                  defaultValue={config.provider}
                  className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  disabled
                >
                  <option value="nvidia">NVIDIA</option>
                </select>
                <p className="text-xs text-text-subtle mt-1">Şu an için sadece NVIDIA desteklenmektedir.</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="model" className="text-sm font-medium text-text-muted pt-1">
                Model Seçimi
                <p className="text-xs text-text-subtle mt-0.5">Kullanılacak NVIDIA modeli</p>
              </label>
              <select
                id="model"
                name="model"
                defaultValue={config.model}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              >
                {NVIDIA_KNOWN_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="baseUrl" className="text-sm font-medium text-text-muted pt-1">
                API Base URL
                <p className="text-xs text-text-subtle mt-0.5">NVIDIA API uç noktası</p>
              </label>
              <input
                type="text"
                id="baseUrl"
                name="baseUrl"
                defaultValue={config.baseUrl}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </fieldset>

        {/* Karşılama Mesajı ve Ton */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <MessageSquare className="h-5 w-5 text-champagne" />
            Karşılama Mesajı ve Konuşma Tonu
          </legend>

          <div className="space-y-4">
            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="welcomeMessage" className="text-sm font-medium text-text-muted pt-1">
                Karşılama Mesajı
                <p className="text-xs text-text-subtle mt-0.5">Sohbet başladığında gösterilecek ilk mesaj</p>
              </label>
              <textarea
                id="welcomeMessage"
                name="welcomeMessage"
                defaultValue={config.welcomeMessage}
                rows={4}
                className="w-full max-w-2xl px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="Merhaba! Size nasıl yardımcı olabilirim?"
              />
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label className="text-sm font-medium text-text-muted pt-1">
                Konuşma Tonu
                <p className="text-xs text-text-subtle mt-0.5">Asistanın iletişim stilini seçin</p>
              </label>
              <div className="flex flex-wrap gap-3">
                {TONE_OPTIONS.map((tone) => (
                  <label
                    key={tone.value}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all',
                      config.tone === tone.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-champagne text-text-muted'
                    )}
                  >
                    <input
                      type="radio"
                      name="tone"
                      value={tone.value}
                      defaultChecked={config.tone === tone.value}
                      className="sr-only"
                    />
                    <tone.icon className="h-5 w-5" />
                    <div>
                      <p className="font-medium text-sm">{tone.label}</p>
                      <p className="text-xs text-text-subtle">{tone.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </fieldset>

        {/* Bilgi Kaynakları */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Brain className="h-5 w-5 text-champagne" />
            Bilgi Kaynakları (CMS İçerik Türleri)
          </legend>

          <p className="text-sm text-text-muted mb-4">Asistanın cevap verirken kullanabileceği içerik türlerini seçin. Sadece yayımlanmış (PUBLISHED) içerikler kullanılır.</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {KNOWLEDGE_SOURCE_TYPES.map((source) => (
              <label
                key={source.value}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                  config.knowledgeSources.includes(source.value)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-champagne'
                )}
              >
                <input
                  type="checkbox"
                  name="knowledgeSources"
                  value={source.value}
                  defaultChecked={config.knowledgeSources.includes(source.value)}
                  className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <source.icon className="h-5 w-5 text-champagne" />
                    <p className="font-medium text-sm text-deep-forest">{source.label}</p>
                  </div>
                  <p className="text-xs text-text-subtle mt-0.5">{source.description}</p>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Onaylanmış SSS İçerikleri */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <HelpCircle className="h-5 w-5 text-champagne" />
            Onaylanmış SSS İçerikleri
          </legend>

          <p className="text-sm text-text-muted mb-4">
            Asistanın kullanabileceği SSS başlıklarını seçin. Seçilmeyenler asistan tarafından kullanılmaz.
          </p>

          {approvedFAQs.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-text-muted mx-auto mb-3" />
              <p className="text-text-muted">Henüz yayımlanmış SSS içeriği yok.</p>
              <p className="text-xs text-text-subtle mt-1">CMS &gt; SSS bölümünden içerik ekleyip yayımlayın.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-auto">
              {approvedFAQs.map((faq) => (
                <label
                  key={faq.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                    config.approvedFAQs.includes(faq.id)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-champagne'
                  )}
                >
                  <input
                    type="checkbox"
                    name="approvedFAQs"
                    value={faq.id}
                    defaultChecked={config.approvedFAQs.includes(faq.id)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-deep-forest truncate">{faq.title}</p>
                    <p className="text-xs text-text-subtle">{faq.slug} • {formatDate(faq.updatedAt)}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </fieldset>

        {/* İnsan Desteğine Yönlendirme Kuralları */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <UsersIcon className="h-5 w-5 text-champagne" />
            İnsan Desteğine Yönlendirme Kuralları
          </legend>

          <textarea
            name="humanHandoffRules"
            defaultValue={config.humanHandoffRules}
            rows={4}
            className="w-full max-w-2xl px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            placeholder="Kullanıcı insan destek istediğinde..."
          />

          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Sabit Güvenlik Kuralları (Düzenlenemez)</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Tıbbi teşhis koyma, ilaç önerme, kesin iyileşme garantisi verme</li>
                  <li>Kişisel tanımlayıcı bilgiler (PII) koruma - hiçbir PII toplanmaz/gönderilmez</li>
                  <li>Acil durumlarda (göğüs ağrısı, nefes darlığı, bilinci kapalı vb.) 112 acil servise yönlendirme</li>
                </ul>
              </div>
            </div>
          </div>
        </fieldset>

        {/* Randevu Oluşturma Yetkisi */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Calendar className="h-5 w-5 text-champagne" />
            Randevu Oluşturma Yetkisi
          </legend>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="appointmentCreationEnabled"
                defaultChecked={config.appointmentCreationEnabled}
                className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm text-text">Asistanın randevu oluşturma yetkisi olsun</span>
            </label>
          </div>

          <p className="text-xs text-text-subtle mt-2">Kapalıysa asistan sadece musaitlik sorgulayabilir, randevu oluşturamaz.</p>
        </fieldset>

        {/* Kullanım Limitleri */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <SlidersHorizontal className="h-5 w-5 text-champagne" />
            Kullanım Limitleri
          </legend>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="dailyTokenLimit" className="text-sm font-medium text-text-muted pt-1">
                Günlük Token Limit
                <p className="text-xs text-text-subtle mt-0.5">Günde maksimum token kullanımı</p>
              </label>
              <input
                type="number"
                id="dailyTokenLimit"
                name="dailyTokenLimit"
                defaultValue={config.dailyTokenLimit}
                min={1000}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="monthlyTokenLimit" className="text-sm font-medium text-text-muted pt-1">
                Aylık Token Limit
                <p className="text-xs text-text-subtle mt-0.5">Ayda maksimum token kullanımı</p>
              </label>
              <input
                type="number"
                id="monthlyTokenLimit"
                name="monthlyTokenLimit"
                defaultValue={config.monthlyTokenLimit}
                min={10000}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="dailyConversationLimit" className="text-sm font-medium text-text-muted pt-1">
                Günlük Konuşma Limit
                <p className="text-xs text-text-subtle mt-0.5">Günde maksimum sohbet sayısı</p>
              </label>
              <input
                type="number"
                id="dailyConversationLimit"
                name="dailyConversationLimit"
                defaultValue={config.dailyConversationLimit}
                min={10}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
              <label htmlFor="monthlyConversationLimit" className="text-sm font-medium text-text-muted pt-1">
                Aylık Konuşma Limit
                <p className="text-xs text-text-subtle mt-0.5">Ayda maksimum sohbet sayısı</p>
              </label>
              <input
                type="number"
                id="monthlyConversationLimit"
                name="monthlyConversationLimit"
                defaultValue={config.monthlyConversationLimit}
                min={100}
                className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </fieldset>

        {/* Client Component: Connection Test & Stats */}
        <AIAsistanClient />

        {/* Hata Kayıtları */}
        <fieldset className="surface-white border border-border rounded-2xl p-6">
          <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Terminal className="h-5 w-5 text-champagne" />
            Hata Kayıtları (Son 50)
          </legend>
          <div className="space-y-2 max-h-96 overflow-auto">
            {errorLogs.length === 0 ? (
              <p className="text-text-muted text-center py-8">Hata kaydı bulunamadı</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-text-muted">
                    <th className="pb-2 pr-4">Zaman</th>
                    <th className="pb-2 pr-4">Eylem</th>
                    <th className="pb-2 pr-4">IP</th>
                    <th className="pb-2 pr-4">Detay</th>
                  </tr>
                </thead>
                <tbody>
                  {errorLogs.map((log, i) => (
                    <tr key={i} className="border-b border-border-hairline hover:bg-surface-muted">
                      <td className="py-2 pr-4 text-text-subtle">{formatDateTime(log.createdAt)}</td>
                      <td className="py-2 pr-4">
                        <span className={cn(
                          'px-2 py-0.5 rounded text-xs font-medium',
                          log.action === 'rate_limit_exceeded' || log.action === 'rate_limit_global_exceeded' || log.action === 'rate_limit_session_exceeded'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        )}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-text-muted font-mono">{log.ip || '-'}</td>
                      <td className="py-2 pr-4 text-text-muted max-w-xs truncate block">
                        {log.newData ? JSON.stringify(log.newData).slice(0, 100) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </fieldset>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Ayarları Kaydet
          </button>
          <span className="text-sm text-text-muted">
            NVIDIA_API_KEY ortam değişkeni .env.local içinde tanımlanmalıdır (sunucu tarafında, istemciye asla döndürülmez).
          </span>
        </div>
      </form>
    </div>
  );
}