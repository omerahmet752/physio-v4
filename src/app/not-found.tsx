import Link from 'next/link';
import { Home, Search, Mail, Phone } from 'lucide-react';
import { clinic, isContactPublishable } from '@/lib/clinic';

export default function NotFound() {
  // Check if contact info is publishable
  const showContact = isContactPublishable(clinic.location.verified);
  return (
    <main id="main" className="flex-1 min-h-[70vh] flex items-center justify-center">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-md mx-auto">
          {/* Error code */}
          <div className="mb-8">
            <span className="font-display font-semibold text-7xl lg:text-9xl text-primary/20 leading-none">
              404
            </span>
          </div>

          {/* Message */}
          <h1 className="font-display font-semibold text-3xl lg:text-4xl text-text mb-4">
            Sayfa Bulunamadı
          </h1>
          <p className="text-text-muted mb-10 leading-relaxed">
            Aradığınız sayfa mevcut değil, taşınmış ya da silinmiş olabilir.
            Yazım hatası olup olmadığını kontrol edebilir veya aşağıdaki seçenekleri deneyebilirsiniz.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary-light transition-colors min-h-[48px]">
              <Home className="h-5 w-5" aria-hidden="true" />
              Ana Sayfaya Dön
            </Link>
            <Link href="/hizmetler" className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-border text-text font-semibold rounded-lg hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors min-h-[48px]">
              <Search className="h-5 w-5" aria-hidden="true" />
              Hizmetlerimiz
            </Link>
          </div>

          {/* Help section */}
          <div className="p-6 rounded-xl border border-border bg-background">
            <h2 className="font-semibold text-text mb-4">Yardım mı lazım?</h2>
            <p className="text-text-muted mb-4 text-sm">
              Doğru sayfayı bulmanıza yardımcı olalım. Bize ulaşın:
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center text-sm">
              {showContact && (
                <a href={clinic.contact.phoneLink} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-text-muted hover:border-primary hover:text-primary transition-colors">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {clinic.contact.phone}
                </a>
              )}
              {showContact && (
                <a href={clinic.contact.whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-text-muted hover:border-primary hover:text-primary transition-colors">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                  </svg>
                  WhatsApp
                </a>
              )}
              {showContact && (
                <a href={`mailto:${clinic.contact.email}`} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-text-muted hover:border-primary hover:text-primary transition-colors">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  E-posta
                </a>
              )}
              {!showContact && (
                <p className="text-text-muted text-sm">
                  İletişim bilgileri doğrulanana kadar online randevu sistemini kullanabilirsiniz.
                </p>
              )}
            </div>
          </div>

          {/* Popular links */}
          <div className="mt-10">
            <p className="text-text-subtle text-sm mb-4">Popüler sayfalar:</p>
            <div className="flex flex-wrap justify-center gap-2 text-sm">
              <Link href="/hizmetler/ortopedik-rehabilitasyon" className="text-primary hover:underline">Ortopedik Rehabilitasyon</Link>
              <span className="text-text-subtle">·</span>
              <Link href="/hizmetler/norolojik-rehabilitasyon" className="text-primary hover:underline">Nörolojik Rehabilitasyon</Link>
              <span className="text-text-subtle">·</span>
              <Link href="/hizmetler/spor-fizyoterapi" className="text-primary hover:underline">Spor Fizyoterapisi</Link>
              <span className="text-text-subtle">·</span>
              <Link href="/hizmetler/manuel-terapi" className="text-primary hover:underline">Manuel Terapi</Link>
              <span className="text-text-subtle">·</span>
              <Link href="/randevu" className="text-primary hover:underline">Randevu Al</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}