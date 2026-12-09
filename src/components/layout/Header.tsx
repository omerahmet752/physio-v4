'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Menu, X, Phone, MapPin } from 'lucide-react';
import { NotificationBell } from '@/components/ui';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { clinic } from '@/lib/clinic';

// Client-side check for contact publishing (NEXT_PUBLIC_ prefix makes it available in client bundle)
const showContact = process.env.NEXT_PUBLIC_PUBLISH_CONTACT === '1';

const navigation = [
  { name: 'Hizmetler', href: '/hizmetler' },
  { name: 'Hastalıklar', href: '/hastaliklar' },
  { name: 'Yaklaşım', href: '/#yaklasim' },
  { name: 'Blog', href: '/blog' },
  { name: 'İletişim', href: '/iletisim' },
];

interface HeaderProps {
  /** 'light' = page has light hero background (contact, services, blog, etc.) -> deep forest text
      'dark' = page has dark hero (home) -> white text with shadow */
  variant?: 'light' | 'dark';
}

export function Header({ variant = 'dark' }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const scrollHandlerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Body scroll lock - stable cleanup using ref to store original overflow
  const originalOverflowRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isMounted) return;

    if (mobileMenuOpen) {
      // Store original overflow only on very first open (null check, not empty string)
      if (originalOverflowRef.current === null) {
        originalOverflowRef.current = document.body.style.overflow || '';
      }
      document.body.style.overflow = 'hidden';
    } else {
      // Restore original overflow on close (only if we stored a value)
      if (originalOverflowRef.current !== null) {
        document.body.style.overflow = originalOverflowRef.current;
      }
      // Do NOT clear the ref - keep it for potential re-opens
    }

    // Dispatch custom event for other components (like AssistantBubble) to react
    window.dispatchEvent(new CustomEvent('mobile-menu-change', { detail: { isOpen: mobileMenuOpen } }));
  }, [mobileMenuOpen, isMounted]);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
    // Focus restoration happens after state update via useEffect
  }, []);

  // Restore focus to the menu button only after the menu actually closes
  // (not on initial mount — otherwise page load would steal focus)
  const wasMenuOpenRef = useRef(false);
  useEffect(() => {
    if (wasMenuOpenRef.current && !mobileMenuOpen) {
      menuButtonRef.current?.focus();
    }
    wasMenuOpenRef.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  // Focus trap with Tab/Escape keys
  useEffect(() => {
    if (!mobileMenuOpen || !mobileMenuRef.current) return;
    const menuElement = mobileMenuRef.current;
    const focusable = menuElement.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    menuElement.addEventListener('keydown', handleTab);
    menuElement.addEventListener('keydown', handleEscape);
    return () => {
      menuElement.removeEventListener('keydown', handleTab);
      menuElement.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen, closeMenu]);

  // Auto-hide header on scroll down, show on scroll up
  // Disabled when mobile menu is open
  useEffect(() => {
    if (!isMounted || mobileMenuOpen) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;

          // Don't hide if near top of page (first 100px) - keep header visible for hero readability
          if (currentScrollY <= 100) {
            setIsHidden(false);
          } else if (currentScrollY > lastScrollY) {
            // Scrolling down - hide header
            setIsHidden(true);
          } else {
            // Scrolling up - show header
            setIsHidden(false);
          }

          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    scrollHandlerRef.current = handleScroll;
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (scrollHandlerRef.current) {
        window.removeEventListener('scroll', scrollHandlerRef.current);
      }
    };
  }, [isMounted, mobileMenuOpen, lastScrollY]);

  // Subtle gradient scrim for text contrast on hero - always the same, no scroll changes
  const scrimStyle = 'linear-gradient(180deg, rgba(20, 46, 39, 0.15) 0%, rgba(20, 46, 39, 0.05) 60%, transparent 100%)';

  // Text color based on variant (not scroll state)
  const brandColor = variant === 'light' ? 'text-deep-forest' : 'text-white';
  const navColor = variant === 'light' ? 'text-deep-forest hover:text-champagne' : 'text-white hover:text-champagne';
  const menuIconColor = variant === 'light' ? 'text-deep-forest' : 'text-white';

  const headerContent = (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 pt-safe-area-inset-top transition-transform duration-300 ease-out',
          // Always transparent with subtle blur, NO background color, NO heavy shadow
          // Contrast is provided by the subtle scrim div behind the content
          'bg-transparent border-b border-transparent backdrop-blur-sm',
          isHidden ? '-translate-y-full' : 'translate-y-0'
        )}
      >
        {/* Subtle contrast layer — very light deep-forest gradient for readability */}
        <div
          className="absolute inset-0 -z-10"
          style={{ background: scrimStyle }}
          aria-hidden="true"
        />
        <nav className="container-custom" aria-label="Ana navigasyon">
          <div className='flex items-center justify-between h-16 lg:h-20'>
            {/* Typographic brand — managed by variant contrast */}
            <Link
              href="/"
              className="flex-shrink-0 group"
            >
              <span
                className={cn(
                  'font-display font-semibold leading-none tracking-tight transition-colors duration-500',
                  'text-xl lg:text-2xl',
                  brandColor
                )}
              >
                <span className="block text-[0.625rem] uppercase tracking-[0.22em] font-medium mt-1 transition-colors duration-500">{clinic.therapist.name}</span>
              </span>
            </Link>

            {/* Centered navigation */}
            <div className="hidden lg:flex lg:items-center lg:gap-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'relative text-[0.8125rem] font-medium uppercase tracking-[0.12em] transition-colors duration-300 group',
                    navColor
                  )}
                >
                  <span className="relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-champagne after:transition-all after:duration-300 group-hover:after:w-full">
                    {item.name}
                  </span>
                </Link>
              ))}
            </div>

            {/* Right CTA — Champagne button with DEEP FOREST text (not white) */}
            <div className="hidden lg:flex lg:items-center lg:gap-3">
              <NotificationBell />
              <Link
                href="/randevu"
                className={cn(
                  'inline-flex items-center justify-center px-7 py-3 text-[0.75rem] font-semibold uppercase tracking-[0.14em] transition-all duration-300 border min-h-[44px]',
                  'bg-champagne text-deep-forest hover:bg-transparent hover:border-champagne hover:text-champagne'
                )}
              >
                Randevu
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              ref={menuButtonRef}
              className="lg:hidden flex items-center justify-center w-12 h-12 -mr-2 transition-colors min-w-[44px] min-h-[44px]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            >
              {mobileMenuOpen ? (
                <X className={cn('h-7 w-7 transition-colors', menuIconColor)} />
              ) : (
                <Menu className={cn('h-7 w-7 transition-colors', menuIconColor)} />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu — rendered via Portal to body for proper stacking context */}
      {isMounted && mobileMenuOpen && createPortal(
          <AnimatePresence mode="wait">
            <motion.div
              key="mobile-menu"
              ref={mobileMenuRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobil navigasyon"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="fixed inset-0 z-[9999] bg-deep-forest"
              style={{ overscrollBehavior: 'contain' }}
            >
              {/* Backdrop layer - lowest z-index, covers background only */}
              <div
                className="absolute inset-0 z-[9997] bg-black/50"
                aria-hidden="true"
                onClick={closeMenu}
              />
              {/* Menu content - above backdrop */}
              <div className="relative z-[9998] flex flex-col h-full pointer-events-auto">
                {/* Close button - top right, highest z-index */}
                <button
                  onClick={closeMenu}
                  className="absolute top-4 right-4 z-[9999] p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label="Menüyü kapat"
                >
                  <X className="h-7 w-7" aria-hidden="true" />
                </button>
                <div className="flex-1 flex flex-col justify-center px-6 pt-16">
                  <nav className="space-y-1" aria-label="Mobil menü bağlantıları">
                    {navigation.map((item, i) => (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 + i * 0.05, duration: 0.35, ease: 'easeOut' }}
                      >
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          className="block py-4 font-display text-2xl lg:text-3xl text-ivory hover:text-champagne transition-colors"
                        >
                          {item.name}
                        </Link>
                      </motion.div>
                    ))}
                  </nav>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35, delay: 0.35, ease: 'easeOut' }}
                    className="mt-8 pt-6 border-t border-white/10 space-y-3"
                  >
                    {showContact && (
                      <a
                        href={clinic.contact.phoneLink}
                        className="flex items-center gap-3 text-base text-white/80 hover:text-champagne transition-colors"
                      >
                        <Phone className="h-5 w-5" aria-hidden="true" />
                        {clinic.contact.phone}
                      </a>
                    )}
                    {showContact && (
                      <p className="flex items-start gap-3 text-base text-ivory/60">
                        <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        {clinic.location.full}
                      </p>
                    )}
                  </motion.div>
                </div>

                <div className="px-6 pb-8 pb-safe-area-inset-bottom">
                  <Link
                    href="/randevu"
                    onClick={closeMenu}
                    className="flex items-center justify-center w-full py-4 bg-champagne text-deep-forest text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-transparent hover:border hover:border-champagne hover:text-champagne transition-all"
                  >
                    Randevu Al
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </>
  );

  return headerContent;
}