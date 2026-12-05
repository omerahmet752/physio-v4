'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { gsap, prefersReducedMotion, isDesktopOrTablet } from '@/lib/gsap';
import { services as allServices, getServiceBySlug } from '@/data/services';

// Ana sayfada öne çıkarılacak 4 hizmet slug'i
const FEATURED_SLUGS = [
  'ilk-degerlendirme',
  'ortopedik-rehabilitasyon',
  'norolojik-rehabilitasyon',
  'spor-fizyoterapi',
];

const services = FEATURED_SLUGS.map((slug) => getServiceBySlug(slug)!).filter(Boolean);

export function Services() {
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. STAGGERED ENTRY ANIMATION for cards
      const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.12,
            scrollTrigger: {
              trigger: cards[0],
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 2. 3D TILT EFFECT on desktop only
      if (isDesktopOrTablet()) {
        cards.forEach((card) => {
          const img = card.querySelector('img');
          const content = card.querySelector('[data-service-content]');

          card.addEventListener('mousemove', (e: MouseEvent) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / centerY * 4; // max 4deg
            const rotateY = (centerX - x) / centerX * 4;

            gsap.to(card, {
              rotationX: rotateX,
              rotationY: rotateY,
              transformPerspective: 1000,
              duration: 0.3,
              ease: 'power2.out',
            });

            if (img) {
              gsap.to(img, {
                scale: 1.08,
                duration: 0.5,
                ease: 'power2.out',
              });
            }
          });

          card.addEventListener('mouseleave', () => {
            gsap.to(card, {
              rotationX: 0,
              rotationY: 0,
              duration: 0.5,
              ease: 'elastic.out(1, 0.5)',
            });
            if (img) {
              gsap.to(img, {
                scale: 1,
                duration: 0.7,
                ease: 'power2.out',
              });
            }
          });
        });
      }
    });

    return () => ctx.revert();
  }, [isMobile]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <section
      id="hizmetler"
      className="section-padding surface-white"
      aria-labelledby="services-heading"
      role="region"
    >
      <div className="container-custom">
        {/* Section header - left aligned, editorial */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-2xl mb-16 lg:mb-24"
        >
          <div className="flex items-center gap-4 mb-5">
            <hr className="divider h-px bg-champagne" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
              Çalışma Alanları
            </span>
          </div>
          <h2
            id="services-heading"
            className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02]"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            Çalışma<br />
            Alanlarım
          </h2>
        </motion.div>

        {/* Services - Editorial asymmetric layout with cinematic cards */}
        <div ref={el => { if (el) cardsRef.current[0] = el as HTMLDivElement | null; }} className="space-y-16 lg:space-y-24">
          {services.map((service, index) => (
            <motion.article
              key={service.slug}
              ref={el => { if (el) cardsRef.current[index + 1] = el as HTMLDivElement | null; }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.6, ease: 'easeOut', delay: index * 0.06 }}
              className={cn(
                'relative group',
                index % 2 === 0
                  ? 'lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center'
                  : 'lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center lg:[&>div:first-child]:lg:col-start-7 lg:[&>div:last-child]:lg:col-start-1'
              )}
            >
              {/* Image side - larger, immersive */}
              <div className="relative aspect-[4/3] lg:aspect-[11/8] lg:col-span-7 overflow-hidden">
                <div className="absolute inset-0 bg-deep-forest/5" aria-hidden="true" />
                <Link
                  href={`/hizmetler/${service.slug}`}
                  className="block h-full overflow-hidden"
                  aria-label={`${service.title} sayfasına git`}
                >
                  <Image
                    src={service.image}
                    alt=""
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    priority={index < 2}
                  />
                </Link>
                {/* Subtle image number */}
                <span className="absolute bottom-5 left-5 font-display font-semibold text-6xl lg:text-7xl text-champagne/10 leading-none" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Content side - editorial, spacious */}
              <div
                data-service-content
                className="lg:col-span-5 self-center pt-10 lg:pt-0"
              >
                <h3 className="font-display font-semibold text-h2 lg:text-h1 text-deep-forest mb-5 leading-[1.1] group-hover:text-champagne transition-colors duration-300"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {service.title}
                </h3>
                <p className="text-text-muted leading-relaxed mb-8 text-base lg:text-lg max-w-xs lg:max-w-none">
                  {service.shortDescription}
                </p>
                <Link
                  href={`/hizmetler/${service.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group"
                >
                  Detaylı bilgi
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Divider line between items (except last) */}
              {index < services.length - 1 && (
                <hr
                  className="absolute bottom-[-16px] lg:bottom-[-24px] left-0 right-0 h-px bg-border-hairline"
                  aria-hidden="true"
                />
              )}
            </motion.article>
          ))}
        </div>

        {/* All services link - centered, minimal */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          className="text-center mt-16 lg:mt-24 pt-12 border-t border-border"
        >
          <Link
            href="/hizmetler"
            className="inline-flex items-center justify-center px-8 py-4 border-2 border-forest text-forest text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-forest hover:text-white transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
          >
            Tüm Hizmetleri Görüntüle
          </Link>
        </motion.div>
      </div>
    </section>
  );
}