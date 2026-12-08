'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { gsap, ScrollTrigger, prefersReducedMotion, createRevealFrom } from '@/lib/gsap';

/** SSR-safe mobile detection using useSyncExternalStore for consistent server/client rendering. */
function useIsMobile(): boolean {
  // Subscribe to media query changes
  const subscribe = (callback: () => void) => {
    if (typeof window === 'undefined') return () => {};
    const mql = window.matchMedia('(max-width: 1023px)');
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
  };

  // Get current snapshot (client only)
  const getSnapshot = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
  };

  // Get server snapshot (always false for SSR)
  const getServerSnapshot = () => false;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const journeySteps = [
  {
    number: '01',
    phase: 'Değerlendirme',
    duration: 'İlk adım',
    title: 'Kapsamlı Değerlendirme',
    description:
      'Öykü alma (anamnez), fiziksel muayene, hareket analizi, fonksiyonel testler ve hedef belirleme. Bu aşama süresince sorunun kaynağını tespit ederiz.',
    image: '/images/approach-01.jpg',
    details: [
      'Ayrıntılı hasta öyküsü',
      'Fiziksel muayene ve hareket analizi',
      'Fonksiyonel testler ve ölçümler',
      'Hedef belirleme ve protokol tasarımı',
    ],
  },
  {
    number: '02',
    phase: 'Kişiye Özel Planlama',
    duration: 'Sizin için',
    title: 'Bireysel Protokol ve Planlama',
    description:
      'Kanıta dayalı, hastaya özel tedavi planı. Manuel terapi, kademeli egzersiz, motor kontrol, propriyosepsiyon ve ağrı eğitimi entegre edilir.',
    image: '/images/approach-02.jpg',
    details: [
      'Manuel terapi ve mobilizasyon teknikleri',
      'Kademeli egzersiz ve motor kontrol',
      'Propriyosepsiyon ve nörodinamik mobilizasyon',
      'Ağrı yönetimi ve hastaya eğitim',
    ],
  },
  {
    number: '03',
    phase: 'Aktif Rehabilitasyon',
    duration: 'Uygulama',
    title: 'Fonksiyonel Rehabilitasyon',
    description:
      'Fonksiyonel antrenman, spora özgü hareket eğitimi, yük toleransı geliştirme ve öz-yönetim becerileri kazandırma.',
    image: '/images/approach-03.jpg',
    details: [
      'Fonksiyonel antrenman ve hareket kalitesi',
      'Spora özgü hareket eğitimi',
      'Yük toleransı ve dayanıklılık geliştirme',
      'Öz-yönetim ve ev egzersizlerini bağımsız uygulama',
    ],
  },
  {
    number: '04',
    phase: 'Takip',
    duration: 'Süreklilik',
    title: 'Günlük Yaşama Dönüş ve Uzun Vadeli Takip',
    description:
      'Günlük yaşama ve spora güvenli dönüş, ev egzersiz programı güncellemesi, dönemsel kontrol seansları ve yeniden yaralanma önleme.',
    image: '/images/approach-04.jpg',
    details: [
      'Günlük yaşama ve spora güvenli dönüş',
      'Ev egzersiz programı güncellemesi',
      'Dönemsel kontrol seansları',
      'Yeniden yaralanma önleme stratejileri',
    ],
  },
];

export function Approach() {
  const stickyImageRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement>(null);
  const imageLayersRef = useRef<(HTMLDivElement | null)[]>([]);
  const isMobile = useIsMobile();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    // Mobile: no ScrollTrigger at all — pure CSS/motion behaviour
    if (prefersReducedMotion() || isMobile) return;

    const ctx = gsap.context(() => {
      // 1. STICKY IMAGE AREA - stays fixed while steps scroll
      //    NOTE: pinSpacing false + CSS sticky = no layout shift, no giant gaps
      if (stickyImageRef.current) {
        ScrollTrigger.create({
          trigger: stickyImageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: false, // CSS `sticky` handles it — no pin-spacing gaps
          invalidateOnRefresh: true,
        });
      }

      // 2. PROGRESS INDICATOR - animates as user scrolls through steps
      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.approach-steps',
              start: 'top 60%',
              end: 'bottom 70%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 3. STEP SYNCHRONIZATION — active step highlight + crossfade
      stepRefs.current.forEach((stepEl, index) => {
        if (!stepEl) return;

        const stepNumber = stepEl.querySelector('[data-step-number]');
        const stepTitle = stepEl.querySelector('[data-step-title]');
        const stepContent = stepEl.querySelector('[data-step-content]');

        const activate = () => {
          if (stepNumber) gsap.to(stepNumber, { color: 'var(--color-champagne)', duration: 0.4 });
          if (stepTitle) gsap.to(stepTitle, { color: 'var(--color-champagne)', duration: 0.4 });
          // Crossfade image layers
          imageLayersRef.current.forEach((layer, i) => {
            if (!layer) return;
            gsap.to(layer, {
              opacity: i === index ? 1 : 0,
              duration: 0.7,
              ease: 'power2.inOut',
            });
          });
        };

        const deactivate = () => {
          if (stepNumber) gsap.to(stepNumber, { color: 'var(--color-champagne/65)', duration: 0.4 });
          if (stepTitle) gsap.to(stepTitle, { color: 'var(--color-ivory)', duration: 0.4 });
        };

        ScrollTrigger.create({
          trigger: stepEl,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: activate,
          onEnterBack: activate,
          onLeave: deactivate,
          onLeaveBack: deactivate,
          invalidateOnRefresh: true,
        });

        // Content reveal animation — progressive enhancement
        if (stepContent) {
          createRevealFrom(
            stepContent,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: stepEl,
                start: 'top 78%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });
    });

    return () => ctx.revert();
  }, [isMobile]);

  // Mobile: lightweight but creative — mask reveal + phase transitions, NOT a plain list
  if (isMobile) {
    return (
      <section
        id="yaklasim"
        className="section-padding surface-deep-forest"
        aria-labelledby="approach-heading"
      >
        <div className="container-custom">
          {/* Header */}
          <motion.div
            {...(!shouldReduceMotion ? {
              initial: { opacity: 0, y: 24 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, margin: '-60px' },
              transition: { duration: 0.6, ease: 'easeOut' },
            } : {})}
            className="max-w-2xl mb-4"
          >
            <div className="flex items-center gap-4 mb-4">
              <hr className="divider h-px bg-champagne" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Süreç
              </span>
            </div>
            <h2
              id="approach-heading"
              className="font-display font-semibold text-display-sm text-ivory leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              Fizyoterapi<br />
              Sürecim
            </h2>
          </motion.div>

          {/* Mobile Steps — image mask reveal + synchronized content */}
          <div className="space-y-3">
            {journeySteps.map((step, index) => (
              <motion.article
                key={step.phase}
                {...(!shouldReduceMotion ? {
                  initial: { opacity: 0, y: 30 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, margin: '-40px' },
                  transition: { duration: 0.6, ease: 'easeOut' },
                } : {})}
                className="relative"
              >
                {/* Image with mask reveal — image opens from top as you scroll */}
                <div className="relative mb-3 overflow-hidden rounded-xl max-h-[120px] sm:max-h-[140px] md:max-h-[160px]" style={{ aspectRatio: step.number === '04' ? '1 / 1' : '3 / 2' }}>
                  <motion.div
                    {...(!shouldReduceMotion ? {
                      initial: { clipPath: 'inset(100% 0 0 0)' },
                      whileInView: { clipPath: 'inset(0% 0 0 0)' },
                      viewport: { once: true, margin: '-80px' },
                      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                    } : {})}
                    className="absolute inset-0"
                  >
                    <Image
                      src={step.image}
                      alt=""
                      width={800}
                      height={step.number === '04' ? 800 : 533}
                      className="w-full h-full object-cover object-center"
                      sizes="100vw"
                    />
                  </motion.div>
                  {/* Phase number overlay */}
                  <span
                    className="absolute bottom-3 left-3 font-display font-semibold text-4xl text-white/25 leading-none"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-block text-xs uppercase tracking-[0.18em] text-champagne font-semibold">
                      {step.duration}
                    </span>
                    <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
                  </div>

                  <h3 className="font-display font-semibold text-h2 text-ivory leading-[1.1]"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {step.title}
                  </h3>
                  <p className="text-sage-light leading-relaxed">
                    {step.description}
                  </p>

                  <ul className="space-y-2 text-sage-light leading-relaxed" role="list">
                    {step.details.map((detail, i) => (
                      <li key={detail} className="flex items-start gap-3">
                        <span
                          className={cn(
                            'flex-shrink-0 w-2 h-2 rounded-full mt-2 transition-colors duration-300',
                            index === 0 ? 'bg-champagne' : 'bg-white/20'
                          )}
                          aria-hidden="true"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {index < journeySteps.length - 1 && (
                  <hr className="my-3 h-px bg-white/10" aria-hidden="true" />
                )}
              </motion.article>
            ))}
          </div>

          {/* Important note */}
          <motion.p
            {...(!shouldReduceMotion ? {
              initial: { opacity: 0 },
              whileInView: { opacity: 1 },
              viewport: { once: true, margin: '-40px' },
              transition: { duration: 0.6, delay: 0.3, ease: 'easeOut' },
            } : {})}
            className="mt-6 text-center text-sage-light text-sm max-w-xl mx-auto p-6 bg-forest rounded-xl border border-white/10"
          >
            <strong className="text-ivory">Önemli:</strong> Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
          </motion.p>
        </div>
      </section>
    );
  }

  // Desktop: Scroll-driven storytelling with sticky image
  return (
    <section
      id="yaklasim"
      className="section-padding surface-deep-forest relative"
      aria-labelledby="approach-heading"
    >
      <div className="container-custom">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Sticky Image Area - Left side */}
          <div
            ref={stickyImageRef}
            className="hidden lg:block lg:col-span-5 relative aspect-[3/2] sticky top-24 self-start"
            style={{ maxHeight: '70svh' }}
          >
            {/* Image layers for crossfade */}
            <div className="absolute inset-0 overflow-hidden rounded-xl">
              <div className="absolute inset-0 bg-deep-forest" aria-hidden="true" />
              {journeySteps.map((step, i) => (
                <div
                  key={step.number}
                  ref={(el) => { imageLayersRef.current[i] = el; }}
                  className="absolute inset-0 opacity-0"
                  aria-hidden="true"
                >
                  <Image
                    src={step.image}
                    alt=""
                    width={800}
                    height={step.number === '04' ? 800 : 533}
                    className="w-full h-full object-cover object-center"
                    sizes="(max-width: 1023px) 100vw, 40vw"
                    priority={i === 0}
                  />
                </div>
              ))}
              {/* Decorative frame lines */}
              <div className="absolute inset-4 border border-white/10 pointer-events-none" aria-hidden="true" />
              <div className="absolute inset-8 border border-white/5 pointer-events-none" aria-hidden="true" />
            </div>

            {/* Progress indicator */}
            <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-px h-full bg-white/10" aria-hidden="true" role="progressbar" aria-label="Süreç ilerlemesi">
              <div
                ref={progressRef}
                className="w-full h-full bg-champagne transform origin-top scale-y-0 progress-indicator"
              />
            </div>

            {/* Current step number display */}
            <div className="absolute -left-16 top-1/2 -translate-y-1/2 text-right w-12 lg:w-20" aria-hidden="true">
              <span className="font-display font-semibold text-4xl lg:text-5xl text-champagne/10 leading-none">
                01
              </span>
            </div>
          </div>

          {/* Steps Content - Right side */}
          <div className="lg:col-span-7 lg:col-start-6 approach-steps space-y-5 lg:space-y-8 pt-4 lg:pt-0">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="max-w-2xl mb-6 lg:mb-0"
            >
              <div className="flex items-center gap-4 mb-4">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Süreç
                </span>
              </div>
              <h2
                id="approach-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02]"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Fizyoterapi<br />
                Sürecim
              </h2>
            </motion.div>

            {journeySteps.map((step, index) => (
              <div
                ref={el => { stepRefs.current[index] = el; }}
                key={step.phase}
                className={cn('relative', 'group', 'approach-step')}
                data-step={index}
                data-step-index={index}
              >
                {/* Large decorative number */}
                <span
                  data-step-number
                  className="absolute -top-3 lg:-left-16 font-display font-semibold text-6xl lg:text-7xl text-champagne/10 leading-none -z-10"
                  aria-hidden="true"
                >
                  {step.number}
                </span>

                {/* Phase badge */}
                <span className="inline-block text-xs uppercase tracking-[0.18em] text-champagne font-semibold mb-2 pl-4 lg:pl-0">
                  {step.duration}
                </span>

                <h3
                  data-step-title
                  className="font-display font-semibold text-h2 lg:text-h1 text-ivory mb-4 leading-[1.1] relative z-10 transition-colors duration-300"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  {step.title}
                </h3>

                <div data-step-content className="space-y-4">
                  <p className="text-sage-light leading-relaxed text-base lg:text-lg max-w-xs lg:max-w-none mb-6">
                    {step.description}
                  </p>

                  {/* Detail list */}
                  <ul className="space-y-2.5 text-sage-light text-base leading-relaxed mb-8" role="list">
                    {step.details.map((detail, i) => (
                      <li key={detail} className="flex items-start gap-3">
                        <span
                          className={cn(
                            'flex-shrink-0 w-2 h-2 rounded-full mt-2 transition-colors duration-300',
                            index === 0 ? 'bg-champagne' : 'bg-white/20 group-hover:bg-champagne'
                          )}
                          aria-hidden="true"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Bottom accent line - animated */}
                  <div
                    className="w-14 h-px bg-champagne transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out origin-left"
                    aria-hidden="true"
                  />
                </div>

                {/* Divider line between items (except last) */}
                {index < journeySteps.length - 1 && (
                  <hr
                    className="absolute bottom-[-5px] lg:bottom-[-8px] left-0 right-0 h-px bg-white/10"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}

            {/* Important note */}
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
              className="mt-8 lg:mt-12 text-center text-sage-light text-sm max-w-xl mx-auto p-6 bg-forest rounded-xl border border-white/10"
            >
              <strong className="text-ivory">Önemli:</strong> Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}