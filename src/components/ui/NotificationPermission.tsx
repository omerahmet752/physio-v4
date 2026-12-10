'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'physio_notification_permission';
const PROMPT_DELAY_MS = 30000; // 30 seconds

export type PermissionState = 'default' | 'granted' | 'denied' | 'prompted';

interface NotificationPermissionState {
  state: PermissionState;
  hasBeenPrompted: boolean;
}

function getStoredState(): NotificationPermissionState {
  if (typeof window === 'undefined') {
    return { state: 'default', hasBeenPrompted: false };
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        state: parsed.state || 'default',
        hasBeenPrompted: parsed.hasBeenPrompted || false,
      };
    }
  } catch {
    // Ignore parse errors
  }
  return { state: 'default', hasBeenPrompted: false };
}

function saveState(state: NotificationPermissionState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function getCurrentPermission(): PermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission as PermissionState;
}

export function NotificationPermission() {
  const [permissionState, setPermissionState] = useState<PermissionState>('default');
  const [showPrompt, setShowPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Initialize on mount
  useEffect(() => {
    setMounted(true);
    const stored = getStoredState();
    const current = getCurrentPermission();

    // Sync stored state with actual browser permission
    let effectiveState: PermissionState = current;

    // If user previously denied, don't prompt again unless they clear storage
    if (stored.hasBeenPrompted && current === 'default') {
      // User dismissed prompt before, but browser permission is still 'default'
      // We treat this as 'denied' for our purposes to avoid re-prompting
      effectiveState = 'denied';
    }

    setPermissionState(effectiveState);

    // If permission is default and user hasn't been prompted, schedule the prompt
    if (effectiveState === 'default' && !stored.hasBeenPrompted) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
        saveState({ state: 'default', hasBeenPrompted: true });
        setPermissionState('prompted');
      }, PROMPT_DELAY_MS);

      return () => clearTimeout(timer);
    }
  }, []);

  // Listen for permission changes (e.g., user changes in browser settings)
  useEffect(() => {
    if (!mounted) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const current = getCurrentPermission();
        setPermissionState(current);

        // If user granted permission while prompt was showing, hide prompt
        if (current === 'granted' && showPrompt) {
          setShowPrompt(false);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [mounted, showPrompt]);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return;
    }

    setIsLoading(true);
    try {
      const permission = await Notification.requestPermission();
      setPermissionState(permission);

      if (permission === 'granted') {
        // Show a test notification to confirm it works
        try {
          new Notification('Bildirimler aktif', {
            body: 'Artık randevu hatırlatmaları ve önemli güncellemeleri alacaksınız.',
            icon: '/icons/icon-192.png',
            badge: '/icons/badge-72.png',
            tag: 'welcome-notification',
            // renotify is not in standard NotificationOptions but works in most browsers
          } as NotificationOptions & { renotify?: boolean });
        } catch {
          // Ignore notification creation errors
        }

        // Notify NotificationBell that permission was granted
        if (typeof window !== 'undefined' && (window as any).__onNotificationPermissionGranted) {
          (window as any).__onNotificationPermissionGranted();
        }
      }

      saveState({
        state: permission,
        hasBeenPrompted: true
      });

      setShowPrompt(false);
    } catch (error) {
      console.error('Failed to request notification permission:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const dismissPrompt = useCallback(() => {
    setShowPrompt(false);
    saveState({
      state: 'denied', // Treat dismissal as denial to avoid re-prompting
      hasBeenPrompted: true
    });
    setPermissionState('denied');
  }, []);

  const openSettings = useCallback(() => {
    // Guide user to browser settings
    if (typeof window !== 'undefined') {
      // For most browsers, we can't directly open notification settings
      // but we can show a helpful message
      alert('Tarayıcı ayarlarından "Bildirimler" bölümüne giderek bu site için bildirimleri etkinleştirebilirsiniz.');
    }
  }, []);

  // Don't render anything if not mounted or permission already granted/denied
  if (!mounted || permissionState === 'granted' || permissionState === 'denied') {
    return null;
  }

  // Don't show prompt if not ready
  if (!showPrompt) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="fixed bottom-4 right-4 z-[80] lg:bottom-6 lg:right-6"
        role="dialog"
        aria-label="Bildirim izni isteği"
      >
        {/* Backdrop for mobile */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[79] bg-black/30 lg:hidden"
          onClick={dismissPrompt}
          aria-hidden="true"
        />

        <div className="relative z-[80] w-full max-w-sm">
          <motion.div
            className={cn(
              'bg-deep-forest border border-white/10 rounded-2xl shadow-strong overflow-hidden',
              'backdrop-blur-sm'
            )}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-champagne/20 flex items-center justify-center flex-shrink-0">
                  <Bell className="h-5 w-5 text-champagne" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-ivory text-sm">Bildirimleri Açmak İster Misiniz?</p>
                  <p className="text-xs text-sage-light mt-0.5">
                    Randevu onayları, hatırlatmaları ve önemli güncellemeler anında gelsin.
                  </p>
                </div>
              </div>
              <button
                onClick={dismissPrompt}
                className="p-1 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5 transition-colors flex-shrink-0"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3 text-xs text-white/60">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Check className="h-4 w-4 text-green-400" aria-hidden="true" />
                </div>
                <span>Randevu onayları anında</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/60">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Check className="h-4 w-4 text-green-400" aria-hidden="true" />
                </div>
                <span>Hatırlatmalar (24s / 2s önce)</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/60">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Check className="h-4 w-4 text-green-400" aria-hidden="true" />
                </div>
                <span>Önemli duyurular ve kampanyalar</span>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-white/10 space-y-2">
              <button
                onClick={requestPermission}
                disabled={isLoading}
                className={cn(
                  'w-full py-3 px-4 rounded-xl font-semibold text-sm uppercase tracking-[0.1em] transition-all duration-300 min-h-[48px]',
                  'bg-champagne text-deep-forest hover:bg-transparent hover:border hover:border-champagne hover:text-champagne',
                  isLoading && 'opacity-50 cursor-wait'
                )}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    İzin Veriliyor...
                  </span>
                ) : (
                  'İzin Ver ve Bildirimleri Al'
                )}
              </button>

              <button
                onClick={dismissPrompt}
                className="w-full py-2 px-4 rounded-xl font-medium text-sm text-white/60 hover:text-ivory hover:bg-white/5 transition-colors min-h-[44px]"
              >
                Şimdi Değil
              </button>

              <button
                onClick={openSettings}
                className="w-full py-2 px-4 rounded-xl font-medium text-sm text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors min-h-[44px] flex items-center justify-center gap-2"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Tarayıcı Ayarlarından Aç
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Export a hook for checking notification permission status
export function useNotificationPermission() {
  const [permission, setPermission] = useState<PermissionState>('default');
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setSupported(true);
      setPermission(Notification.permission as PermissionState);
    }
  }, []);

  const request = useCallback(async () => {
    if (!supported) return 'denied';
    const perm = await Notification.requestPermission();
    setPermission(perm);
    return perm;
  }, [supported]);

  return { permission, supported, request };
}