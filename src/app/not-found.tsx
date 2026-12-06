import Link from 'next/link';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <main id="main" className="flex-1 min-h-[70vh] flex items-center justify-center surface-deep-forest">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-md mx-auto">
          {/* Error code */}
          <div className="mb-8">
            <span className="font-display font-semibold text-7xl lg:text-9xl text-primary/20 leading-none">
              404
            </span>
          </div>

          {/* Message */}
          <h1 className="font-display font-semibold text-3xl lg:text-4xl text-ivory mb-4">
            Sayfa Bulunamadı
          </h1>
          <p className="text-muted mb-10 leading-relaxed">
            Aradığınız sayfa mevcut değil, taşınmış ya da silinmiş olabilir.
            Yazım hatası olup olmadığını kontrol edebilir veya aşağıdaki seçenekleri deneyebilirsiniz.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary-light transition-colors min-h-[48px]">
              <Home className="h-5 w-5" aria-hidden="true" />
              Ana Sayfaya Dön
            </Link>
            <Link href="/hizmetler" className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-white/10 text-ivory font-semibold rounded-lg hover:border-champagne hover:text-champagne hover:bg-white/5 transition-colors min-h-[48px]">
              <Search className="h-5 w-5" aria-hidden="true" />
              Hizmetlerimiz
            </Link>
          </div>

          {/* Popular links */}
          <div className="mt-10">
            <p className="text-subtle text-sm mb-4">Popüler sayfalar:</p>
            <div className="flex flex-wrap justify-center gap-2 text-sm">
              <Link href="/hizmetler/ortopedik-rehabilitasyon" className="text-primary hover:text-champagne underline">Ortopedik Rehabilitasyon</Link>
              <span className="text-subtle">·</span>
              <Link href="/hizmetler/norolojik-rehabilitasyon" className="text-primary hover:text-champagne underline">Nörolojik Rehabilitasyon</Link>
              <span className="text-subtle">·</span>
              <Link href="/hizmetler/spor-fizyoterapi" className="text-primary hover:text-champagne underline">Spor Fizyoterapisi</Link>
              <span className="text-subtle">·</span>
              <Link href="/hizmetler/manuel-terapi" className="text-primary hover:text-champagne underline">Manuel Terapi</Link>
              <span className="text-subtle">·</span>
              <Link href="/randevu" className="text-primary hover:text-champagne underline">Randevu Al</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}