import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Clock, Phone, Calendar, CheckCircle, ArrowRight, MapPin } from 'lucide-react';
import { services, getServiceBySlug, getServicesByCategory, categoryLabels } from '@/data/services';
import { Button } from '@/components/ui';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { clinic, isContactPublishable } from '@/lib/clinic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return { title: 'Hizmet Bulunamadı' };
  }

  return {
    title: service.title,
    description: service.shortDescription,
    openGraph: {
      title: `${service.title} | ${clinic.clinicName}`,
      description: service.shortDescription,
      images: service.image ? [service.image] : [],
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  // Check if contact info is publishable
  const showContact = isContactPublishable(clinic.location.verified);

  if (!service) {
    notFound();
  }

  const relatedServices = getServicesByCategory(service.category)
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="surface-deep-forest border-b border-white/10">
          <div className="container-custom">
            <ol className="flex items-center gap-2 py-4 text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-champagne transition-colors">Ana Sayfa</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
              <li>
                <Link href="/hizmetler" className="hover:text-champagne transition-colors">Hizmetler</Link>
              </li>
              <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
              <li className="text-ivory font-medium" aria-current="page">{service.title}</li>
            </ol>
          </div>
        </nav>

        {/* Hero - Editorial with image */}
        <section className="surface-deep-forest pt-14 pb-16 lg:pt-20 lg:pb-24" aria-labelledby="service-title">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              {/* Content side */}
              <div className="lg:col-span-7 order-2 lg:order-1">
                <div className="flex items-center gap-4 mb-5">
                  <hr className="divider h-px bg-champagne" aria-hidden="true" />
                  <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                    {categoryLabels[service.category]}
                  </span>
                </div>
                <h1
                  id="service-title"
                  className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  {service.title}
                </h1>
                <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl mb-8">
                  {service.shortDescription}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest border border-white/10 text-sm font-medium text-ivory">
                    <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                    {service.duration}
                  </span>
                  <Link href="/randevu">
                    <Button size="lg" icon={<Calendar className="h-5 w-5" />}>
                      Randevu Al
                    </Button>
                  </Link>
                  {showContact && (
                    <a
                      href={clinic.contact.phoneLink}
                      className="inline-flex items-center gap-2 px-6 py-3 text-ivory font-semibold hover:text-champagne transition-colors min-h-[48px]"
                    >
                      <Phone className="h-5 w-5" aria-hidden="true" />
                      Hemen Ara
                    </a>
                  )}
                </div>
              </div>

              {/* Image side */}
              <div className="lg:col-span-5 order-1 lg:order-2 relative aspect-[3/4] lg:aspect-[4/5] overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-deep-forest/5" aria-hidden="true" />
                <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
                <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
                {service.image && (
                  <Image
                    src={service.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    priority={false}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="surface-forest pb-16 lg:pb-24" aria-label="Hizmet detayı">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
              {/* Main content */}
              <div className="lg:col-span-8">
                {/* Description */}
                <article className="prose prose-lg prose-invert max-w-none text-muted [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ivory [&_ul]:list-disc [&_ul]:pl-6 [&_li]:my-2 [&_p]:leading-relaxed [&_h3]:mt-10 [&_h3]:mb-4 [&_ul]:mt-4 [&_strong]:text-ivory [&_a]:text-champagne [&_a:hover]:text-champagne-light" dangerouslySetInnerHTML={{ __html: service.fullDescription }} />

                {/* Benefits */}
                <div className="mt-14 p-8 rounded-2xl bg-sage-dark border border-white/10">
                  <h2 className="font-display font-semibold text-h3 text-ivory mb-6"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Bu Tedaviden Beklentileriniz
                  </h2>
                  <ul className="grid sm:grid-cols-2 gap-4" role="list">
                    {service.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 flex-shrink-0 text-champagne mt-0.5" aria-hidden="true" />
                        <span className="text-muted leading-relaxed">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Conditions treated */}
                <div className="mt-14">
                  <h2 className="font-display font-semibold text-h3 text-ivory mb-6"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Tedavi Edilen Durumlar
                  </h2>
                  <ul className="space-y-3" role="list">
                    {service.conditions.map((condition) => (
                      <li key={condition} className="flex items-center gap-3 p-4 rounded-xl bg-sage-dark border border-white/10 transition-colors hover:border-champagne/40">
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-champagne" aria-hidden="true" />
                        <span className="text-muted">{condition}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Related services */}
                {relatedServices.length > 0 && (
                  <div className="mt-14">
                    <h2 className="font-display font-semibold text-h3 text-ivory mb-6"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      İlgili Hizmetler
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {relatedServices.map((related) => (
                        <Link
                          key={related.slug}
                          href={`/hizmetler/${related.slug}`}
                          className="group surface-sage-dark border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:border-champagne/40 hover:shadow-soft"
                        >
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors mb-4" aria-hidden="true">
                            {related.icon}
                          </div>
                          <h3 className="font-display font-semibold text-h4 text-ivory mb-2 leading-snug group-hover:text-champagne transition-colors"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            {related.title}
                          </h3>
                          <p className="text-sm text-muted leading-relaxed mb-4">{related.shortDescription}</p>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-sage-light group-hover:text-champagne transition-colors">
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
                  <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                    <h3 className="font-display font-semibold text-h3 text-ivory mb-6"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      Hızlı Bilgi
                    </h3>
                    <dl className="space-y-5 mb-6">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Clock className="h-5 w-5" />
                        </span>
                        <div>
                          <dt className="text-subtle mb-1">Seans Süresi</dt>
                          <dd className="font-medium text-ivory">{service.duration}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Calendar className="h-5 w-5" />
                        </span>
                        <div>
                          <dt className="text-subtle mb-1">İlk Değerlendirme</dt>
                          <dd className="font-medium text-ivory">{clinic.policy.initialAssessmentMinutes} dakika</dd>
                        </div>
                      </div>
                      {showContact && (
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                            <MapPin className="h-5 w-5" />
                          </span>
                          <div>
                            <dt className="text-subtle mb-1">Konum</dt>
                            <dd className="font-medium text-ivory">{clinic.location.district} / {clinic.location.city}</dd>
                          </div>
                        </div>
                      )}
                    </dl>

                    <Link href="/randevu" className="block">
                      <Button className="w-full" size="lg" icon={<Calendar className="h-5 w-5" />}>
                        Randevu Al
                      </Button>
                    </Link>
                    <p className="text-xs text-subtle mt-4 text-center">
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
                        Fizyoterapi değerlendirmesi ile size en uygun tedavi planını birlikte oluşturalım.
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
                            <Phone className="h-5 w-5" aria-hidden="true" />
                            Arayın
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* KVKK notice */}
                  <p className="text-xs text-subtle text-center">
                    Formu doldurarak{' '}
                    <Link href="/kvkk" className="text-champagne underline underline-offset-2 hover:text-champagne-light">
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