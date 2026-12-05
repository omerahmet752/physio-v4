'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

/**
 * Physio V10 — GSAP / ScrollTrigger Yapılandırması
 *
 * NOT: Aynı DOM elemanının transform/opacity değerleri ASLA iki farklı
 * animasyon motoru tarafından eşzamanlı kontrol edilmez.
 *  - GSAP + ScrollTrigger  → Karmaşık scroll-driven bölümler (Approach/Sticky, Parallax)
 *  - Framer Motion        → Bileşen girişleri, hover/tap, mikro etkileşimler
 *
 * Bu dosya yalnızca 'use client' bileşenlerinde import edilmelidir.
 */

// GSAP v3+ uses core.plugins for plugin registration check
if (typeof window !== 'undefined' && !(ScrollTrigger as any)._coreInitted) {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/**
 * prefers-reduced-motion kontrolü.
 * Erişilebilirlik için tüm scroll efektleri bunun üzerinden kapatılır.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Mobil cihazlarda ağır parallax efektlerini devre dışı bırakmak için.
 * Tablet ve üzeri (768px+) full deneyim, mobil sade/mobile-optimized deneyim.
 */
export function isDesktopOrTablet(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(min-width: 768px)').matches;
}

/**
 * ScrollTrigger varsayılanlarını Physio V10 tasarımına göre ayarlar.
 * Sabit bir header olduğu için scroll offset hesaba katılır.
 */
export function configureScrollTrigger(): void {
  if (typeof window === 'undefined') return;
  ScrollTrigger.defaults({
    start: 'top 78%',
    end: 'bottom 22%',
    toggleActions: 'play none none reverse',
  });
}

/**
 * ScrollTrigger'ları sayfa unload olduğunda temizle.
 * Next.js App Router'da route değişimlerinde bellek sızıntısını önler.
 */
export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return;
  ScrollTrigger.refresh();
}

/**
 * ScrollTrigger tabanlı "reveal from" animasyonu oluşturur.
 * Framer Motion'un whileInView yerine GSAP ScrollTrigger kullanır.
 * Mobilde (isMobile=true) veya prefers-reduced-motion'da no-op döner.
 */
export function createRevealFrom(
  element: HTMLElement | Element | null,
  fromVars: gsap.TweenVars,
  toVars: gsap.TweenVars & { scrollTrigger?: ScrollTrigger.Vars }
): gsap.Context | null {
  if (typeof window === 'undefined') return null;
  if (!element) return null;
  if (prefersReducedMotion() || !isDesktopOrTablet()) return null;

  const scrollTriggerVars = toVars.scrollTrigger;
  return gsap.context(() => {
    const stVars = scrollTriggerVars as ScrollTrigger.Vars | undefined;
    gsap.fromTo(element, fromVars, {
      ...toVars,
      scrollTrigger: stVars
        ? {
            ...stVars,
            invalidateOnRefresh: true,
          }
        : undefined,
    });
  });
}