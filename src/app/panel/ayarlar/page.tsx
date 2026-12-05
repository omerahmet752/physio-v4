import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { User, Bell, Moon, Sun, Monitor, Shield, FileText, Palette, HeartPulse, LogOut } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui';

const settingsSections = [
  {
    title: 'Genel',
    icon: User,
    items: [
      { label: 'Profil Bilgileri', href: '/panel/profil', description: 'İsim, e-posta, telefon ve adres bilgilerinizi güncelleyin' },
      { label: 'Sağlık Bilgileri', href: '/panel/bilgilerim', description: 'Hastalık, ilaç, alerji ve acil durum bilgileriniz' },
      { label: 'Şifre Değiştir', href: '/panel/sifre-degistir', description: 'Hesap güvenliğiniz için şifrenizi güncelleyin' },
    ],
  },
  {
    title: 'Bildirimler',
    icon: Bell,
    items: [
      { label: 'E-posta Bildirimleri', description: 'Randevu hatırlatmaları ve onayları için e-posta alın' },
      { label: 'SMS Bildirimleri', description: 'Randevu değişiklikleri için SMS alın' },
      { label: 'WhatsApp Bildirimleri', description: 'Hızlı iletişim için WhatsApp bildirimleri' },
    ],
  },
  {
    title: 'Görünüm',
    icon: Palette,
    items: [
      { label: 'Tema', description: 'Açık, koyu veya sistem temasını seçin' },
      { label: 'Küçültme Animasyonları', description: 'Hareket hassasiyeti için animasyonları azaltın' },
    ],
  },
  {
    title: 'Gizlilik ve Güvenlik',
    icon: Shield,
    items: [
      { label: 'KVKK Aydınlatma Metni', href: '/kvkk', description: 'Kişisel verilerinizin işlenmesi hakkında bilgi' },
      { label: 'Çerez Politikası', href: '/cerez-politikasi', description: 'Çerez kullanımı ve tercihleriniz' },
      { label: 'Verilerimi İndir', description: 'Hesabınızdaki tüm verilerin bir kopyasını indirin' },
      { label: 'Hesabı Sil', description: 'Hesabınızı ve tüm verilerinizi kalıcı olarak silin' },
    ],
  },
];

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/ayarlar');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect('/giris');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="surface-ivory border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-5">
          <hr className="divider h-px bg-champagne flex-1" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">Ayarlar</span>
        </div>
        <h1 className="font-display font-semibold text-h2 text-deep-forest mb-2"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Ayarlar
        </h1>
        <p className="text-text-muted">Hesap tercihlerinizi, gizliliğinizi ve bildirimlerinizi yönetin</p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingsSections.map((section) => (
          <section key={section.title} className="surface-white border border-border rounded-2xl p-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-5 flex items-center gap-2"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              <section.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl border border-border-hairline hover:border-border hover:bg-surface-muted transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text">{item.label}</p>
                    <p className="text-sm text-text-muted mt-1">{item.description}</p>
                  </div>
                  {item.href && (
                    <Link href={item.href} className="inline-flex items-center gap-2 text-primary font-medium hover:underline whitespace-nowrap">
                      <span>Yönet</span>
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                  {!item.href && item.label === 'Tema' && (
                    <div className="flex items-center gap-2" role="group" aria-label="Tema seçimi">
                      <button
                        className="px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-text-muted hover:border-primary hover:text-primary transition-colors"
                        aria-label="Açık tema"
                      >
                        <Sun className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        className="px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-text-muted hover:border-primary hover:text-primary transition-colors"
                        aria-label="Koyu tema"
                      >
                        <Moon className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        className="px-3 py-1.5 rounded-lg border border-primary bg-primary/10 text-primary text-sm font-medium"
                        aria-label="Sistem teması (aktif)"
                        aria-pressed="true"
                      >
                        <Monitor className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  {!item.href && item.label === 'Küçültme Animasyonları' && (
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        aria-label="Animasyonları azalt"
                      />
                      <div className="w-11 h-6 bg-border peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2 rounded-full peer peer-checked:bg-primary peer-checked:border-primary transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-5 after:h-5 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Quick Appointment CTA */}
      <section className="surface-forest rounded-2xl p-8 lg:p-12 text-on-forest text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-forest-light/20 to-forest/20" aria-hidden="true" />
        <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
        <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-champagne/20 mb-4" aria-hidden="true">
            <HeartPulse className="h-8 w-8 text-champagne" />
          </div>
          <h3 className="font-display font-semibold text-h3 mb-3"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Randevu Almak İster misiniz?
          </h3>
          <p className="mb-8 max-w-md mx-auto text-on-forest/80">
            Fizyoterapi değerlendirmesi için uygun bir zaman ayarlayın.
          </p>
          <Link href="/randevu" className="inline-flex items-center justify-center px-7 py-4 bg-champagne text-warning-foreground font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[52px]">
            Randevu Alın
          </Link>
        </div>
      </section>
    </div>
  );
}