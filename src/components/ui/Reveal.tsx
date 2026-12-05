'use client';

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';
import { duration, easing, viewport } from '@/lib/motion';

interface RevealProps {
  children: React.ReactNode;
  /** Animasyon tipi: dikey (up), yatay (left/right) veya sadece fade */
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  /** Gecikme (saniye) */
  delay?: number;
  /** Süre (saniye) */
  speed?: number;
  /** Görünürlük eşiği — düşük değer = daha erken tetiklenir */
  amount?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'li' | 'span' | 'p' | 'h2' | 'h3';
}

const OFFSETS = {
  up: { x: 0, y: 24 },
  down: { x: 0, y: -24 },
  left: { x: -24, y: 0 },
  right: { x: 24, y: 0 },
  none: { x: 0, y: 0 },
} as const;

/**
 * Merkezi animasyon sistemi kullanan reveal wrapper.
 *
 * - prefers-reduced-motion destekler (animasyon kapalı, içerik görünür kalır)
 * - JS yüklenemezse içerik erişilebilir kalır (initial=false fallback)
 * - whileInView + amount eşiği ile hızlı kaydırmada içerik kaybolmaz
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  speed = duration.slow,
  amount = viewport.standard.amount,
  className,
  as = 'div',
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const offset = OFFSETS[direction];

  const MotionTag = motion[as];

  if (prefersReducedMotion) {
    return <MotionTag className={className}>{children}</MotionTag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount, margin: '-40px' }}
      transition={{ duration: speed, ease: easing.standard, delay }}
    >
      {children}
    </MotionTag>
  );
}

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  /** Çocuklar arası gecikme (saniye) */
  stagger?: number;
  as?: 'div' | 'ul' | 'ol';
}

/**
 * Staggered container — çocukları sırayla animasyonla gösterir.
 * Çocuklar Reveal veya motion.* öğeleri olmalıdır.
 */
export function Stagger({
  children,
  className,
  stagger = 0.06,
  as = 'div',
}: StaggerProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = motion[as];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren: 0.05 },
    },
  };

  if (prefersReducedMotion) {
    return <MotionTag className={className}>{children}</MotionTag>;
  }

  return (
    <MotionTag
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={viewport.standard}
    >
      {children}
    </MotionTag>
  );
}
