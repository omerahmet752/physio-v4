'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { gsap, ScrollTrigger, prefersReducedMotion, isDesktopOrTablet } from '@/lib/gsap';

const journeySteps = [
  {
    number: '01',
    phase: 'Değerlendirme',
    duration: 'İlk adım',
    title: 'Kapsamlı Değerlendirme',
    description:
      'Öykü alma (anamnez), fiziksel muayene, hareket analizi, fonksiyonel testler ve hedef belirleme. Bu aşama süresince sorunun kaynağını tespit ederiz.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80',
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
    image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=800&q=80',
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
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80',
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
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80',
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
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || isMobile) return;

    const ctx = gsap.context(() => {
      // 1. STICKY IMAGE AREA - stays fixed while steps scroll
      if (stickyImageRef.current) {
        ScrollTrigger.create({
          trigger: stickyImageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          pin: true,
          pinSpacing: false,
        });
      }

      // 2. PROGRESS INDICATOR - animates as user scrolls through steps
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.approach-steps',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
          },
        });
      }

      // 3. STEP SYNCHRONIZATION - each step activates as it enters viewport
      stepRefs.current.forEach((stepEl, index) => {
        if (!stepEl) return;

        const stepNumber = stepEl.querySelector('[data-step-number]');
        const stepTitle = stepEl.querySelector('[data-step-title]');
        const stepContent = stepEl.querySelector('[data-step-content]');

        // Activate step when it reaches center
        ScrollTrigger.create({
          trigger: stepEl,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => {
            gsap.to(stepNumber, { color: '#C5A77D', duration: 0.4 });
            gsap.to(stepTitle, { color: '#C5A77D', duration: 0.4 });
          },
          onLeave: () => {
            gsap.to(stepNumber, { color: '#C5A77DA6', duration: 0.4 });
            gsap.to(stepTitle, { color: '#142E27', duration: 0.4 });
          },
          onEnterBack: () => {
            gsap.to(stepNumber, { color: '#C5A77D', duration: 0.4 });
            gsap.to(stepTitle, { color: '#C5A77D', duration: 0.4 });
          },
          onLeaveBack: () => {
            gsap.to(stepNumber, { color: '#C5A77DA6', duration: 0.4 });
            gsap.to(stepTitle, { color: '#142E27', duration: 0.4 });
          },
        });

        // Content reveal animation
        if (stepContent) {
          gsap.fromTo(
            stepContent,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: stepEl,
                start: 'top 75%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });

      // 4. IMAGE CROSSFADE - transitions between step images
      const images = [
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80',
        'https://images.unsplash.com/photo-1584515933487-779824d29309?w=800&q=80',
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80',
        'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80',
      ];

      // Create image layers for crossfade
      if (stickyImageRef.current) {
        const imageContainer = stickyImageRef.current;
        const imageLayers = images.map((src, i) => {
          const layer = document.createElement('div');
          layer.className = 'absolute inset-0 opacity-0 transition-opacity duration-700';
          layer.style.backgroundImage = `url(${src})`;
          layer.style.backgroundSize = 'cover';
          layer.style.backgroundPosition = 'center';
          layer.dataset.index = String(i);
          imageContainer.appendChild(layer);
          return layer;
        });

        // Show first image by default
        gsap.set(imageLayers[0], { opacity: 1 });

        // Crossfade on step change
        stepRefs.current.forEach((stepEl, index) => {
          if (!stepEl) return;
          ScrollTrigger.create({
            trigger: stepEl,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => {
              imageLayers.forEach((layer, i) => {
                gsap.to(layer, {
                  opacity: i === index ? 1 : 0,
                  duration: 0.7,
                  ease: 'power2.inOut',
                });
              });
            },
            onEnterBack: () => {
              imageLayers.forEach((layer, i) => {
                gsap.to(layer, {
                  opacity: i === index ? 1 : 0,
                  duration: 0.7,
                  ease: 'power2.inOut',
                });
              });
            },
          });
        });
      }
    });

    return () => ctx.revert();
  }, [isMobile]);

  // Mobile: simple vertical layout with fade-in
  if (isMobile) {
    return (
      <section
        id="yaklasim"
        className="section-padding surface-ivory"
        aria-labelledby="approach-heading"
      >
        <div className="container-custom">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-2xl mb-12"
          >
            <div className="flex items-center gap-4 mb-5">
              <hr className="divider h-px bg-champagne" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Süreç
              </span>
            </div>
            <h2
              id="approach-heading"
              className="font-display font-semibold text-display-sm text-deep-forest leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              Fizyoterapi<br />
              Sürecim
            </h2>
          </motion.div>

          {/* Mobile Steps - simple vertical stack */}
          <div className="space-y-12">
            {journeySteps.map((step, index) => (
              <motion.article
                key={step.phase}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: index * 0.08 }}
                className="relative"
              >
                {/* Image - each step has its own image on mobile */}
                <div className="relative aspect-[4/3] mb-6 overflow-hidden rounded-xl">
                  <Image
                    src={step.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="100vw"
                  />
                </div>

                {/* Content */}
                <div className="space-y-4">
                  <span className="inline-block text-xs uppercase tracking-[0.18em] text-champagne font-semibold mb-2">
                    {step.duration}
                  </span>

                  <h3 className="font-display font-semibold text-h2 text-deep-forest leading-[1.1]"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {step.title}
                  </h3>
                  <p className="text-text-muted leading-relaxed">
                    {step.description}
                  </p>

                  <ul className="space-y-2.5 text-text-muted leading-relaxed" role="list">
                    {step.details.map((detail, i) => (
                      <li key={detail} className="flex items-start gap-3">
                        <span
                          className={cn(
                            'flex-shrink-0 w-2 h-2 rounded-full mt-2 transition-colors duration-300',
                            index === 0 ? 'bg-champagne' : 'bg-border-strong'
                          )}
                          aria-hidden="true"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {index < journeySteps.length - 1 && (
                  <hr className="my-8 h-px bg-border-hairline" aria-hidden="true" />
                )}
              </motion.article>
            ))}
          </div>

          {/* Important note */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
            className="mt-12 text-center text-text-muted text-sm max-w-xl mx-auto p-6 bg-white rounded-xl border border-border"
          >
            <strong className="text-text">Önemli:</strong> Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
          </motion.p>
        </div>
      </section>
    );
  }

  // Desktop: Scroll-driven storytelling with sticky image
  return (
    <section
      id="yaklasim"
      className="section-padding surface-ivory relative"
      aria-labelledby="approach-heading"
    >
      <div className="container-custom">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Sticky Image Area - Left side */}
          <div
            ref={stickyImageRef}
            className="hidden lg:block lg:col-span-5 relative aspect-[3/4] sticky top-24"
            style={{ maxHeight: '60vh' }}
          >
            {/* Image layers for crossfade */}
            <div className="absolute inset-0 overflow-hidden rounded-xl">
              <div className="absolute inset-0 bg-deep-forest" aria-hidden="true" />
              <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
              <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
            </div>

            {/* Progress indicator */}
            <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-px h-full bg-border">
              <div
                ref={progressRef}
                className="w-full h-0 bg-champagne transform origin-top"
                aria-hidden="true"
              />
            </div>

            {/* Current step number display */}
            <div className="absolute -left-16 top-1/2 -translate-y-1/2 text-right w-12 lg:w-20">
              <span
                className="font-display font-semibold text-4xl lg:text-5xl text-champagne/10 leading-none"
                aria-hidden="true"
              >
                01
              </span>
            </div>
          </div>

          {/* Steps Content - Right side */}
          <div className="lg:col-span-7 lg:col-start-6 approach-steps space-y-16 lg:space-y-24 pt-8 lg:pt-0">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="max-w-2xl mb-8 lg:mb-0"
            >
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Süreç
                </span>
              </div>
              <h2
                id="approach-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02]"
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
                className={cn('relative', 'group')}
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
                  className="font-display font-semibold text-h2 lg:text-h1 text-deep-forest mb-4 leading-[1.1] relative z-10 transition-colors duration-300"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  {step.title}
                </h3>

                <div data-step-content className="space-y-4">
                  <p className="text-text-muted leading-relaxed text-base lg:text-lg max-w-xs lg:max-w-none mb-6">
                    {step.description}
                  </p>

                  {/* Detail list */}
                  <ul className="space-y-2.5 text-text-muted text-base leading-relaxed mb-8" role="list">
                    {step.details.map((detail, i) => (
                      <li key={detail} className="flex items-start gap-3">
                        <span
                          className={cn(
                            'flex-shrink-0 w-2 h-2 rounded-full mt-2 transition-colors duration-300',
                            index === 0 ? 'bg-champagne' : 'bg-border-strong group-hover:bg-champagne'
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
                    className="absolute bottom-[-16px] lg:bottom-[-24px] left-0 right-0 h-px bg-border-hairline"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}

            {/* Important note */}
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
              className="mt-16 lg:mt-24 text-center text-text-muted text-sm max-w-xl mx-auto p-6 bg-white rounded-xl border border-border"
            >
              <strong className="text-text">Önemli:</strong> Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}