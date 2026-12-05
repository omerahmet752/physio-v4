import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Database, Wifi, WifiOff, CheckCircle, AlertCircle, Clock, Settings, Save, RefreshCw, Eye, Edit, MessageSquare, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'İntegrasyonlar - Yönetim Paneli',
  description: 'Harici servis entegrasyonları',
};

async function getIntegrations() {
  return prisma.integration.findMany({ orderBy: { key: 'asc' } });
}

const INTEGRATION_INFO: Record<string, { name: string; description: string; icon: React.ComponentType<{ className?: string }>; configFields: string[] }> = {
  whatsapp: { name: 'WhatsApp Business Cloud API', description: 'WhatsApp üzerinden bildirim ve mesajlaşma', icon: MessageSquare, configFields: ['businessAccountId', 'phoneNumberId', 'accessToken', 'appSecret', 'webhookVerifyToken'] },
  email: { name: 'E-posta (SMTP)', description: 'SMTP üzerinden e-posta gönderimi', icon: Mail, configFields: ['host', 'port', 'secure', 'user', 'password', 'from'] },
  maps: { name: 'Google Maps', description: 'Konum, harita embed ve yol tarifi', icon: MapPin, configFields: ['placeId', 'embedApiKey'] },
  storage: { name: 'Dosya Depolama', description: 'S3 uyumlu nesne depolama', icon: Database, configFields: ['endpoint', 'region', 'bucket', 'accessKey', 'secretKey'] },
  cron: { name: 'Zamanlanmış Görevler', description: 'Cron job yönetimi', icon: Clock, configFields: [] },
};


const STATUS_LABELS: Record<string, string> = { NOT_CONFIGURED: 'Yapılandırılmadı', TEST_MODE: 'Test Modu', CONNECTED: 'Bağlandı', ACTIVE: 'Aktif', ERROR: 'Hata', DISABLED: 'Devre Dışı' };
const STATUS_STYLES: Record<string, string> = { NOT_CONFIGURED: 'bg-gray-100 text-gray-800 border-gray-200', TEST_MODE: 'bg-blue-100 text-blue-800 border-blue-200', CONNECTED: 'bg-emerald-100 text-emerald-800 border-emerald-200', ACTIVE: 'bg-green-100 text-green-800 border-green-200', ERROR: 'bg-red-100 text-red-800 border-red-200', DISABLED: 'bg-amber-100 text-amber-800 border-amber-200' };

export default async function IntegrationsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') { redirect('/panel'); }

  const integrations = await getIntegrations();

  return (
    <div className="space-y-6">
      <div><h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>İntegrasyonlar</h1><p className="text-text-muted mt-1">Harici servis bağlantıları ve yapılandırmalar</p></div>

      <div className="grid lg:grid-cols-2 gap-6">
        {integrations.map((integration) => {
          const info = INTEGRATION_INFO[integration.key] || { name: integration.name, description: integration.description || '', icon: Database, configFields: [] };
          const Icon = info.icon;
          const config = integration.config ? JSON.parse(JSON.stringify(integration.config)) : {};

          return (
            <div key={integration.key} className="surface-white border border-border rounded-2xl p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><Icon className="h-6 w-6" /></div>
                  <div>
                    <h2 className="font-display font-semibold text-h4 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>{info.name}</h2>
                    <p className="text-sm text-text-muted">{info.description}</p>
                  </div>
                </div>
                <span className={cn('inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border', STATUS_STYLES[integration.status] || STATUS_STYLES.NOT_CONFIGURED)}>
                  {integration.status === 'ACTIVE' || integration.status === 'CONNECTED' ? <CheckCircle className="h-3 w-3 mr-1" /> : integration.status === 'ERROR' ? <AlertCircle className="h-3 w-3 mr-1" /> : <Clock className="h-3 w-3 mr-1" />}
                  {STATUS_LABELS[integration.status] || integration.status}
                </span>
              </div>

              <div className="space-y-4">
                {info.configFields.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-text-muted mb-3">Yapılandırma</h3>
                    <dl className="space-y-2">
                      {info.configFields.map((field) => (
                        <div key={field} className="flex items-center justify-between py-2 border-b border-border-hairline">
                          <dt className="text-sm font-medium text-text-muted capitalize">{field.replace(/([A-Z])/g, ' $1').trim()}</dt>
                          <dd className="text-sm text-text font-mono text-right max-w-xs truncate">
                            {config[field] ? (typeof config[field] === 'string' && (field.includes('secret') || field.includes('password') || field.includes('token') || field.includes('key')) ? '••••••••' : config[field]) : <span className="text-text-muted">—</span>}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                  {integration.status === 'NOT_CONFIGURED' && (
                    <button className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"><Settings className="h-4 w-4" /> Yapılandır</button>
                  )}
                  {['CONNECTED', 'ACTIVE', 'TEST_MODE'].includes(integration.status) && (
                    <>
                      <button className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors"><RefreshCw className="h-4 w-4" /> Test Et</button>
                      <button className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-colors"><WifiOff className="h-4 w-4" /> Bağlantıyı Kes</button>
                    </>
                  )}
                  {integration.status === 'ERROR' && (
                    <button className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-xl font-medium hover:bg-red-200 transition-colors"><RefreshCw className="h-4 w-4" /> Yeniden Dene</button>
                  )}
                  <Link href={`/panel/admin/integrasyonlar/${integration.key}`} className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors"><Eye className="h-4 w-4" /> Detay</Link>
                </div>

                {integration.lastError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                    <p className="text-sm text-red-800 flex items-center gap-2"><AlertCircle className="h-4 w-4" /> Son Hata: {integration.lastError}</p>
                  </div>
                )}
                {integration.lastSuccessAt && (
                  <p className="text-xs text-text-muted flex items-center gap-1"><CheckCircle className="h-3 w-3 text-emerald-600" /> Son başarı: {formatDate(integration.lastSuccessAt)}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
