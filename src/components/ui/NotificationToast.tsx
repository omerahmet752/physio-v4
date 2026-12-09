'use client';

import { useState, useCallback, createContext, useContext, ReactNode, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number; // ms, 0 = no auto-dismiss
  action?: { label: string; onClick: () => void };
}

interface NotificationContextType {
  toasts: Toast[];
  notify: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const newToast = { ...toast, id };
    setToasts(prev => [...prev, newToast]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Memoize context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(() => ({
    toasts,
    notify,
    dismiss,
    dismissAll,
  }), [toasts, notify, dismiss, dismissAll]);

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <AnimatePresence>
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none lg:bottom-24 lg:right-4">
          {toasts.map(toast => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>
      </AnimatePresence>
    </NotificationContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toast.duration !== 0 && toast.duration !== undefined) {
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => onDismiss(toast.id), 200);
      }, toast.duration ?? 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
    loading: Loader2,
  };

  const colors = {
    success: 'bg-green-500/90 border-green-500/30',
    error: 'bg-red-500/90 border-red-500/30',
    warning: 'bg-amber-500/90 border-amber-500/30',
    info: 'bg-blue-500/90 border-blue-500/30',
    loading: 'bg-champagne/90 border-champagne/30',
  };

  const Icon = icons[toast.type];
  const colorClass = colors[toast.type];

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(toast.id), 200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl max-w-xs min-w-[280px]',
        'text-white backdrop-blur-sm',
        colorClass
      )}
      role="alert"
      aria-live="polite"
    >
      <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{toast.title}</p>
        {toast.message && <p className="text-xs text-white/90 mt-0.5">{toast.message}</p>}
        {toast.action && (
          <button
            onClick={() => { toast.action?.onClick(); handleDismiss(); }}
            className="mt-2 text-xs font-medium underline hover:no-underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        onClick={handleDismiss}
        className="flex-shrink-0 p-1 text-white/70 hover:text-white transition-colors"
        aria-label="Kapat"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}

// Convenience hooks
export function useToast() {
  const { notify } = useNotification();

  return {
    success: (title: string, message?: string, duration?: number) =>
      notify({ type: 'success', title, message, duration }),
    error: (title: string, message?: string, duration?: number) =>
      notify({ type: 'error', title, message, duration }),
    warning: (title: string, message?: string, duration?: number) =>
      notify({ type: 'warning', title, message, duration }),
    info: (title: string, message?: string, duration?: number) =>
      notify({ type: 'info', title, message, duration }),
    loading: (title: string, message?: string) =>
      notify({ type: 'loading', title, message, duration: 0 }),
  };
}