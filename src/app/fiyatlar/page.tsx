import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, ShieldCheck, Wallet, Package, CheckCircle } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Fiyatlandırma',
  description: 'Fizyoterapi seans ücretleri, paket seçenekleri ve sigorta kapsamı hakkında bilgi.',
};

const options = [
  {
    icon: ShieldCheck,
    title: 'SGK ve Özel Sigorta',
    description:
      'Kliniğimiz SGK ve çeşitli özel sigorta şirketleriyle anlaşmalı fizyoterapi hizmeti sunmaktadır. Sigortanızın kapsamı, muayene raporu süreci ve ödenek detayları bireysel olarak değerlendirilip paylaşılır.',
    action: { href: '/iletisim', label: 'Sigorta detayları için iletişime geçin' },
    accent: true,
  },
  {
    icon: Wallet,
    title: 'Özel (Sigortasız) Randevu',
    description:
      'Sigortanız yoksa veya sigorta kapsamı dışında bir tedavi isterseniz, şeffaf ücretlerimiz ve paket seçeneklerimiz mevcuttur. Değerlendirme sonrası size özel plan ve maliyet paylaşılır.',
    action: { href: '/randevu', label: 'Değerlendirme Randevusu Al' },
    accent: false,
  },
  {
    icon: Package,
    title: 'Paket Seçenekleri',
    description:
      'Uzun süreli tedavi planlarında (10+ seans) paket avantajlarından yararlanabilirsiniz. Paket içerikleri, seans sayıları ve indirim oranları değerlendirme toplantısında detaylandırılır.',
    action: { href: '/randevu', label: 'Paket detayları için randevu alın' },
    accent: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial */}
        <section className="surface-deep-forest pt-32 pb-14 lg:pt-40 lg:pb-16" aria-labelledby="pricing-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Fiyatlandırma
                </span>
              </div>
              <h1
                id="pricing-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Şeffaf<br />
                Fiyatlandırma
              </h1>
              <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl">
                Sigorta durumunuza ve tedavi planınıza göre en uygun seçeneği birlikte belirleriz.
                Tüm ücretler randevu öncesinde net olarak paylaşılır.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing options */}
        <section className="surface-forest pb-16 lg:pb-24" aria-label="Ödeme seçenekleri">
          <div className="container-custom">
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
              {options.map((option) => (
                <article
                  key={option.title}
                  className="group flex flex-col surface-sage-dark border border-white/10 rounded-2xl p-7 lg:p-8 transition-all duration-300 hover:border-champagne/40 hover:shadow-soft"
                >
                  <span
                    className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${
                      option.accent ? 'bg-primary/10 text-primary' : 'bg-champagne/10 text-champagne'
                    }`}
                    aria-hidden="true"
                  >
                    <option.icon className="h-6 w-6" />
                  </span>

                  <h2 className="font-display font-semibold text-h3 text-ivory mb-4 leading-snug"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {option.title}
                  </h2>

                  <p className="text-muted leading-relaxed mb-7 flex-1">{option.description}</p>

                  <Link
                    href={option.action.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-sage-light hover:text-champagne transition-colors group"
                  >
                    {option.action.label}
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>

            {/* Transparency note */}
            <div className="mt-10 surface-sage-dark border border-white/10 rounded-2xl p-7 lg:p-8">
              <div className="flex items-start gap-4">
                <CheckCircle className="h-6 w-6 flex-shrink-0 text-champagne mt-1" aria-hidden="true" />
                <div>
                  <h3 className="font-display font-semibold text-h4 text-ivory mb-2"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Şeffaflık İlkesi
                  </h3>
                  <p className="text-muted leading-relaxed">
                    Tüm ücretler randevu öncesinde net olarak paylaşılır. Gizli maliyet veya beklenmedik
                    ek ücret yoktur. Sigorta süreçlerinde de size rehberlik ederiz.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-10 surface-forest rounded-2xl p-8 lg:p-12 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-forest-light/20 to-forest/20" aria-hidden="true" />
              <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
              <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
              <div className="relative z-10">
                <h2 className="font-display font-semibold text-h2 text-on-forest mb-4"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  Sigortanızı Kontrol Edelim mi?
                </h2>
                <p className="text-on-forest/80 mb-8 max-w-lg mx-auto leading-relaxed">
                  Sigorta policiyinizi, raporunuzu veya SGK numaranızı paylaşırsanız kapsam durumu ve maliyet
                  detaylarını size bildirelim.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/iletisim"
                    className="inline-flex items-center justify-center px-7 py-4 bg-champagne text-warning-foreground font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[52px]"
                  >
                    İletişime Geçin
                  </Link>
                  <Link
                    href="/randevu"
                    className="inline-flex items-center justify-center px-7 py-4 border-2 border-on-forest/40 rounded-xl font-semibold hover:bg-on-forest/10 transition-colors min-h-[52px]"
                  >
                    Randevu Al
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}