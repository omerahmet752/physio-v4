'use client';

import { type Variants, type Transition } from 'framer-motion';

/**
 * Merkezi Animasyon Sistemi — Physio V2
 *
 * Tutarlı easing, süreler ve viewport ayarları.
 * prefers-reduced-motion desteği ve JS başarısızlığında içerik erişilebilirliği.
 */

/**
 * Standart geçiş süreleri (ms)
 * CSS değişkenleri (globals.css) ile senkronize:
 * --transition-fast: 150ms
 * --transition-normal: 250ms
 * --transition-slow: 400ms
 * --transition-spring: 500ms
 */
export const duration = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  spring: 0.5,
} as const;

/**
 * Standart easing fonksiyonları
 * cubic-bezier(0.4, 0, 0.2, 1) = ease-out (web standartı)
 * cubic-bezier(0.34, 1.56, 0.64, 1) = spring (bounce)
 */
export const easing = {
  standard: [0.4, 0, 0.2, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
  easeOut: [0, 0, 0.2, 1] as const,
  easeIn: [0.4, 0, 1, 1] as const,
} as const;

/**
 * Viewport ayarları — whileInView için
 * - amount: 0.1 = element %10 görünür olduğunda tetikle (hızlı kaydirmada da çalışır)
 * - once: true = sadece bir kez tetikle
 * - margin: '-50px' = 50px içeride olduğunda tetikle (negatif margin)
 */
export const viewport = {
  standard: { once: true, amount: 0.1, margin: '-50px' },
  eager: { once: true, amount: 0.05, margin: '0px' },
  section: { once: true, amount: 0.15, margin: '-80px' },
} as const;

/**
 * Temel fade-in varyantları
 */
export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: duration.normal,
      ease: easing.standard,
    },
  },
};

/**
 * Temel fade-in + yukarı kaydırma varyantları
 */
export const fadeInUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slow,
      ease: easing.standard,
    },
  },
};

/**
 * Staggered children için container varyantları
 */
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

/**
 * Satır/öğe varyantları (staggered liste için)
 */
export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slow,
      ease: easing.standard,
    },
  },
};

/**
 * Ölçek animasyonu (hover/tap için)
 */
export const scaleVariants = {
  initial: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.98 },
  transition: {
    type: 'spring',
    stiffness: 400,
    damping: 17,
  },
};

/**
 * Parallax/Image hover scale
 */
export const imageScaleVariants = {
  initial: { scale: 1 },
  hover: { scale: 1.05 },
  transition: {
    duration: 0.7,
    ease: easing.easeOut,
  },
};

/**
 * SVG path drawing animasyonu (icon/illustration için)
 * pathLength: 0-1 arası SVG stroke-dasharray animasyonu için
 * Framer Motion types don't include pathLength in standard Target, so use with caution
 * @deprecated Not currently used - kept for future SVG icon animation needs
 */
// export const pathDrawVariants: Variants = {
//   hidden: { pathLength: 0, opacity: 0 },
//   visible: {
//     pathLength: 1,
//     opacity: 1,
//     transition: {
//       pathLength: { duration: 0.8, ease: easing.easeOut },
//       opacity: { duration: 0.2 },
//     },
//   },
// };

/**
 * Sayfa geçiş animasyonları (AnimatePresence için)
 */
export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 20, transition: { duration: duration.normal, ease: easing.standard } },
  animate: { opacity: 1, y: 0, transition: { duration: duration.normal, ease: easing.standard } },
  exit: { opacity: 0, y: -20, transition: { duration: duration.normal, ease: easing.standard } },
};

/**
 * Modal/Drawer animasyonları
 */
export const modalVariants: Variants = {
  initial: { opacity: 0, x: 30, transition: { duration: 0.3, ease: easing.easeOut } },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: easing.easeOut } },
  exit: { opacity: 0, x: 30, transition: { duration: 0.3, ease: easing.easeOut } },
};

export const backdropVariants: Variants = {
  initial: { opacity: 0, transition: { duration: duration.fast } },
  animate: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.fast } },
};

/**
 * Yardımcı: reduced motion için no-op transition
 * prefers-reduced-motion medya sorgusu globals.css'te tanımlıdır,
 * ancak JS tarafında da kontrol edip animasyonları kapatmak için
 * kullanılabilir (ör. whileInView yerine initial={false}).
 */
export function getReducedMotionTransition(): Transition {
  return { duration: 0.001 };
}

/**
 * Yardımcı: Standart section header animasyonu
 */
export const sectionHeaderAnimation = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: viewport.standard,
  transition: { duration: duration.slow, ease: easing.standard },
} as const;

/**
 * Yardımcı: Standart kart/öğe animasyonu (index ile gecikme)
 */
export function itemAnimation(index: number, delayBase = 0.06) {
  return {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: viewport.standard,
    transition: {
      duration: duration.slow,
      ease: easing.standard,
      delay: index * delayBase,
    },
  };
}

/**
 * Yardımcı: Alternating layout için yatay kaydırma
 */
export function alternatingAnimation(index: number, isEven: boolean) {
  return {
    initial: { opacity: 0, x: isEven ? -30 : 30 },
    whileInView: { opacity: 1, x: 0 },
    viewport: viewport.standard,
    transition: {
      duration: duration.slow,
      ease: easing.standard,
      delay: index * 0.06,
    },
  };
}

export type {
  Variants,
  Transition,
};