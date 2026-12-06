import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, ChevronRight } from 'lucide-react';
import { services, categoryLabels } from '@/data/services';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Fizyoterapi Hizmetlerimiz',
  'Ortopedik, nörolojik, spor, manuel terapi, geriatrik ve evde fizyoterapi hizmetlerimiz hakkında bilgi edinin.',
  '/hizmetler'
);

export default function ServicesPage() {
  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial */}
        <section className="surface-deep-forest pt-32 pb-14 lg:pt-40 lg:pb-16" aria-labelledby="services-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Hizmetler
                </span>
              </div>
              <h1
                id="services-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Fizyoterapi<br />
                Hizmetlerimiz
              </h1>
              <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl">
                Her hastanın ihtiyacına özel hazırlanmış, bilimsel temellere dayalı fizyoterapi
                hizmetleri sunuyoruz. İlk değerlendirmeden sonra süreç kişiselleştirilir.
              </p>
            </div>
          </div>
        </section>

        {/* Service grid */}
        <section className="surface-forest pb-16 lg:pb-24" aria-label="Hizmet listesi">
          <div className="container-custom">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  href={`/hizmetler/${service.slug}`}
                  className="group flex flex-col surface-sage-dark border border-white/10 rounded-2xl p-7 transition-all duration-300 hover:border-champagne/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span
                      className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                      aria-hidden="true"
                    >
                      {service.icon}
                    </span>
                    <span className="text-xs uppercase tracking-[0.16em] text-champagne font-semibold">
                      {categoryLabels[service.category]}
                    </span>
                  </div>

                  <h2 className="font-display font-semibold text-h3 text-ivory mb-3 leading-snug transition-colors duration-300 group-hover:text-champagne"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {service.title}
                  </h2>

                  <p className="text-muted leading-relaxed mb-6 flex-1">{service.shortDescription}</p>

                  <div className="flex items-center justify-between gap-4 pt-5 border-t border-white/5">
                    <span className="inline-flex items-center gap-1.5 text-sm text-subtle">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      {service.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-sage-light transition-colors duration-300 group-hover:text-champagne">
                      Detay
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Process note */}
            <div className="mt-14 lg:mt-20 surface-sage-dark border border-white/10 rounded-2xl p-7 lg:p-10">
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-4 mb-4">
                    <hr className="divider h-px bg-champagne" aria-hidden="true" />
                    <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                      Süreç
                    </span>
                  </div>
                  <h2 className="font-display font-semibold text-h2 text-ivory leading-tight"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Hangi hizmet size uygun?
                  </h2>
                  <p className="text-muted leading-relaxed mt-4 max-w-xl">
                    Hangi hizmetin uygun olduğuna siz karar vermek zorunda değilsiniz. İlk
                    değerlendirme seansında şikayetinizi dinler, klinik bulgularınızı inceler ve birlikte
                    size uygun protokolü belirleriz.
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <Link
                    href="/randevu"
                    className="inline-flex items-center gap-2 w-full sm:w-auto px-7 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-light transition-colors min-h-[52px] justify-center"
                  >
                    Değerlendirme Randevusu Al
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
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
