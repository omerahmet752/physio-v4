'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap, prefersReducedMotion, isDesktopOrTablet, createRevealFrom, ScrollTrigger } from '@/lib/gsap';

export function Hero() {
  const heroImageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. CINEMATIC CAMERA MOVEMENT — subtle zoom + pan on hero image (20s loop) — DESKTOP ONLY
      if (isDesktopOrTablet() && heroImageRef.current) {
        gsap.to(heroImageRef.current, {
          scale: 1.06,
          xPercent: -1.5,
          yPercent: -1,
          duration: 20,
          ease: 'none',
          repeat: -1,
          yoyo: true,
        });
      }

      // 2. MASK REVEAL for headline — split lines (progressive enhancement: visible by default, immediateRender: false)
      const headlineLines = contentRef.current?.querySelectorAll('[data-mask-reveal]');
      if (headlineLines?.length) {
        gsap.fromTo(
          headlineLines,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          {
            clipPath: 'inset(0 0 0 0)',
            opacity: 1,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.12,
            delay: 0.4,
            immediateRender: false, // Progressive enhancement: content visible by default
          }
        );
      }

      // 3. STAGGER for eyebrow, subheadline, buttons, trust indicator (progressive enhancement)
      const staggerElements = contentRef.current?.querySelectorAll('[data-stagger]');
      if (staggerElements?.length) {
        gsap.fromTo(
          staggerElements,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.08,
            delay: 0.7,
            immediateRender: false, // Progressive enhancement
          }
        );
      }

      // 4. SCROLL INDICATOR — cinematic pulse + path drawing
      if (scrollIndicatorRef.current) {
        gsap.to(scrollIndicatorRef.current, {
          y: 10,
          duration: 2.2,
          ease: 'power1.inOut',
          repeat: -1,
          yoyo: true,
        });

        // SVG path draw animation
        const path = scrollIndicatorRef.current.querySelector('[data-scroll-path]') as SVGGeometryElement | null;
        if (path) {
          const pathLength = path.getTotalLength();
          gsap.fromTo(path,
            { strokeDasharray: pathLength, strokeDashoffset: pathLength },
            {
              strokeDashoffset: 0,
              duration: 1.5,
              ease: 'power2.inOut',
              delay: 1.2,
              repeat: -1,
              repeatDelay: 1,
              yoyo: true,
            }
          );
        }
      }

      // 5. SCROLL-DRIVEN STORYTELLING: Content reveals on scroll (V10 restoration)
      // REMOVED: Global [data-scroll-reveal] [data-reveal] animation — this conflicted with
      // each section's own createRevealFrom() on the same elements, causing double animations
      // and invisible content. Each section now owns its reveals.
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[40svh] md:min-h-[50svh] lg:min-h-[60svh] xl:min-h-[70svh] flex items-center justify-center w-full pt-16 lg:pt-20"
      aria-labelledby="hero-heading"
      ref={contentRef}
    >
      {/* Full-width horizontal physio photo - cinematic composition (local, optimized) */}
      <div ref={heroImageRef} className="absolute inset-0 -z-10" aria-hidden="true">
        <picture>
          <source
            media="(min-width: 1440px)"
            srcSet="/images/hero-physio.jpg 1x"
          />
          <source
            media="(min-width: 1024px)"
            srcSet="/images/hero-physio.jpg 1x"
          />
          <source
            media="(min-width: 768px)"
            srcSet="/images/hero-physio.jpg 1x"
          />
          <img
            src="/images/hero-physio.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
            aria-hidden="true"
            onError={(e) => { e.currentTarget.src = '/images/hero-therapy.jpg'; e.currentTarget.onerror = null; }}
          />
        </picture>

        {/* Enhanced gradient overlay for text readability - stronger, natural transition */}
        <div
          className="absolute inset-0"
          style={{ background: 'var(--color-gradient-hero-overlay)' }}
          aria-hidden="true"
        />

        {/* Subtle vignette for depth */}
        <div
          className="absolute inset-0"
          style={{ background: 'var(--color-gradient-hero-vignette)' }}
          aria-hidden="true"
        />

        {/* Subtle noise texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: 'var(--color-gradient-hero-noise)' }}
          aria-hidden="true"
        />
      </div>

      {/* Content - centered vertically, below header */}
      <div className="container-custom relative z-10 px-4 pb-12 lg:pb-16 w-full">
        <div className="max-w-5xl mx-auto text-center">
          {/* Eyebrow / Category label */}
          <span
            data-stagger
            className="inline-block text-xs uppercase tracking-[0.25em] text-champagne font-semibold mb-5"
            style={{ fontFeatureSettings: '"ss01" 1' }}
          >
            Fizyoterapi · Maltepe, İstanbul
          </span>

          {/* Headline — Cormorant Garamond, large and editorial — balanced two lines */}
          <h1
            id="hero-heading"
            className="font-display font-semibold leading-[1.05] tracking-tight text-white mb-6"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            <span data-mask-reveal className="block">Hareketinize Değer</span>
            <br />
            <span data-mask-reveal className="relative inline-block text-champagne" style={{ fontStyle: 'italic', fontWeight: '500' }}>
              Katın.
            </span>
          </h1>

          {/* Subheadline — Manrope */}
          <p data-stagger className="text-base lg:text-lg text-white/90 max-w-2xl mx-auto mb-8 leading-relaxed">
            Bireysel değerlendirme ve kişiye özel fizyoterapi yaklaşımı.
          </p>

          {/* Buttons - accessible touch targets */}
          <div data-stagger className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href="/randevu"
              data-hero-cta
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-champagne text-deep-forest text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest"
            >
              Randevu Al
            </Link>
            <Link
              href="#hizmetler"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-white hover:text-deep-forest transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest"
            >
              Çalışma Alanları
            </Link>
          </div>

          {/* Trust indicator - subtle */}
          <p data-stagger className="text-white/70 text-xs uppercase tracking-[0.15em] font-medium">
            Kanıta Dayalı Protokoller · Hasta Odaklı
          </p>
        </div>

        {/* Scroll indicator - cinematic, perfectly centered and independent */}
        <div
          ref={scrollIndicatorRef}
          data-scroll-indicator
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/70"
          aria-hidden="true"
        >
          <span className="text-[0.55rem] uppercase tracking-[0.3em] font-medium text-champagne text-center whitespace-nowrap">Keşfet</span>
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              data-scroll-path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 5v14M19 12l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}