import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { conditions, featuredConditions } from '@/data/conditions';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Tedavi Edilen Hastalıklar',
  'Bel ağrısı, boyun ağrısı, diz ağrısı, omuz donması, inme rehabilitasyonu ve diğer hastalıkların fizyoterapik tedavisi.',
  '/hastaliklar'
);

export default function ConditionsPage() {
  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial */}
        <section className="surface-deep-forest pt-32 pb-14 lg:pt-40 lg:pb-16" aria-labelledby="conditions-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Hastalıklar
                </span>
              </div>
              <h1
                id="conditions-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Tedavi Edilen<br />
                Hastalıklar
              </h1>
              <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl">
                Sık görülen muskuloskeletal ve nörolojik hastalıkların fizyoterapik yaklaşımları ve
                tedavi süreçleri. Her hastalık bireysel değerlendirmeye dayalı planlanır.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Conditions - editorial cards */}
        <section className="surface-forest pb-16 lg:pb-24" aria-labelledby="featured-heading">
          <div className="container-custom">
            <div className="flex items-center gap-4 mb-10 lg:mb-14">
              <hr className="divider h-px bg-champagne" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Sık Karşılaşılan
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {featuredConditions.map((condition) => (
                <Link
                  key={condition.slug}
                  href={`/hastaliklar/${condition.slug}`}
                  className="group surface-sage-dark border border-white/10 rounded-2xl p-7 transition-all duration-300 hover:border-champagne/40 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest"
                >
                  <h2 className="font-display font-semibold text-h3 text-ivory mb-4 leading-snug group-hover:text-champagne transition-colors duration-300"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {condition.title}
                  </h2>
                  <p className="text-muted leading-relaxed mb-6">{condition.shortDescription}</p>

                  <ul className="space-y-2.5 mb-6" role="list">
                    {condition.symptoms.slice(0, 3).map((symptom) => (
                      <li key={symptom} className="flex items-start gap-2.5 text-sm">
                        <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-champagne mt-1.5" aria-hidden="true" />
                        <span className="text-muted">{symptom}</span>
                      </li>
                    ))}
                  </ul>

                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-sage-light group-hover:text-champagne transition-colors">
                    Detaylı Bilgi
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* All Conditions - clean list */}
        <section className="surface-deep-forest pt-16 lg:pt-20 pb-24" aria-labelledby="all-heading">
          <div className="container-custom">
            <div className="flex items-center gap-4 mb-10 lg:mb-14">
              <hr className="divider h-px bg-champagne" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Tüm Hastalıklar
              </span>
            </div>

            <ul className="divide-y divide-white/5" role="list">
              {conditions.map((condition) => (
                <li key={condition.slug}>
                  <Link
                    href={`/hastaliklar/${condition.slug}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-8 transition-colors hover:bg-sage-dark/50 rounded-xl mx-6 -mx-6 group"
                    aria-label={`${condition.title} hakkında detaylı bilgi`}
                  >
                    <div className="flex-1">
                      <h3 className="font-display font-semibold text-h4 text-ivory leading-snug group-hover:text-champagne transition-colors duration-300"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        {condition.title}
                      </h3>
                      <p className="text-muted mt-2 max-w-xl">{condition.shortDescription}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        Kişiselleştirilmiş
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.1em] text-sage-light group-hover:text-champagne transition-colors">
                        Detay
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <div className="mt-14 lg:mt-20 surface-sage-dark border border-white/10 rounded-2xl p-8 lg:p-12 text-center">
              <h2 className="font-display font-semibold text-h2 text-ivory mb-4"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Sizin hastalığınız listede yok mu?
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Her hastalık farklıdır. İlk değerlendirmede size özel bir plan hazırlayalım.
              </p>
              <Link
                href="/randevu"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-light transition-colors min-h-[52px]"
              >
                Değerlendirme Randevusu Al
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}