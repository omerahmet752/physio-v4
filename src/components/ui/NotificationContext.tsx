'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode, useRef } from 'react';

/* Shared notification context for both NotificationBell and AssistantBubble */

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: Record<string, unknown>;
}

const STORAGE_KEY = 'physio_visitor_notifications';
const MAX_NOTIFICATIONS = 20;

function getStoredNotifications(): Notification[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveNotifications(notifications: Notification[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch {}
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isAuthenticated: boolean;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismiss: (id: string) => void;
  fetchNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const isMountedRef = useRef(false);

  // Initialize mounted state
  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  // Fetch notifications from API (for authenticated users) or localStorage (for visitors)
  const fetchNotifications = useCallback(async () => {
    if (!isMountedRef.current) return;

    try {
      // Check if user is authenticated by trying to fetch from API
      const response = await fetch('/api/notifications?limit=20', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (isMountedRef.current) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
          setIsAuthenticated(true);
        }
      } else {
        // Fallback to localStorage for visitors
        const stored = getStoredNotifications();
        if (isMountedRef.current) {
          setNotifications(stored);
          setUnreadCount(stored.filter(n => !n.read).length);
          setIsAuthenticated(false);
        }
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      // Fallback to localStorage
      const stored = getStoredNotifications();
      if (isMountedRef.current) {
        setNotifications(stored);
        setUnreadCount(stored.filter(n => !n.read).length);
        setIsAuthenticated(false);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Listen for storage changes (for visitor notifications across tabs)
  useEffect(() => {
    if (!isMountedRef.current) return;

    const handleStorage = () => {
      if (!isAuthenticated && isMountedRef.current) {
        const stored = getStoredNotifications();
        setNotifications(stored);
        setUnreadCount(stored.filter(n => !n.read).length);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [isAuthenticated]);

  // Set up SSE for real-time notifications (authenticated users only)
  useEffect(() => {
    if (!isAuthenticated || !isMountedRef.current) return;

    const eventSource = new EventSource('/api/notifications/stream');
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'notification') {
          // Prepend new notification
          setNotifications(prev => [data.notification, ...prev].slice(0, MAX_NOTIFICATIONS));
          setUnreadCount(prev => prev + 1);
        }
      } catch (error) {
        console.error('Failed to parse SSE message:', error);
      }
    };

    eventSource.onerror = () => {
      // Connection will automatically retry
      console.log('SSE connection error, will retry...');
    };

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [isAuthenticated]);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: Date.now(),
      read: false,
    };
    setNotifications(prev => {
      const updated = [newNotification, ...prev].slice(0, MAX_NOTIFICATIONS);
      if (!isAuthenticated) {
        saveNotifications(updated);
      }
      return updated;
    });
    setUnreadCount(prev => prev + 1);
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      if (!isAuthenticated) {
        saveNotifications(updated);
      }
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));

    if (isAuthenticated) {
      try {
        await fetch('/api/notifications/read', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ notificationIds: [id] }),
        });
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }
  }, [isAuthenticated]);

  const markAllAsRead = useCallback(async () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      if (!isAuthenticated) {
        saveNotifications(updated);
      }
      return updated;
    });
    setUnreadCount(0);

    if (isAuthenticated) {
      try {
        await fetch('/api/notifications/read', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ markAllAsRead: true }),
        });
      } catch (error) {
        console.error('Failed to mark all notifications as read:', error);
      }
    }
  }, [isAuthenticated]);

  const dismiss = useCallback((id: string) => {
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== id);
      if (!isAuthenticated) {
        saveNotifications(updated);
      }
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, [isAuthenticated]);

  // Expose addNotification globally for other components (visitor fallback)
  useEffect(() => {
    (window as any).__addVisitorNotification = addNotification;
    return () => { delete (window as any).__addVisitorNotification; };
  }, [addNotification]);

  const value = {
    notifications,
    unreadCount,
    isLoading,
    isAuthenticated,
    addNotification,
    markAsRead,
    markAllAsRead,
    dismiss,
    fetchNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}