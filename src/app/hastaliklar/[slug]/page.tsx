import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Clock, Calendar, CheckCircle, ArrowRight, MapPin } from 'lucide-react';
import { conditions, getConditionBySlug } from '@/data/conditions';
import { services, getServiceBySlug } from '@/data/services';
import { Button } from '@/components/ui';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { clinic, isContactPublishable } from '@/lib/clinic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return conditions.map((condition) => ({ slug: condition.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const condition = getConditionBySlug(slug);

  if (!condition) {
    return { title: 'Hastalık Bulunamadı' };
  }

  return {
    title: condition.title,
    description: condition.shortDescription,
    openGraph: {
      title: `${condition.title} Tedavisi | ${clinic.clinicName}`,
      description: condition.shortDescription,
    },
  };
}

export default async function ConditionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const condition = getConditionBySlug(slug);

  if (!condition) {
    notFound();
  }

  const relatedService = getServiceBySlug(condition.relatedServiceSlug);
  const otherConditions = conditions.filter((c) => c.slug !== slug).slice(0, 3);

  // Check if contact info is publishable
  const showContact = isContactPublishable(clinic.location.verified);

  return (
    <>
      <Header />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="surface-white border-b border-border-hairline">
          <div className="container-custom">
            <ol className="flex items-center gap-2 py-4 text-sm text-text-muted">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">Ana Sayfa</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
              <li>
                <Link href="/hastaliklar" className="hover:text-primary transition-colors">Hastalıklar</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
              <li className="text-text font-medium" aria-current="page">{condition.title}</li>
            </ol>
          </div>
        </nav>

        {/* Hero - Editorial with image */}
        <section className="surface-ivory pt-14 pb-16 lg:pt-20 lg:pb-24" aria-labelledby="condition-title">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              {/* Content side */}
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="flex items-center gap-4 mb-5">
                  <hr className="divider h-px bg-champagne" aria-hidden="true" />
                  <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                    Hastalık Bilgisi
                  </span>
                </div>
                <h1
                  id="condition-title"
                  className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02] mb-6"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  {condition.title}
                </h1>
                <p className="text-lg lg:text-xl text-text-muted leading-relaxed max-w-2xl mb-8">
                  {condition.shortDescription}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-border text-sm font-medium text-text">
                    <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                    Kişiselleştirilmiş süreç
                  </span>
                  <Link href="/randevu">
                    <Button size="lg" icon={<Calendar className="h-5 w-5" />}>
                      Randevu Al
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Image side */}
              <div className="lg:col-span-5 order-1 lg:order-2 relative aspect-[3/4] lg:aspect-[4/5] overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-deep-forest/5" aria-hidden="true" />
                <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
                <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
                <Image
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1023px) 100vw, 42vw"
                  priority={false}
                  unoptimized
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="surface-white pb-16 lg:pb-24" aria-label="Hastalık detayı">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
              {/* Main content */}
              <div className="lg:col-span-8">
                {/* Symptoms */}
                <div className="mb-14">
                  <h2 className="font-display font-semibold text-h3 text-deep-forest mb-6"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Belirtiler
                  </h2>
                  <ul className="grid sm:grid-cols-2 gap-4" role="list">
                    {condition.symptoms.map((symptom) => (
                      <li key={symptom} className="flex items-start gap-3 p-4 rounded-xl bg-surface-muted border border-border-hairline transition-colors hover:border-champagne/40">
                        <CheckCircle className="h-5 w-5 flex-shrink-0 text-champagne mt-0.5" aria-hidden="true" />
                        <span className="text-text-muted leading-relaxed">{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Causes */}
                <div className="mb-14">
                  <h2 className="font-display font-semibold text-h3 text-deep-forest mb-6"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Nedenler
                  </h2>
                  <ul className="space-y-3" role="list">
                    {condition.causes.map((cause) => (
                      <li key={cause} className="flex items-start gap-3 p-4 rounded-xl bg-surface-muted border border-border-hairline transition-colors hover:border-champagne/40">
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-champagne mt-2" aria-hidden="true" />
                        <span className="text-text-muted leading-relaxed">{cause}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Treatment Approach */}
                <div className="mb-14 p-8 rounded-2xl bg-primary/5 border border-primary/20">
                  <h2 className="font-display font-semibold text-h3 text-deep-forest mb-6"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Fizyoterapi Yaklaşımımız
                  </h2>
                  <p className="text-text-muted mb-6">
                    Her hastada tedavi protokolü değerlendirme sonrası kişiselleştirilir. Genel yaklaşımlarımız:
                  </p>
                  <ul className="space-y-4" role="list">
                    {condition.treatmentApproach.map((approach, index) => (
                      <li key={approach} className="flex items-start gap-4">
                        <span className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-text-muted leading-relaxed pt-1">{approach}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Related Service */}
                {relatedService && (
                  <div className="p-8 rounded-2xl border border-border bg-surface-muted">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                        {relatedService.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display font-semibold text-h3 text-deep-forest mb-2"
                            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                          İlişkili Hizmet: {relatedService.title}
                        </h3>
                        <p className="text-text-muted mb-4">{relatedService.shortDescription}</p>
                        <Link
                          href={`/hizmetler/${relatedService.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-forest hover:text-champagne transition-colors"
                        >
                          Hizmet detayları
                          <ArrowRight className="h-4 w-4 transition-transform hover:translate-x-1" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Related Conditions */}
                {otherConditions.length > 0 && (
                  <div className="mt-14">
                    <h2 className="font-display font-semibold text-h3 text-deep-forest mb-6"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      İlgili Hastalıklar
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {otherConditions.map((related) => (
                        <Link
                          key={related.slug}
                          href={`/hastaliklar/${related.slug}`}
                          className="group surface-ivory border border-border rounded-2xl p-6 transition-all duration-300 hover:border-champagne/40 hover:shadow-soft"
                        >
                          <h3 className="font-display font-semibold text-h4 text-deep-forest mb-2 leading-snug group-hover:text-champagne transition-colors"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            {related.title}
                          </h3>
                          <p className="text-sm text-text-muted leading-relaxed mb-4">{related.shortDescription}</p>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-forest group-hover:text-champagne transition-colors">
                            Detay
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <aside className="lg:col-span-4">
                <div className="sticky top-24 space-y-6">
                  {/* Quick info card */}
                  <div className="surface-ivory border border-border rounded-2xl p-7">
                    <h3 className="font-display font-semibold text-h3 text-deep-forest mb-6"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      Hızlı Bilgiler
                    </h3>
                    <dl className="space-y-5 mb-6">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Clock className="h-5 w-5" />
                        </span>
                        <div>
                          <dt className="text-text-subtle mb-1">Süreç Süresi</dt>
                          <dd className="font-medium text-text">Kişiselleştirilmiş</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Calendar className="h-5 w-5" />
                        </span>
                        <div>
                          <dt className="text-text-subtle mb-1">Değerlendirme</dt>
                          <dd className="font-medium text-text">{clinic.policy.initialAssessmentMinutes} dakika kapsamlı</dd>
                        </div>
                      </div>
                      {showContact && (
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                            <MapPin className="h-5 w-5" />
                          </span>
                          <div>
                            <dt className="text-text-subtle mb-1">Konum</dt>
                            <dd className="font-medium text-text">{clinic.location.district} / {clinic.location.city}</dd>
                          </div>
                        </div>
                      )}
                    </dl>

                    <Link href="/randevu" className="block">
                      <Button className="w-full" size="lg" icon={<Calendar className="h-5 w-5" />}>
                        Randevu Al
                      </Button>
                    </Link>
                    <p className="text-xs text-text-muted mt-4 text-center">
                      İlk değerlendirme sonrası planlanacaktır.
                    </p>
                  </div>

                  {/* CTA card */}
                  <div className="surface-forest rounded-2xl p-7 text-on-forest relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-forest-light/20 to-forest/20" aria-hidden="true" />
                    <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
                    <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
                    <div className="relative z-10">
                      <h3 className="font-display font-semibold text-h3 mb-3"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        Hemen Başlayın
                      </h3>
                      <p className="text-on-forest/80 mb-6">
                        İlk seansınızda detaylı değerlendirme ile size özel tedavi planını oluşturalım.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href="/randevu"
                          className="inline-flex items-center justify-center px-6 py-3 bg-champagne text-warning-foreground font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px]"
                        >
                          Online Randevu Al
                        </Link>
                        {showContact && (
                          <a
                            href={clinic.contact.phoneLink}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-on-forest/40 rounded-xl font-semibold hover:bg-on-forest/10 transition-colors min-h-[48px]"
                          >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            Arayın
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* KVKK notice */}
                  <p className="text-xs text-text-muted text-center">
                    Formu doldurarak{' '}
                    <Link href="/kvkk" className="text-forest underline underline-offset-2 hover:text-champagne">
                      KVKK Aydınlatma Metni
                    </Link>
                    {' '}ni okuduğunuzu ve verilerinizin işlenmesini onayladığınızı kabul etmiş olursunuz.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}