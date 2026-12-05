import Link from 'next/link';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Home, Calendar, Users, MessageSquare, Settings, FileText, Image, Database, Shield, LogOut, HeartPulse, ChevronLeft, ChevronRight, Bell, Zap, Bot } from 'lucide-react';

const adminNavigation = [
  { name: 'Dashboard', href: '/panel/admin', icon: Home },
  { name: 'Randevular', href: '/panel/admin/randevular', icon: Calendar },
  { name: 'Takvim', href: '/panel/admin/takvim', icon: Calendar },
  { name: 'Hastalar', href: '/panel/admin/hastalar', icon: Users },
  { name: 'Mesajlar', href: '/panel/admin/mesajlar', icon: MessageSquare },
  { name: 'Bildirimler', href: '/panel/admin/bildirimler', icon: Bell },
  { name: 'AI Asistan', href: '/panel/admin/ai-asistan', icon: Bot },
  { name: 'CMS', href: '/panel/admin/cms', icon: FileText },
  { name: 'Medya', href: '/panel/admin/medya', icon: Image },
  { name: 'Ayarlar', href: '/panel/admin/ayarlar', icon: Settings },
  { name: 'İntegrasyonlar', href: '/panel/admin/integrasyonlar', icon: Database },
  { name: 'Kullanıcılar', href: '/panel/admin/kullanicilar', icon: Shield },
];

/** Items that only ADMIN can see (secretaries get the operational subset) */
const ADMIN_ONLY_ITEMS = ['İntegrasyonlar', 'Kullanıcılar'];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/admin');
  }
  // Allow ADMIN and THERAPIST (secretary)
  if (!['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }
  // Force password reset on first login
  if ((session as any).passwordResetRequired) {
    redirect('/parola-sifirla?firstLogin=true&callbackUrl=/panel/admin');
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <header className="surface-white border-b border-border sticky top-0 z-40">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <div className="flex items-center gap-6 lg:gap-10">
              <Link href="/panel/admin" className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center" aria-hidden="true">
                  <HeartPulse className="h-5 w-5 text-primary-foreground" />
                </span>
                <span className="font-display font-semibold text-lg text-deep-forest hidden sm:block"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  Yönetim Paneli
                </span>
              </Link>

              <nav className="hidden lg:flex items-center gap-1 lg:gap-2 overflow-x-auto pb-2" aria-label="Yönetim paneli navigasyonu">
                {adminNavigation
                  .filter((item) => !ADMIN_ONLY_ITEMS.includes(item.name) || session.user.role === 'ADMIN')
                  .map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="flex items-center gap-2 px-4 py-2 whitespace-nowrap rounded-xl text-sm font-medium text-text-muted hover:text-deep-forest hover:bg-surface-muted transition-colors flex-shrink-0"
                    >
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                      {item.name}
                    </Link>
                  ))}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-text-muted hover:text-primary transition-colors"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Siteyi Görüntüle
              </Link>

              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-text">{session.user.name || 'Yönetici'}</p>
                  <p className="text-xs text-text-subtle">Yönetici</p>
                </div>
                <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                  <Shield className="h-5 w-5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="lg:hidden">
        <div className="surface-white border-b border-border p-4 sticky top-16 z-30">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-deep-forest">Menü</span>
            <button
              id="mobile-sidebar-close"
              className="p-2 rounded-lg hover:bg-surface-muted transition-colors"
              aria-label="Menüyü kapat"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Yönetim paneli navigasyonu (mobil)">
            {adminNavigation
              .filter((item) => !ADMIN_ONLY_ITEMS.includes(item.name) || session.user.role === 'ADMIN')
              .map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-2 px-3 py-2 whitespace-nowrap rounded-xl text-sm font-medium text-text-muted hover:text-deep-forest hover:bg-surface-muted transition-colors flex-shrink-0"
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <main id="main" className="flex-1 container-custom py-8 lg:py-12">
        {children}
      </main>
    </div>
  );
}