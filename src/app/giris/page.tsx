import { Suspense } from 'react';
import Link from 'next/link';
import { LoginForm } from './LoginForm';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeartPulse, Calendar, Phone } from 'lucide-react';

export default function LoginPage() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1 flex items-center justify-center py-12 px-4 lg:py-20">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-6" aria-label="Ana sayfa">
              <HeartPulse className="h-8 w-8" />
            </Link>
            <h1 className="font-display font-semibold text-h2 text-deep-forest mb-3"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Giriş Yap
            </h1>
            <p className="text-text-muted">Hesabınıza giriş yaparak randevularınızı yönetin</p>
          </div>

          <Suspense fallback={
            <div className="w-full max-w-md text-center">
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-surface-muted rounded w-3/4 mx-auto"></div>
                <div className="h-4 bg-surface-muted rounded w-1/2 mx-auto"></div>
                <div className="space-y-4 mt-8">
                  <div className="h-12 bg-surface-muted rounded"></div>
                  <div className="h-12 bg-surface-muted rounded"></div>
                  <div className="h-12 bg-surface-muted rounded"></div>
                  <div className="h-12 bg-surface-muted rounded"></div>
                </div>
              </div>
            </div>
          }>
            <LoginForm />
          </Suspense>

          {/* Benefits */}
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-xl bg-surface border border-border">
              <HeartPulse className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-text">Kişisel Takip</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border">
              <Calendar className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-text">Randevu Geçmişi</p>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border">
              <Phone className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-text">Hızlı İletişim</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}