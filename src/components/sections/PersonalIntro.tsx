'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { gsap, prefersReducedMotion, isDesktopOrTablet, createRevealFrom, ScrollTrigger } from '@/lib/gsap';
import { clinic, therapistDisplayTitle } from '@/lib/clinic';

export function PersonalIntro() {
  const portraitRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. IMAGE REVEAL - portrait photo with mask animation (cinematic opening)
      if (portraitRef.current) {
        gsap.fromTo(
          portraitRef.current,
          { clipPath: 'inset(100% 0 0 0)', scale: 1.05 },
          {
            clipPath: 'inset(0 0 0 0)',
            scale: 1,
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: portraitRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
            immediateRender: false, // Progressive enhancement
          }
        );
      }

      // 2. PARALLAX DEPTH on desktop/tablet - subtle editorial depth
      if (isDesktopOrTablet() && portraitRef.current) {
        gsap.to(portraitRef.current, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: portraitRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });
      }

      // 3. LINE-BY-LINE TYPOGRAPHY REVEAL — HeyOz signature: editorial text reveals line by line
      if (textRef.current) {
        // Split all prose paragraphs into individual lines
        const proseElements = textRef.current.querySelectorAll('[data-prose-lines]');
        proseElements.forEach((proseEl, proseIndex) => {
          const lines = proseEl.querySelectorAll('[data-line]');
          if (lines.length > 0) {
            gsap.fromTo(
              lines,
              { y: '100%', opacity: 0 },
              {
                y: '0%',
                opacity: 1,
                duration: 0.9,
                ease: 'power3.out',
                stagger: 0.06,
                scrollTrigger: {
                  trigger: proseEl,
                  start: 'top 80%',
                  toggleActions: 'play none none reverse',
                  invalidateOnRefresh: true,
                },
                immediateRender: false,
              }
            );
          }
        });

        // Stagger for heading, eyebrow, credentials (not line-by-line)
        const staggerElements = textRef.current.querySelectorAll('[data-stagger]:not([data-prose-lines])');
        staggerElements.forEach((el, index) => {
          createRevealFrom(
            el,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              delay: index * 0.1,
              scrollTrigger: {
                trigger: textRef.current,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        });

        // 4. DECORATIVE LINES ANIMATION — progressive enhancement
        const decorativeLines = textRef.current.querySelectorAll('[data-line-reveal]');
        decorativeLines.forEach((el, index) => {
          createRevealFrom(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 1,
              ease: 'power3.out',
              delay: index * 0.1,
              scrollTrigger: {
                trigger: textRef.current,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    });

    return () => ctx.revert();
  }, [isMobile]);

  // Split long paragraphs into lines for line-by-line animation
  const splitIntoLines = (text: string) => {
    // Split by sentences and wrap each in a span with data-line
    // This creates the "line-by-line" editorial reveal effect
    const sentences = text.split(/(?<=[.!?])\s+/);
    return sentences.map((sentence, i) => (
      <span key={i} data-line className="block">
        {sentence.trim()}{' '}
      </span>
    ));
  };

  return (
    <section
      id="hakkinda"
      className="section-padding surface-deep-forest"
      aria-labelledby="personal-heading"
      data-scroll-reveal
    >
      <div className="container-custom">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Image - left, larger, editorial frame */}
          <div
            ref={portraitRef}
            className="lg:col-span-7 lg:col-start-1 relative aspect-[4/5] lg:aspect-[3/4]"
          >
            {/* Layered frame effect */}
            <div className="absolute inset-0 bg-forest" aria-hidden="true" />
            <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
            <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
            <div className="absolute inset-12 bg-gradient-to-br from-champagne/10 to-transparent" aria-hidden="true" />
            <Image
              src="/images/profile-physio.jpg"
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
            className="lg:col-span-5 lg:col-start-9 self-center pt-8 lg:pt-0"
          >
            <div data-reveal className="flex items-center gap-4 mb-5">
              <hr data-line-reveal className="divider h-px bg-champagne" aria-hidden="true" />
              <span data-stagger className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Hakkında
              </span>
            </div>

            <h2
              id="personal-heading"
              data-stagger
              data-reveal
              className="font-display font-semibold text-display-sm lg:text-display text-ivory mb-5 leading-[1.05]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              {therapistDisplayTitle}
              <br />
              {clinic.therapist.name}
            </h2>

            {/* Line-by-line typography reveal — HeyOz editorial style */}
            <div data-prose-lines data-reveal className="prose prose-slate max-w-none text-sage-light leading-relaxed space-y-4 text-base lg:text-lg">
              <p className="leading-relaxed">
                {splitIntoLines(
                  'Fizyoterapist olarak ortopedik ve nörolojik rehabilitasyonda kapsamlı klinik deneyime sahibim. Edindiğim kanıta dayalı protokolleri, her hasta için bireyselleştirilmiş tedavi planlarına dönüştürüyorum.'
                )}
              </p>
              <p className="leading-relaxed">
                {splitIntoLines(
                  'Yaklaşımım; sorunun kaynağını tespit etmeye, hastayı sürecin merkezine koymaya ve sadece semptom değil, fonksiyonu hedeflemeye dayanır. Manuel terapi, nörodinamik mobilizasyon ve kademeli egzersiz protokollerini birleştirerek, hastalarımın günlük yaşamlarına güvenli ve hedeflenen süreçte dönüşlerini sağlıyorum.'
                )}
              </p>
            </div>

            {/* Credentials - minimal, elegant - only show verified */}
            {clinic.credentials.verified && clinic.credentials.items.length > 0 && (
              <div data-stagger data-reveal className="mt-10 flex flex-wrap items-center gap-5 text-sm">
                {clinic.credentials.items
                  .filter((c) => c.verified)
                  .map((cred, index) => (
                    <div key={index} className="flex items-center gap-2 text-sage-light">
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