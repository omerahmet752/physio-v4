import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Settings, Save, Bell, Shield, Globe, Palette, Database, Mail, MessageSquare, Clock, HeartPulse, Calendar } from 'lucide-react';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Ayarlar - Yönetim Paneli',
  description: 'Sistem ayarları ve konfigürasyon',
};

async function getSettings() {
  const settings = await prisma.setting.findMany({ orderBy: { key: 'asc' } });
  return settings.reduce((acc, s) => {
    let value: any = s.value;
    try {
      if (s.type === 'NUMBER') value = Number(s.value);
      else if (s.type === 'BOOLEAN') value = s.value === 'true';
      else if (s.type === 'JSON') value = JSON.parse(s.value);
      else if (s.type === 'DATE') value = new Date(s.value);
    } catch { /* keep as string */ }
    acc[s.key] = { value, type: s.type, description: s.description, isPublic: s.isPublic, isSecret: s.isSecret };
    return acc;
  }, {} as Record<string, any>);
}

async function getAppointmentSettings() {
  return prisma.appointmentSettings.findUnique({ where: { id: 'default' } });
}

const SETTING_GROUPS = {
  general: { label: 'Genel', icon: Settings, keys: ['clinic_name', 'clinic_phone', 'clinic_email', 'clinic_address', 'timezone', 'language'] },
  booking: { label: 'Randevu', icon: Calendar, keys: ['slot_duration', 'buffer_minutes', 'max_advance_days', 'min_advance_hours', 'cancellation_hours', 'allow_patient_cancellation', 'reminder_24h', 'reminder_2h', 'reminder_channels'] },
  notifications: { label: 'Bildirimler', icon: Bell, keys: ['email_enabled', 'whatsapp_enabled', 'sms_enabled', 'push_enabled'] },
  appearance: { label: 'Görünüm', icon: Palette, keys: ['primary_color', 'font_display', 'font_body', 'logo_url', 'favicon_url'] },
  integrations: { label: 'Entegrasyonlar', icon: Globe, keys: ['google_maps_api_key', 'google_place_id', 'recaptcha_site_key', 'recaptcha_secret_key'] },
  security: { label: 'Güvenlik', icon: Shield, keys: ['session_timeout', 'max_login_attempts', 'password_min_length', 'require_2fa'] },
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const [settings, apptSettings] = await Promise.all([getSettings(), getAppointmentSettings()]);

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Ayarlar
          </h1>
          <p className="text-text-muted mt-1">Sistem konfigürasyonu ve yönetimi</p>
        </div>
      </div>

      <form action="/api/panel/admin/ayarlar" method="POST" className="space-y-6">
        {Object.entries(SETTING_GROUPS).map(([groupKey, group]) => {
          const groupSettings = group.keys
            .map((key) => settings[key])
            .filter(Boolean);
          
          if (groupSettings.length === 0) return null;

          return (
            <fieldset key={groupKey} className="surface-white border border-border rounded-2xl p-6">
              <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                <group.icon className="h-5 w-5 text-champagne" />
                {group.label}
              </legend>
              <div className="space-y-4">
                {group.keys.map((key) => {
                  const setting = settings[key];
                  if (!setting) return null;

                  return (
                    <div key={key} className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                      <label htmlFor={key} className="text-sm font-medium text-text-muted">
                        {setting.description || key}
                        {setting.isPublic && <span className="ml-2 text-xs text-emerald-600">(public)</span>}
                        {setting.isSecret && <span className="ml-2 text-xs text-red-600">(secret)</span>}
                      </label>
                      <div>
                        {setting.type === 'BOOLEAN' ? (
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              id={key}
                              name={key}
                              defaultChecked={setting.value}
                              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                            />
                            <span className="text-sm text-text">Etkin</span>
                          </label>
                        ) : setting.type === 'NUMBER' ? (
                          <input
                            type="number"
                            id={key}
                            name={key}
                            defaultValue={setting.value}
                            className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                          />
                        ) : setting.type === 'JSON' ? (
                          <textarea
                            id={key}
                            name={key}
                            defaultValue={JSON.stringify(setting.value, null, 2)}
                            rows={4}
                            className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary font-mono text-sm"
                          />
                        ) : (
                          <input
                            type={setting.isSecret ? 'password' : 'text'}
                            id={key}
                            name={key}
                            defaultValue={setting.isSecret ? '' : setting.value}
                            className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                            placeholder={setting.isSecret ? 'Değiştirmek için girin...' : ''}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        {/* Appointment Settings */}
        {apptSettings && (
          <fieldset className="surface-white border border-border rounded-2xl p-6">
            <legend className="flex items-center gap-2 font-display font-semibold text-h4 text-deep-forest mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              <Clock className="h-5 w-5 text-champagne" />
              Randevu Ayarları (Detaylı)
            </legend>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="slotDurationMinutes" className="text-sm font-medium text-text-muted">Slot Süresi (dk)</label>
                <input type="number" id="slotDurationMinutes" name="slotDurationMinutes" defaultValue={apptSettings.slotDurationMinutes} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="bufferMinutes" className="text-sm font-medium text-text-muted">Ara Süre (dk)</label>
                <input type="number" id="bufferMinutes" name="bufferMinutes" defaultValue={apptSettings.bufferMinutes} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="maxAdvanceBookingDays" className="text-sm font-medium text-text-muted">Max İleri Rezervasyon (gün)</label>
                <input type="number" id="maxAdvanceBookingDays" name="maxAdvanceBookingDays" defaultValue={apptSettings.maxAdvanceBookingDays} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="minAdvanceBookingHours" className="text-sm font-medium text-text-muted">Min İleri Rezervasyon (saat)</label>
                <input type="number" id="minAdvanceBookingHours" name="minAdvanceBookingHours" defaultValue={apptSettings.minAdvanceBookingHours} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="cancellationNoticeHours" className="text-sm font-medium text-text-muted">İptal Bildirimi (saat)</label>
                <input type="number" id="cancellationNoticeHours" name="cancellationNoticeHours" defaultValue={apptSettings.cancellationNoticeHours} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
                <label htmlFor="allowPatientCancellation" className="text-sm font-medium text-text-muted">Hasta İptali İzin Ver</label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" id="allowPatientCancellation" name="allowPatientCancellation" defaultChecked={apptSettings.allowPatientCancellation} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
                  <span className="text-sm text-text">Evet</span>
                </label>
              </div>
            </div>
          </fieldset>
        )}

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Tüm Ayarları Kaydet
          </button>
        </div>
      </form>
    </div>
  );
}
