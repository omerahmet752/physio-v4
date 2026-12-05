import Link from 'next/link';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Home, Calendar, User, LogOut, Settings, FileText, HeartPulse } from 'lucide-react';

const navigation = [
  { name: 'Randevularım', href: '/panel/randevularim', icon: Calendar },
  { name: 'Profil', href: '/panel/profil', icon: User },
  { name: 'Bilgilerim', href: '/panel/bilgilerim', icon: FileText },
  { name: 'Ayarlar', href: '/panel/ayarlar', icon: Settings },
];

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel');
  }
  // Force password reset on first login
  if ((session as any).passwordResetRequired) {
    redirect('/parola-sifirla?firstLogin=true&callbackUrl=/panel');
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      {/* Panel header */}
      <header className="surface-white border-b border-border sticky top-0 z-40">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <div className="flex items-center gap-6 lg:gap-10">
              <Link href="/panel" className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center" aria-hidden="true">
                  <HeartPulse className="h-5 w-5 text-primary-foreground" />
                </span>
                <span className="font-display font-semibold text-lg text-deep-forest hidden sm:block"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {session.user.role === 'THERAPIST' ? 'Sekreter Paneli' : 'Hasta Paneli'}
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-1" aria-label="Panel navigasyonu">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-text-muted hover:text-deep-forest hover:bg-surface-muted transition-colors"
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
                Ana Sayfa
              </Link>

              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-text">{session.user.name || 'Hasta'}</p>
                  <p className="text-xs text-text-subtle">{session.user.email}</p>
                </div>
                <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                  <User className="h-5 w-5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1 container-custom py-8 lg:py-12">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <nav
        className="md:hidden sticky bottom-0 z-40 surface-white border-t border-border"
        aria-label="Panel navigasyonu (mobil)"
      >
        <div className="grid grid-cols-4">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 py-3 text-text-muted hover:text-primary transition-colors min-h-[60px]"
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] font-medium">{item.name}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
