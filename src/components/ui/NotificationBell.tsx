'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, Clock, Calendar, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotifications, Notification } from '@/components/ui/NotificationContext';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const bellRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, isLoading, isAuthenticated, markAsRead, markAllAsRead, dismiss } = useNotifications();

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node) &&
          panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;
    return new Date(ts).toLocaleDateString('tr-TR');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'APPOINTMENT_CONFIRMED':
      case 'appointment_confirmed':
        return <Check className="h-4 w-4 text-green-400" />;
      case 'APPOINTMENT_REMINDER_24H':
      case 'APPOINTMENT_REMINDER_2H':
      case 'appointment_reminder':
        return <Clock className="h-4 w-4 text-blue-400" />;
      case 'APPOINTMENT_CANCELLED':
      case 'appointment_cancelled':
        return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'promo':
        return <AlertCircle className="h-4 w-4 text-amber-400" />;
      default:
        return <Calendar className="h-4 w-4 text-champagne" />;
    }
  };

  return (
    <>
      {/* Bell Button */}
      <motion.button
        ref={bellRef}
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        onTouchStart={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={cn(
          'relative p-2 rounded-lg transition-colors min-w-[44px] min-h-[44px] touch-manipulation',
          'text-sage-light hover:text-ivory hover:bg-white/5',
          isOpen && 'bg-white/5'
        )}
        aria-expanded={isOpen}
        aria-label={unreadCount > 0 ? `${unreadCount} okunmamış bildirim` : 'Bildirimler'}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        disabled={isLoading}
      >
        <Bell className="h-6 w-6" aria-hidden="true" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
        {isLoading && (
          <motion.span
            className="absolute -top-1 -right-1 w-5 h-5 border-2 border-champagne border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
        )}
      </motion.button>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed top-full right-4 mt-2 w-80 lg:w-96 bg-deep-forest border border-white/10 rounded-2xl shadow-strong z-[70] overflow-hidden"
            role="dialog"
            aria-label="Bildirimler"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-champagne/20 flex items-center justify-center">
                  <Bell className="h-4 w-4 text-champagne" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-ivory text-sm">Bildirimler</p>
                  <p className="text-xs text-sage-light">{notifications.length} bildirim</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-champagne hover:text-champagne-light font-medium"
                    disabled={isLoading}
                  >
                    Tümünü okundu işaretle
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5"
                  aria-label="Kapat"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-[400px] overflow-y-auto">
              {isLoading ? (
                <div className="p-8 text-center">
                  <div className="h-8 w-8 border-2 border-champagne border-t-transparent rounded-full animate-spin mx-auto mb-3" aria-hidden="true" />
                  <p className="text-sage-light text-sm">Yükleniyor...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="h-12 w-12 text-white/10 mx-auto mb-3" aria-hidden="true" />
                  <p className="text-sage-light text-sm">Henüz bildiriminiz yok</p>
                  <p className="text-xs text-white/20 mt-1">
                    {isAuthenticated
                      ? 'Randevu onayları ve hatırlatmaları burada görünecek'
                      : 'Giriş yaparak randevu onayları ve hatırlatmaları alın'}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-white/5" role="list">
                  {notifications.map((notification) => (
                    <motion.li
                      key={notification.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        'p-4 hover:bg-white/5 transition-colors',
                        !notification.read && 'bg-white/5'
                      )}
                      onClick={() => !notification.read && markAsRead(notification.id)}
                    >
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={cn(
                              'font-medium text-sm truncate',
                              !notification.read ? 'text-ivory' : 'text-ivory/80'
                            )}>
                              {notification.title}
                            </p>
                            <span className="flex-shrink-0 text-xs text-white/30 whitespace-nowrap">
                              {formatTime(notification.timestamp)}
                            </span>
                          </div>
                          <p className={cn(
                            'text-xs mt-1 truncate',
                            !notification.read ? 'text-sage-light' : 'text-white/40'
                          )}>
                            {notification.message}
                          </p>
                          {(() => {
                            const appointmentId = notification.data?.appointmentId as string | undefined;
                            if (!appointmentId) return null;
                            return (
                              <a
                                href={`/randevu?appointment=${appointmentId}`}
                                className="inline-block mt-2 text-xs text-champagne hover:text-champagne-light font-medium"
                                onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                              >
                                Randevuyu görüntüle
                              </a>
                            );
                          })()}
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-champagne rounded-full flex-shrink-0 mt-2" aria-hidden="true" />
                        )}
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-white/10">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full py-2 text-sm font-medium text-white/60 hover:text-ivory transition-colors"
              >
                Kapat
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[69] bg-black/30 lg:hidden touch-manipulation"
            onClick={() => setIsOpen(false)}
            onTouchStart={() => setIsOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}