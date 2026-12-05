'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { gsap, prefersReducedMotion, isDesktopOrTablet } from '@/lib/gsap';
import { clinic, therapistDisplayTitle } from '@/lib/clinic';

export function PersonalIntro() {
  const portraitRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. IMAGE REVEAL - portrait photo with mask animation
      if (portraitRef.current) {
        gsap.fromTo(
          portraitRef.current,
          { clipPath: 'inset(100% 0 0 0)', scale: 1.05 },
          {
            clipPath: 'inset(0 0 0 0)',
            scale: 1,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: portraitRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 2. PARALLAX DEPTH on desktop/tablet
      if (isDesktopOrTablet() && portraitRef.current) {
        gsap.to(portraitRef.current, {
          yPercent: 15,
          ease: 'none',
          scrollTrigger: {
            trigger: portraitRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 3. TEXT STAGGER ANIMATION
      const textElements = textRef.current?.querySelectorAll('[data-stagger]');
      if (textElements?.length) {
        gsap.fromTo(
          textElements,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.1,
            scrollTrigger: {
              trigger: textRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 4. DECORATIVE LINES ANIMATION
      const decorativeLines = textRef.current?.querySelectorAll('[data-line-reveal]');
      if (decorativeLines?.length) {
        gsap.fromTo(
          decorativeLines,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.15,
            scrollTrigger: {
              trigger: textRef.current,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hakkinda"
      className="section-padding surface-ivory"
      aria-labelledby="personal-heading"
    >
      <div className="container-custom">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Image - left, larger, editorial frame */}
          <div
            ref={portraitRef}
            className="lg:col-span-7 lg:col-start-1 relative aspect-[4/5] lg:aspect-[3/4]"
          >
            {/* Layered frame effect */}
            <div className="absolute inset-0 bg-deep-forest" aria-hidden="true" />
            <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
            <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
            <div className="absolute inset-12 bg-gradient-to-br from-champagne/10 to-transparent" aria-hidden="true" />
            <Image
              src={clinic.profileImage.src}
              alt={clinic.profileImage.alt}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1023px) 100vw, 50vw"
            />
          </div>

          {/* Text - right, narrower, editorial */}
          <div
            ref={textRef}
            className="lg:col-span-5 lg:col-start-9 self-center pt-12 lg:pt-0"
          >
            <div className="flex items-center gap-4 mb-6">
              <hr data-line-reveal className="divider h-px bg-champagne" aria-hidden="true" />
              <span data-stagger className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Hakkında
              </span>
            </div>

            <h2
              id="personal-heading"
              data-stagger
              className="font-display font-semibold text-display-sm lg:text-display text-deep-forest mb-6 leading-[1.05]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              {therapistDisplayTitle}
              <br />
              {clinic.therapist.name}
            </h2>

            <div
              data-stagger
              className="prose prose-slate max-w-none text-text-muted leading-relaxed space-y-5 text-base lg:text-lg"
            >
              <p className="leading-relaxed">
                Fizyoterapist olarak ortopedik ve nörolojik rehabilitasyonda kapsamlı klinik deneyime sahibim.
                Edindiğim kanıta dayalı protokolleri, her hasta için bireyselleştirilmiş tedavi planlarına dönüştürüyorum.
              </p>
              <p className="leading-relaxed">
                Yaklaşımım; sorunun kaynağını tespit etmeye, hastayı sürecin merkezine koymaya
                ve sadece semptom değil, fonksiyonu hedeflemeye dayanır. Manuel terapi, nörodinamik
                mobilizasyon ve kademeli egzersiz protokollerini birleştirerek, hastalarımın
                günlük yaşamlarına güvenli ve hedeflenen süreçte dönüşlerini sağlıyorum.
              </p>
            </div>

            {/* Credentials - minimal, elegant - only show verified */}
            {clinic.credentials.verified && clinic.credentials.items.length > 0 && (
              <div data-stagger className="mt-12 flex flex-wrap items-center gap-5 text-sm">
                {clinic.credentials.items
                  .filter((c) => c.verified)
                  .map((cred, index) => (
                    <div key={index} className="flex items-center gap-2 text-text-muted">
                      <span className="text-champagne font-semibold">{cred.abbr}</span>
                      <span>{cred.label}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}