import type { ReactNode } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

interface LegalPageProps {
  /** Sayfa başlığı */
  title: string;
  /** Başlık altındaki kısa açıklama */
  description: string;
  /** Başlığın üstündeki küçük etiket (ör. "Yasal") */
  eyebrow?: string;
  /** Son güncelleme tarihi metni */
  lastUpdated?: string;
  /** Sayfa içeriği */
  children: ReactNode;
}

/**
 * Yasal / mevzuat sayfaları için ortak editorial düzen.
 * KVKK, Çerez Politikası ve Hasta Deneyimleri sayfaları bu bileşeni kullanır.
 */
export function LegalPage({
  title,
  description,
  eyebrow = 'Yasal Bilgilendirme',
  lastUpdated,
  children,
}: LegalPageProps) {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {/* Page header - editorial */}
        <section className="surface-ivory pt-32 pb-14 lg:pt-40 lg:pb-16" aria-labelledby="legal-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  {eyebrow}
                </span>
              </div>
              <h1
                id="legal-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                {title}
              </h1>
              <p className="text-lg lg:text-xl text-text-muted leading-relaxed max-w-2xl">
                {description}
              </p>
              {lastUpdated && (
                <p className="mt-6 text-sm text-text-subtle">Son güncelleme: {lastUpdated}</p>
              )}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="surface-white pb-16 lg:pb-24" aria-label={title}>
          <div className="container-narrow">
            <div className="prose prose-lg prose-forest max-w-none text-text-muted [&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-deep-forest [&_h2]:mt-12 [&_h2]:mb-4 [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-deep-forest [&_h3]:mt-8 [&_h3]:mb-3 [&_li]:my-1.5 [&_code]:bg-surface-muted [&_code]:text-primary [&_strong]:text-text">
              {children}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

/** Sayfa sonundaki mevzuat notu kutusu */
export function LegalNotice({ children }: { children: ReactNode }) {
  return (
    <div className="mt-14 p-6 rounded-2xl bg-surface-muted border border-border text-center">
      <p className="text-sm text-text-muted">{children}</p>
    </div>
  );
}

/** Sayfa sonundaki eylem bağlantıları */
export function LegalLinks({ links }: { links: Array<{ href: string; label: string }> }) {
  return (
    <div className="mt-10 flex flex-wrap justify-center gap-3">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="inline-flex items-center justify-center px-6 py-3 border-2 border-border text-text font-semibold rounded-xl hover:border-primary hover:bg-primary/5 transition-colors min-h-[48px]"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
