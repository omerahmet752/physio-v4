'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import Link from 'next/link';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { gsap, prefersReducedMotion, createRevealFrom, ScrollTrigger } from '@/lib/gsap';
import { useEffect, useRef } from 'react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

export function Contact() {
  const contactRef = useRef<HTMLElement>(null);
  // Always render content — progressive enhancement
  // isContactPublishable checks verified status AND NEXT_PUBLIC_PUBLISH_CONTACT
  const showContact = isContactPublishable(clinic.location.verified);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Header reveal
      const header = contactRef.current?.querySelector('[data-contact-header]');
      if (header) {
        createRevealFrom(
          header,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: header,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
            immediateRender: false,
          }
        );
      }

      // Contact info reveal (left column)
      const contactInfo = contactRef.current?.querySelector('[data-contact-info]');
      if (contactInfo) {
        createRevealFrom(
          contactInfo,
          { x: -40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: contactInfo,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
            immediateRender: false,
          }
        );
      }

      // CTA/Appointment reveal (right column)
      const contactCTA = contactRef.current?.querySelector('[data-contact-cta]');
      if (contactCTA) {
        createRevealFrom(
          contactCTA,
          { x: 40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            delay: 0.15,
            scrollTrigger: {
              trigger: contactCTA,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
            immediateRender: false,
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={contactRef}
      id="iletisim"
      className="section-padding surface-deep-forest relative overflow-hidden"
      aria-labelledby="contact-heading"
      data-scroll-reveal
    >
      {/* Subtle background pattern */}
      <div className="absolute inset-0 -z-10 opacity-5" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60vw] max-w-[500px] h-[60vw] max-h-[500px] rounded-full blur-3xl" style={{ background: 'var(--color-champagne)' }} />
      </div>

      <div className="container-custom relative overflow-x-hidden">
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-8 max-w-full">
          {/* Header - aligned with left column (address block) */}
          <div
            data-contact-header
            data-reveal
            className="lg:col-span-5 lg:col-start-1 mb-10 lg:mb-0 text-left relative"
          >
            {/* Decorative line - absolute, doesn't push content */}
            <hr className="divider h-px bg-champagne absolute left-0 top-3 w-16" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold block mb-5">
              İletişim
            </span>
            <h2
              id="contact-heading"
              className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              İletişime<br />
              Geçin
            </h2>
          </div>

          {/* Contact info - left */}
          <div
            data-contact-info
            data-reveal
            className="lg:col-span-5 lg:col-start-1 self-start"
          >
            <div className="space-y-3 sm:space-y-4">
              {/* Address — ALWAYS visible; if not verified, show "coming soon" in-line */}
              <div className="flex flex-col items-start gap-2">
                {/* Icon - above text like mobile, both left-aligned with header */}
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-champagne" aria-hidden="true">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-h4 text-ivory mb-1"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Adres
                  </h3>
                  {showContact ? (
                    <address className="not-italic text-ivory/90 leading-relaxed">
                      {clinic.location.full}
                    </address>
                  ) : (
                    <p className="text-sage-light text-sm">
                      Adres doğrulanıyor — yakında yayınlanacak.
                    </p>
                  )}
                </div>
              </div>

              {/* Phone — ALWAYS visible */}
              <a
                href={clinic.contact.phoneLink}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-h4 text-ivory mb-1"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Telefon
                  </h3>
                  {showContact ? (
                    <p className="text-ivory/90 group-hover:text-champagne transition-colors nowrap">
                      {clinic.contact.phone}
                    </p>
                  ) : (
                    <p className="text-sage-light text-sm">
                      Telefon doğrulanıyor — yakında yayınlanacak.
                    </p>
                  )}
                </div>
              </a>

              {/* Email — ALWAYS visible (even if empty, show placeholder) */}
              {showContact && clinic.contact.email ? (
                <a
                  href={`mailto:${clinic.contact.email}`}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-h4 text-ivory mb-1"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      E-posta
                    </h3>
                    <p className="text-ivory/90 group-hover:text-champagne transition-colors">
                      {clinic.contact.email}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-h4 text-ivory mb-1"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      E-posta
                    </h3>
                    <p className="text-sage-light text-sm">
                      Kurumsal e-posta hazırlanıyor — yakında yayınlanacak.
                    </p>
                  </div>
                </div>
              )}

              {/* Hours — ALWAYS visible */}
              {showContact && (
                <div>
                  <h3 className="font-display font-semibold text-h4 text-ivory mb-3"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Çalışma Saatleri
                  </h3>
                  <dl className="space-y-2">
                    {clinic.hours.list.map((hour, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between gap-4 py-2 border-b border-white/5 last:border-0"
                      >
                        <dt className="text-sage-light text-sm">{hour.days}</dt>
                        <dd className="flex items-center gap-2 text-ivory/90 text-sm font-medium">
                          <Clock className="h-4 w-4 text-champagne" aria-hidden="true" />
                          {hour.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* CTA / Appointment - right */}
          <div
            data-contact-cta
            data-reveal
            className="lg:col-span-7 lg:col-start-6 self-center"
          >
            <div className="bg-white/5 border border-white/10 p-4 lg:p-8 rounded-2xl max-w-full overflow-hidden">
              <h3 className="font-display font-semibold text-h3 text-ivory mb-3"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Randevu Alın
              </h3>
              <p className="text-ivory/70 mb-6 max-w-md">
                Değerlendirme randevunuz için formu doldurun, bize telefon edin ya da WhatsApp'tan yazın.
                Size en uygun zamanı birlikte belirleyelim.
              </p>

              <div className="space-y-3">
                <Link
                  href="/randevu"
                  className="flex items-center justify-center w-full py-3 lg:py-4 bg-champagne text-deep-forest text-xs lg:text-sm font-semibold uppercase tracking-[0.14em] min-h-[44px] lg:min-h-[48px] hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne transition-all duration-300 ease-out text-wrap break-words"
                >
                  Online Randevu Sistemi
                </Link>

                {showContact && (
                  <a
                    href={clinic.contact.phoneLink}
                    className="flex items-center justify-center w-full py-3 lg:py-4 border-2 border-ivory/30 text-ivory text-xs lg:text-sm font-semibold uppercase tracking-[0.14em] min-h-[44px] lg:min-h-[48px] hover:bg-ivory hover:text-deep-forest transition-all duration-300 ease-out text-wrap break-words"
                  >
                    <Phone className="h-5 w-5 mr-2 flex-shrink-0" aria-hidden="true" />
                    Şimdi Ara: {clinic.contact.phone}
                  </a>
                )}

                {showContact && clinic.contact.whatsappVerified && (
                  <a
                    href={clinic.contact.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full py-3 lg:py-4 border-2 border-ivory/30 text-ivory text-xs lg:text-sm font-semibold uppercase tracking-[0.14em] min-h-[44px] lg:min-h-[48px] hover:bg-ivory/10 transition-all duration-300 ease-out text-wrap break-words"
                  >
                    <WhatsAppIcon className="h-5 w-5 mr-2 flex-shrink-0 text-green-400" aria-hidden="true" />
                    WhatsApp ile Yaz
                  </a>
                )}

                {!showContact && (
                  <p className="text-sage-light text-sm text-center py-3">
                    Telefon ve WhatsApp iletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.
                    Online randevu sistemini kullanarak bizimle iletişime geçebilirsiniz.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}