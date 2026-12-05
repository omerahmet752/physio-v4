'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

export function Hero() {
  const heroImageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. SLOW CAMERA MOVEMENT - subtle zoom + pan on hero image
      if (heroImageRef.current) {
        gsap.to(heroImageRef.current, {
          scale: 1.08,
          xPercent: -2,
          yPercent: -1,
          duration: 20,
          ease: 'none',
          repeat: -1,
          yoyo: true,
        });
      }

      // 2. MASK REVEAL for headline - split lines
      const headlineLines = contentRef.current?.querySelectorAll('[data-mask-reveal]');
      if (headlineLines?.length) {
        gsap.fromTo(
          headlineLines,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          {
            clipPath: 'inset(0 0 0 0)',
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.15,
            delay: 0.3,
          }
        );
      }

      // 3. STAGGER for eyebrow, subheadline, buttons, trust indicator
      const staggerElements = contentRef.current?.querySelectorAll('[data-stagger]');
      if (staggerElements?.length) {
        gsap.fromTo(
          staggerElements,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.1,
            delay: 0.5,
          }
        );
      }

      // 4. SCROLL INDICATOR - cinematic pulse
      const scrollIndicator = contentRef.current?.querySelector('[data-scroll-indicator]');
      if (scrollIndicator) {
        gsap.to(scrollIndicator, {
          y: 12,
          duration: 2,
          ease: 'power1.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="relative min-h-[90svh] lg:min-h-[100svh] flex items-center justify-center w-full"
      aria-labelledby="hero-heading"
      ref={contentRef}
    >
      {/* Full-width horizontal physio photo - cinematic composition (local, optimized) */}
      <div ref={heroImageRef} className="absolute inset-0 -z-10" aria-hidden="true">
        <picture>
          <source
            media="(min-width: 1440px)"
            srcSet="
              /images/hero-therapy.jpg 1x
            "
          />
          <source
            media="(min-width: 1024px)"
            srcSet="
              /images/hero-therapy.jpg 1x
            "
          />
          <source
            media="(min-width: 768px)"
            srcSet="
              /images/hero-therapy.jpg 1x
            "
          />
          <img
            src="/images/hero-therapy.jpg"
            alt=""
            className="w-full h-full object-cover object-center"
            aria-hidden="true"
          />
        </picture>

        {/* Enhanced gradient overlay for text readability - stronger, more natural transition */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(20, 46, 39, 0.15) 0%, rgba(20, 46, 39, 0.3) 25%, rgba(20, 46, 39, 0.55) 50%, rgba(20, 46, 39, 0.85) 75%, rgba(20, 46, 39, 0.98) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Subtle vignette for depth - softer */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 50%, rgba(20, 46, 39, 0.35) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Subtle noise texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%22")',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Content - centered vertically */}
      <div className="container-custom relative z-10 px-4 pb-16 lg:pb-24 w-full">
        <div className="max-w-5xl mx-auto text-center">
          {/* Eyebrow / Category label */}
          <span
            data-stagger
            className="inline-block text-xs uppercase tracking-[0.25em] text-champagne font-semibold mb-6"
            style={{ fontFeatureSettings: '"ss01" 1' }}
          >
            Fizyoterapi · Kadıköy, İstanbul
          </span>

          {/* Headline — Cormorant Garamond, large and editorial — balanced two lines */}
          <h1
            id="hero-heading"
            className="font-display font-semibold leading-[1.05] tracking-tight text-white mb-8"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            <span data-mask-reveal className="block">Hareketinize Değer</span>
            <br />
            <span data-mask-reveal className="relative inline-block text-champagne" style={{ fontStyle: 'italic', fontWeight: '500' }}>
              Katın.
            </span>
          </h1>

          {/* Subheadline — Manrope */}
          <p data-stagger className="text-base lg:text-lg text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed">
            Bireysel değerlendirme ve kişiye özel fizyoterapi yaklaşımı.
          </p>

          {/* Buttons - accessible touch targets */}
          <div data-stagger className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/randevu"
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
          <p data-stagger className="mt-12 text-white/60 text-xs uppercase tracking-[0.15em] font-medium">
            Kanıta Dayalı Protokoller · Hasta Odaklı
          </p>
        </div>

        {/* Scroll indicator - cinematic */}
        <motion.div
          data-scroll-indicator
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 1.2, ease: 'easeOut' }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/70"
          aria-hidden="true"
        >
          <span className="text-[0.55rem] uppercase tracking-[0.3em] font-medium text-champagne">Keşfet</span>
          <motion.svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 5v14M19 12l-7 7-7-7" />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}