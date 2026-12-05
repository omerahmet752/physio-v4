'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, CheckCircle, AlertCircle, Loader2, BarChart2, Terminal, MessageSquare, Clock, Calendar, Zap, TrendingUp, AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatDateTime } from '@/lib/utils';

interface AIStats {
  totalRequests: number;
  last7DaysRequests: number;
  uniqueIps: number;
  errors: number;
  successRate: number;
  failureRate: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  estimatedTokens: number;
  actionCounts: Record<string, number>;
  appointmentFlow: {
    slot_queries: number;
    prepare_requests: number;
    appointments_created: number;
    human_handoffs: number;
  };
  dailyChart: Array<{ date: string; count: number }>;
  errorBreakdown: Record<string, number>;
  modelInfo: {
    model: string;
    baseUrl: string;
    enabled: boolean;
  };
  rateLimit: { enabled: boolean; maxPerMinute: number; globalDailyLimit: number; maxConcurrent: number; maxTokensPerRequest: number; timeoutSeconds: number };
  tokenUsage: {
    daily: number;
    monthly: number;
    dailyLimit: number;
    monthlyLimit: number;
    dailyPercent: number;
    monthlyPercent: number;
  };
  conversationUsage: {
    daily: number;
    monthly: number;
    dailyLimit: number;
    monthlyLimit: number;
    dailyPercent: number;
    monthlyPercent: number;
  };
}

interface TestResult {
  success: boolean;
  status: string;
  message: string;
  latency?: number;
  reply?: string;
  modelReported?: string;
}

export function AIAsistanClient() {
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [stats, setStats] = useState<AIStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Load stats on mount
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/panel/admin/ai-asistan/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestLoading(true);
    setTestResult(null);
    document.getElementById('test-status')?.classList.remove('hidden');
    document.getElementById('test-result')?.classList.add('hidden');
    document.getElementById('test-output')?.classList.add('hidden');

    try {
      const response = await fetch('/api/panel/admin/ai-asistan/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      setTestResult(data);
      showTestOutput(data);
    } catch (error) {
      setTestResult({ success: false, status: 'ERROR', message: 'İstek başarısız' });
      showTestOutput({ success: false, status: 'ERROR', message: 'İstek başarısız' });
    } finally {
      setTestLoading(false);
      document.getElementById('test-status')?.classList.add('hidden');
      document.getElementById('test-result')?.classList.remove('hidden');
      document.getElementById('test-output')?.classList.remove('hidden');
    }
  };

  const showTestOutput = (data: TestResult) => {
    const outputEl = document.getElementById('test-output');
    const resultEl = document.getElementById('test-result');
    if (!outputEl || !resultEl) return;

    const statusColors = {
      CONNECTED: 'text-emerald-600',
      NOT_CONFIGURED: 'text-amber-600',
      INVALID_KEY: 'text-red-600',
      ERROR: 'text-red-600',
      NETWORK_ERROR: 'text-red-600',
    };

    const color = statusColors[data.status as keyof typeof statusColors] || 'text-text';

    outputEl.textContent = JSON.stringify(data, null, 2);
    resultEl.innerHTML = `
      <span class="${cn('font-medium', color)}">
        ${data.success ? '<svg class="h-4 w-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>' : '<svg class="h-4 w-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'}
        ${data.message}
      </span>
      ${data.latency ? ` <span class="text-text-muted">(${data.latency}ms)</span>` : ''}
    `;
  };

  if (!stats && statsLoading) {
    return (
      <div id="stats-container" className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="animate-pulse flex items-center gap-2 text-text-muted">
            <div className="w-4 h-4 rounded-full bg-champagne/30" />
            <span>İstatistikler yükleniyor...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Bağlantı Testi */}
      <fieldset className="surface-white border border-border rounded-2xl p-6">
        <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          <WifiOff className="h-5 w-5 text-champagne" />
          API Bağlantı Testi
        </legend>
        <div className="space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <button
              type="button"
              id="test-connection-btn"
              onClick={handleTestConnection}
              disabled={testLoading}
              className={cn(
                'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors',
                testLoading ? 'bg-surface-muted text-text-muted cursor-not-allowed' : 'bg-forest text-white hover:bg-champagne'
              )}
            >
              {testLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {testLoading ? 'Test Ediliyor...' : 'Bağlantıyı Test Et'}
            </button>
            <span id="test-status" className={cn('text-sm text-text-muted', testLoading ? '' : 'hidden')}>
              Test ediliyor...
            </span>
            <span id="test-result" className="text-sm hidden"></span>
          </div>
          <pre
            id="test-output"
            className={cn(
              'bg-surface-muted border border-border rounded-xl p-4 text-sm font-mono text-text-muted max-h-64 overflow-auto',
              testResult ? '' : 'hidden'
            )}
          >
            {testResult ? JSON.stringify(testResult, null, 2) : ''}
          </pre>
        </div>
      </fieldset>

      {/* Kullanım İstatistikleri */}
      <fieldset className="surface-white border border-border rounded-2xl p-6">
        <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          <BarChart2 className="h-5 w-5 text-champagne" />
          Kullanım İstatistikleri (Son 30 Gün)
        </legend>
        <div id="stats-container" className="space-y-4">
          {stats && (
            <>
              {/* Özet Kartlar */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4">
                <StatCard label="Toplam İstek" value={stats.totalRequests} icon={<MessageSquare className="h-5 w-5 text-champagne" />} />
                <StatCard label="Son 7 Gün" value={stats.last7DaysRequests} icon={<Clock className="h-5 w-5 text-blue-600" />} />
                <StatCard label="Benzersiz Ziyaretçi" value={stats.uniqueIps} icon={<Terminal className="h-5 w-5 text-emerald-600" />} />
                <StatCard label="Hatalar" value={stats.errors} icon={<AlertCircle className="h-5 w-5 text-red-600" />} />
                <StatCard label="Başarı Oranı" value={`${stats.successRate}%`} icon={<CheckCircle className="h-5 w-5 text-emerald-600" />} />
                <StatCard label="Ort. Gecikme" value={`${stats.avgLatencyMs}ms`} icon={<Clock className="h-5 w-5 text-amber-600" />} />
              </div>

              {/* Token Kullanımı */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-champagne" />
                  Token Kullanımı
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <UsageBar
                    label="Günlük"
                    used={stats.tokenUsage.daily}
                    limit={stats.tokenUsage.dailyLimit}
                    percent={stats.tokenUsage.dailyPercent}
                    color="blue"
                  />
                  <UsageBar
                    label="Aylık"
                    used={stats.tokenUsage.monthly}
                    limit={stats.tokenUsage.monthlyLimit}
                    percent={stats.tokenUsage.monthlyPercent}
                    color="purple"
                  />
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.estimatedTokens.toLocaleString()}</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Tahmini Toplam Token</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.failureRate}%</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Hata Oranı</p>
                  </div>
                </div>
              </div>

              {/* Konuşma Kullanımı */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-champagne" />
                  Konuşma Kullanımı
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <UsageBar
                    label="Günlük"
                    used={stats.conversationUsage.daily}
                    limit={stats.conversationUsage.dailyLimit}
                    percent={stats.conversationUsage.dailyPercent}
                    color="emerald"
                  />
                  <UsageBar
                    label="Aylık"
                    used={stats.conversationUsage.monthly}
                    limit={stats.conversationUsage.monthlyLimit}
                    percent={stats.conversationUsage.monthlyPercent}
                    color="teal"
                  />
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.appointmentFlow.appointments_created}</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Oluşturulan Randevu</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.appointmentFlow.human_handoffs}</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">İnsan Destek Talebi</p>
                  </div>
                </div>
              </div>

              {/* Randevu Akışı */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-champagne" />
                  Randevu Akışı
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FlowStat label="Slot Sorguları" value={stats.appointmentFlow.slot_queries} color="blue" />
                  <FlowStat label="Hazırlık İstekleri" value={stats.appointmentFlow.prepare_requests} color="amber" />
                  <FlowStat label="Oluşturulan Randevu" value={stats.appointmentFlow.appointments_created} color="emerald" />
                  <FlowStat label="İnsan Destek Talebi" value={stats.appointmentFlow.human_handoffs} color="red" />
                </div>
              </div>

              {/* Eylem Dağılımı */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-champagne" />
                  Eylem Dağılımı
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {Object.entries(stats.actionCounts).map(([action, count]) => (
                    <div key={action} className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-border-hairline">
                      <span className="text-sm font-medium text-text capitalize">{action.replace(/_/g, ' ')}</span>
                      <span className="text-sm font-semibold text-champagne">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Günlük Grafik */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-champagne" />
                  Günlük İstekler (Son 14 Gün)
                </h4>
                <div className="space-y-2 max-h-48 overflow-auto">
                  {stats.dailyChart.slice(-14).map((day) => (
                    <div key={day.date} className="flex items-center gap-3">
                      <span className="text-xs text-text-muted font-mono w-24">{formatDate(new Date(day.date))}</span>
                      <div className="flex-1 h-4 bg-white rounded border border-border-hairline relative overflow-hidden">
                        <div
                          className="bg-champagne h-full rounded-r"
                          style={{ width: stats.totalRequests > 0 ? `${Math.max(2, (day.count / Math.max(...stats.dailyChart.map(d => d.count))) * 100)}%` : '0%' }}
                        />
                      </div>
                      <span className="text-sm font-medium text-deep-forest w-12 text-right">{day.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Performans Metrikleri */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-champagne" />
                  Performans Metrikleri
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.avgLatencyMs}ms</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Ortalama Gecikme</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.p95LatencyMs}ms</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">P95 Gecikme</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.estimatedTokens.toLocaleString()}</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Tahmini Token</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-lg border border-border-hairline">
                    <p className="font-display font-semibold text-2xl text-deep-forest">{stats.failureRate}%</p>
                    <p className="text-xs text-text-muted uppercase tracking-wide">Hata Oranı</p>
                  </div>
                </div>
              </div>

              {/* Hata Dağılımı */}
              {Object.keys(stats.errorBreakdown).length > 0 && (
                <div className="surface-muted border border-border rounded-xl p-4">
                  <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    Hata Dağılımı
                  </h4>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {Object.entries(stats.errorBreakdown).map(([error, count]) => (
                      <div key={error} className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-border-hairline">
                        <span className="text-sm font-medium text-text capitalize">{error.replace(/_/g, ' ')}</span>
                        <span className="text-sm font-semibold text-red-600">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Model Bilgisi */}
              <div className="surface-muted border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-champagne" />
                  Model Bilgisi
                </h4>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-text-muted">Model</p>
                    <p className="font-mono font-medium text-deep-forest">{stats.modelInfo.model}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Base URL</p>
                    <p className="font-mono font-medium text-deep-forest truncate">{stats.modelInfo.baseUrl}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Durum</p>
                    <span className={cn(
                      'px-2 py-0.5 rounded text-xs font-medium',
                      stats.modelInfo.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    )}>
                      {stats.modelInfo.enabled ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rate Limit Bilgisi */}
              <div className="flex items-center gap-4 p-4 bg-ivory border border-border rounded-xl">
                <span className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium',
                  stats.rateLimit.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                )}>
                  Rate Limit: {stats.rateLimit.enabled ? 'Aktif' : 'Pasif'}
                </span>
                <span className="text-sm text-text-muted">
                  IP/dk: {stats.rateLimit.maxPerMinute} • Günlük: {stats.rateLimit.globalDailyLimit} • Eşzamanlı: {stats.rateLimit.maxConcurrent}
                </span>
                <span className="text-sm text-text-muted">
                  Token/req: {stats.rateLimit.maxTokensPerRequest} • Timeout: {stats.rateLimit.timeoutSeconds}s
                </span>
              </div>

              {/* Güvenlik Kuralları (Sabit) */}
              <div className="surface-white border border-border rounded-xl p-4">
                <h4 className="font-semibold text-deep-forest mb-3 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Sabit Güvenlik Kuralları (Düzenlenemez)
                </h4>
                <ul className="space-y-2 text-sm text-text-muted">
                  <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-600 flex-shrink-0" /> Tıbbi teşhis koyma, ilaç önerme, kesin iyileşme garantisi verme</li>
                  <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-600 flex-shrink-0" /> Kişisel tanımlayıcı bilgiler (PII) koruma - hiçbir PII toplanmaz/gönderilmez</li>
                  <li className="flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-600 flex-shrink-0" /> Acil durumlarda (göğüs ağrısı, nefes darlığı, bilinci kapalı vb.) 112 acil servise yönlendirme</li>
                </ul>
                <p className="text-xs text-text-subtle mt-3">Bu kurallar sistemde hardcoded olarak tanımlıdır ve CMS/ayarlar üzerinden değiştirilemez.</p>
              </div>
            </>
          )}
        </div>
      </fieldset>
    </>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return (
    <div className="surface-white border border-border rounded-xl p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-wide">{label}</p>
          <p className="font-display font-semibold text-2xl text-deep-forest mt-1">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-champagne/10 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
}

function FlowStat({ label, value, color }: { label: string; value: number; color: string }) {
  const colors = {
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-purple-100 text-purple-700',
    teal: 'bg-teal-100 text-teal-700',
  };
  return (
    <div className="text-center p-3">
      <p className="font-display font-semibold text-3xl text-deep-forest">{value}</p>
      <p className="text-xs font-medium text-text-muted uppercase tracking-wide mt-1">{label}</p>
    </div>
  );
}

function UsageBar({ label, used, limit, percent, color }: { label: string; used: number; limit: number; percent: number; color: string }) {
  const colors = {
    blue: { bg: 'bg-blue-500', text: 'text-blue-700', light: 'bg-blue-100' },
    purple: { bg: 'bg-purple-500', text: 'text-purple-700', light: 'bg-purple-100' },
    emerald: { bg: 'bg-emerald-500', text: 'text-emerald-700', light: 'bg-emerald-100' },
    teal: { bg: 'bg-teal-500', text: 'text-teal-700', light: 'bg-teal-100' },
  };
  const c = colors[color as keyof typeof colors] || colors.blue;
  const clampedPercent = Math.min(100, Math.max(0, percent));

  return (
    <div className="text-center p-3">
      <div className="mb-2">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="font-medium text-text-muted">{label}</span>
          <span className="font-semibold text-deep-forest">{used.toLocaleString()} / {limit.toLocaleString()}</span>
        </div>
        <div className="h-3 bg-white rounded-full border border-border-hairline overflow-hidden">
          <div
            className={cn(c.bg, 'h-full rounded-full transition-all duration-500')}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
        <p className="text-xs font-medium mt-1" style={{ color: c.text.replace('text-', '') }}>{clampedPercent}%</p>
      </div>
    </div>
  );
}