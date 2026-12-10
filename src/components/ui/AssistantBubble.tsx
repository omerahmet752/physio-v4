'use client';

import { useState, useEffect, useRef, useCallback, useMemo, createContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  ChevronRight,
  Phone,
  Zap,
  MapPin,
  RotateCcw,
  Minimize2,
  UserCheck,
  AlertCircle,
  Loader2,
  CheckCircle,
  Calendar,
  MessageCircle,
  Clock,
  Bell,
  User,
} from 'lucide-react';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { appointmentTypes, activeServices } from '@/data/services';
import { cn } from '@/lib/utils';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { useToast, useNotification } from '@/components/ui/NotificationToast';
import { useNotifications } from '@/components/ui/NotificationContext';

/* Extend Window interface for gtag */
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

/* Analytics event tracking */
function trackEvent(eventName: string, properties?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, properties);
  }
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({ event: eventName, ...properties });
  }
}

/* Context to communicate with Header (mobile menu state) */
interface MobileMenuContextType {
  isMenuOpen: boolean;
}
const MobileMenuContext = createContext<MobileMenuContextType>({ isMenuOpen: false });

/* Types */
type AssistantState = 'closed' | 'open' | 'chatting' | 'minimized';
type MessageRole = 'assistant' | 'user';

interface ChatMessage {
  role: MessageRole;
  content: string;
  isStreaming?: boolean;
  quickReplies?: QuickReply[];
  appointmentSlots?: AppointmentSlot[];
  confirmationData?: ConfirmationData;
  showHumanHandoff?: boolean;
  /** Site verisinden (model beklemeden) gösterilen klinik bilgi kartı */
  showClinicInfo?: boolean;
  /** Basit randevu oluşturma akışı */
  showBookingForm?: boolean;
  step?: 'greeting' | 'type' | 'date' | 'time' | 'details' | 'confirm';
  id?: string;
}

interface QuickReply {
  label: string;
  action: string;
  icon?: string;
}

interface AppointmentSlot {
  id: string;
  date: string;
  time: string;
  appointmentType: string;
  formattedDate: string;
}

interface ConfirmationData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  appointmentType: string;
  appointmentTypeLabel: string;
  date: string;
  formattedDate: string;
  time: string;
}

interface BookingFormData {
  appointmentType: string;
  date: string;
  time: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

/* Initial greeting and quick replies */
const INITIAL_MESSAGE = 'Sorularınız mı var? Size yardımcı olabilirim.';

const QUICK_REPLIES: QuickReply[] = [
  { label: 'Randevu Al', action: 'appointment', icon: 'calendar' },
  { label: 'WhatsApp', action: 'whatsapp', icon: 'message' },
  { label: 'Ara', action: 'call', icon: 'phone' },
  { label: 'Hizmetler', action: 'services', icon: 'zap' },
  { label: 'İnsan Desteği', action: 'human', icon: 'user' },
];

export function AssistantBubble() {
  const [state, setState] = useState<AssistantState>('closed');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [showNewChatConfirm, setShowNewChatConfirm] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeGreetingShown, setTimeGreetingShown] = useState(false);
  const [notificationPermissionAsked, setNotificationPermissionAsked] = useState(false);
  const [bookingFormData, setBookingFormData] = useState<BookingFormData>({
    appointmentType: '',
    date: '',
    time: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const bubbleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pulse, setPulse] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const [lastUserMessage, setLastUserMessage] = useState<string>('');

  const { notify } = useNotification();
  const { success } = useToast();
  const { unreadCount, addNotification } = useNotifications();

  // Listen for mobile menu state changes
  useEffect(() => {
    const handleMenuChange = (e: CustomEvent) => {
      setMobileMenuOpen(e.detail.isOpen);
    };
    window.addEventListener('mobile-menu-change', handleMenuChange as EventListener);
    return () => window.removeEventListener('mobile-menu-change', handleMenuChange as EventListener);
  }, []);

  // Conversation history for API context (excludes streaming messages, booking forms, UI-only messages)
  // Limit to last 8 exchanges (16 messages) to stay within token limits
  const conversationHistory = useMemo(() => messages
    .filter(m => !m.isStreaming && !m.showBookingForm && !m.showClinicInfo && !m.appointmentSlots && !m.confirmationData && !m.showHumanHandoff)
    .map(m => ({ role: m.role, content: m.content }))
    .slice(-16), [messages]);

  // Time-based greeting: after 30s on site, say hello
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasGreeted && state === 'closed') {
        notify({
          type: 'info',
          title: 'Merhaba! Size nasıl yardımcı olabilirim?',
          message: 'Emine Sevde Çelenk Fizyoterapi asistanınızla konuşmak için aşağıdaki butona tıklayabilirsiniz.',
          duration: 6000,
        });
        setTimeGreetingShown(true);
      }
    }, 30000);
    return () => clearTimeout(timer);
  }, [hasGreeted, state, notify]);

  const addAssistantMessages = useCallback((texts: string[], quickReplies?: QuickReply[], extra?: Partial<ChatMessage>) => {
    texts.forEach((text, index) => {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: text,
          quickReplies: index === texts.length - 1 ? quickReplies : undefined,
          id: `assistant-${Date.now()}-${index}`,
          ...extra,
        }]);
      }, index * 400 + 200);
    });
  }, [setMessages]);

  const closePanel = useCallback(() => {
    setState('closed');
    setIsMinimized(false);
    trackEvent('assistant_bubble_close', {});
  }, []);

  const minimizePanel = useCallback(() => {
    setIsMinimized(true);
    setState('minimized');
    trackEvent('assistant_bubble_minimize', {});
  }, []);

  const expandPanel = useCallback(() => {
    setIsMinimized(false);
    setState('chatting');
    trackEvent('assistant_bubble_expand', {});
  }, []);

  const openPanel = useCallback(() => {
    setState('open');
    setIsMinimized(false);
    trackEvent('assistant_bubble_open', { method: 'click' });

    // Request notification permission on first open
    if (!notificationPermissionAsked && 'Notification' in window) {
      setNotificationPermissionAsked(true);
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          trackEvent('assistant_notification_permission', { permission });
        });
      }
    }

    if (!hasGreeted) {
      setTimeout(() => {
        addAssistantMessages([
          'Merhaba! Ben Emine Sevde Çelenk Fizyoterapi\'nin yapay zekâ destekli asistanınızım.',
          INITIAL_MESSAGE,
        ], QUICK_REPLIES);
        setHasGreeted(true);
        setState('chatting');
      }, 400);
    } else {
      setState('chatting');
    }
  }, [hasGreeted, addAssistantMessages, notificationPermissionAsked]);

  const startNewChat = useCallback(() => {
    setMessages([]);
    setHasGreeted(false);
    setShowNewChatConfirm(false);
    setTimeout(() => {
      addAssistantMessages([
        'Yeni sohbet başlatıldı. Size nasıl yardımcı olabilirim?',
      ], QUICK_REPLIES);
      setHasGreeted(true);
      setState('chatting');
    }, 300);
    trackEvent('assistant_new_chat', {});
  }, [addAssistantMessages]);

  // Pulse animation trigger
  useEffect(() => {
    if (state === 'closed') {
      const timeout = setTimeout(() => {
        setPulse(true);
        setTimeout(() => setPulse(false), 1000);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [state]);

  // Scroll to bottom when messages change - use container for smoother scrolling
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Announce new messages to screen readers
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && !lastMessage.isStreaming) {
        // Announcement handled by aria-live region
      }
    }
  }, [messages]);

  // Handle outside click to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node) &&
          bubbleRef.current && !bubbleRef.current.contains(event.target as Node)) {
        if (state === 'open') {
          closePanel();
        }
      }
    }
    if (state !== 'closed' && state !== 'minimized') {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [state, closePanel]);

  // Focus management when panel opens/closes
  useEffect(() => {
    if ((state === 'open' || state === 'chatting') && !isMinimized) {
      // Focus the input when panel opens
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 300);

      // Trap focus within panel
      const handleTabKey = (e: KeyboardEvent) => {
        if (e.key !== 'Tab') return;

        const focusableElements = panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      };

      document.addEventListener('keydown', handleTabKey);
      return () => document.removeEventListener('keydown', handleTabKey);
    }
  }, [state, isMinimized]);

  // Mobile keyboard handling - improved with visualViewport + CSS fallback
  useEffect(() => {
    const handleResize = () => {
      if (window.visualViewport) {
        const viewportHeight = window.visualViewport.height;
        const windowHeight = window.innerHeight;
        const isKeyboardOpen = windowHeight - viewportHeight > 150;
        setKeyboardOpen(isKeyboardOpen);
      }
    };

    // Also listen for focus events on input
    const handleFocus = () => setKeyboardOpen(true);
    const handleBlur = () => {
      // Delay to allow for keyboard animation
      setTimeout(() => setKeyboardOpen(false), 300);
    };

    const inputEl = chatInputRef.current;
    window.visualViewport?.addEventListener('resize', handleResize);
    inputEl?.addEventListener('focus', handleFocus);
    inputEl?.addEventListener('blur', handleBlur);

    return () => {
      window.visualViewport?.removeEventListener('resize', handleResize);
      inputEl?.removeEventListener('focus', handleFocus);
      inputEl?.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Simple booking flow — no API, direct form submission to /api/appointments
  const handleQuickReplyBooking = useCallback(() => {
    trackEvent('assistant_booking_started', {});
    setBookingFormData({
      appointmentType: '',
      date: '',
      time: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
    });
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: 'Hangi hizmet için randevu almak istiyorsunuz?',
      quickReplies: activeServices.map(s => ({
        label: s.title,
        action: `book-${s.slug}`,
        icon: 'zap',
      })),
      showBookingForm: true,
      step: 'type',
    }]);
  }, []);

  const handleBookType = useCallback((slug: string) => {
    const svc = activeServices.find(s => s.slug === slug);
    if (!svc) return;
    trackEvent('assistant_booking_type_selected', { service: svc.title });
    setBookingFormData(prev => ({ ...prev, appointmentType: slug }));
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `${svc.title} seçtiniz. Hangi tarihte randevu almak istiyorsunuz?`,
      quickReplies: [],
      showBookingForm: true,
      step: 'date',
    }, {
      role: 'user',
      content: svc.title,
    }]);
  }, []);

  const handleBookingFormSubmit = useCallback(async (data: BookingFormData) => {
    trackEvent('assistant_booking_submitted', data as unknown as Record<string, unknown>);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: 'Randevu talebiniz alındı. Onay için size dönüş yapacağız.',
      quickReplies: QUICK_REPLIES,
      showBookingForm: true,
      step: 'confirm',
    }]);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          appointmentType: data.appointmentType,
          date: data.date,
          time: data.time,
          notes: 'Asistan üzerinden oluşturuldu',
          kvkk: true,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        success('Randevu Talebi Alındı', 'Onay için size en kısa sürede dönüş yapacağız.');

        // Add notification for appointment request
        const typeLabel = appointmentTypes.find(t => t.value === data.appointmentType)?.label || data.appointmentType;
        const formattedDate = new Date(data.date).toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        addNotification({
          type: 'appointment_confirmed',
          title: 'Randevu Talebiniz Alındı',
          message: `${typeLabel} randevunuz ${formattedDate} tarihinde ${data.time} saatine alındı. Onay için size dönüş yapacağız.`,
          data: { appointmentId: result.appointmentId },
        });

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Harika! Randevu taleviniz başarıyla alındı. Onay size WhatsApp ve/veya e-posta ile gönderilecek.',
          quickReplies: QUICK_REPLIES,
          showBookingForm: true,
          step: 'confirm',
        }]);
      } else {
        const error = await response.json();
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: error.error || 'Randevu oluşturulurken bir hata oluştu.',
          quickReplies: QUICK_REPLIES,
          showBookingForm: true,
          step: 'confirm',
        }]);
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sunucu hatası oluştu. Lütfen telefonla randevu alabilirsiniz.',
        quickReplies: QUICK_REPLIES,
        showBookingForm: true,
        step: 'confirm',
      }]);
    }
  }, [success, addNotification]);

  // API call with SSE for non-local intents - with abort support and better error handling
  const sendMessageToAPI = useCallback(async (userText: string) => {
    // Abort any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setIsStreaming(true);
    setStreamingMessageId(null);
    trackEvent('assistant_user_message', { length: userText.length });

    const messageId = Date.now().toString();
    setStreamingMessageId(messageId);

    const firstTokenTimeoutId = setTimeout(() => {
      console.error('Assistant API first token timeout');
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      setMessages(prev => prev.filter(m => m.id !== messageId));
      addAssistantMessages([
        'Üzgünüm, yanıt alınırken zaman aşımı oluştu (20 sn). Lütfen tekrar deneyin veya aşağıdan bir yöntemle iletişime geçin.',
        `• Randevu: /randevu sayfası`,
        `• Telefon: ${clinic.contact.phone}`,
        `• WhatsApp: ${clinic.contact.whatsappLink}`,
      ], QUICK_REPLIES, { showHumanHandoff: true });
      trackEvent('assistant_api_timeout', { phase: 'first_token' });
      setIsStreaming(false);
      setStreamingMessageId(null);
    }, 20000);

    const overallTimeoutId = setTimeout(() => {
      console.error('Assistant API overall timeout');
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    }, 125000);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...conversationHistory,
            { role: 'user', content: userText },
          ],
        }),
        signal: abortControllerRef.current.signal,
      });

      clearTimeout(firstTokenTimeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '',
        isStreaming: true,
        id: messageId,
      }]);

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              setMessages(prev => prev.map(m =>
                m.id === messageId ? { ...m, content: fullContent } : m
              ));
            }
            if (parsed.done) {
              if (parsed.appointmentSlots) {
                setMessages(prev => prev.map(m =>
                  m.id === messageId
                    ? { ...m, isStreaming: false, appointmentSlots: parsed.appointmentSlots }
                    : m
                ));
              } else if (parsed.confirmationData) {
                setMessages(prev => prev.map(m =>
                  m.id === messageId
                    ? { ...m, isStreaming: false, confirmationData: parsed.confirmationData }
                    : m
                ));
              } else if (parsed.showHumanHandoff) {
                setMessages(prev => prev.map(m =>
                  m.id === messageId ? { ...m, isStreaming: false, showHumanHandoff: true } : m
                ));
              } else {
                setMessages(prev => prev.map(m =>
                  m.id === messageId ? { ...m, isStreaming: false } : m
                ));
              }
            }
          } catch {}
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        // Request was cancelled - don't show error
        setMessages(prev => prev.filter(m => m.id !== messageId));
        setIsStreaming(false);
        setStreamingMessageId(null);
        return;
      }

      console.error('Assistant API error:', error);
      setMessages(prev => prev.filter(m => m.id !== messageId));

      // Determine error type for better user feedback
      let errorMessage = 'Üzgünüm, şu an yapay zekâ servisi kullanılamıyor.';
      let errorActions: string[] = [];
      const errorMsg = error instanceof Error ? error.message : String(error);

      if (error instanceof TypeError && errorMsg.includes('fetch')) {
        errorMessage = 'Bağlantı hatası oluştu. İnternet bağlantınızı kontrol edin.';
        errorActions = ['Tekrar dene', 'WhatsApp', 'Telefon'];
      } else if (errorMsg.includes('429') || errorMsg.includes('rate limit')) {
        errorMessage = 'Çok fazla istek gönderildi. Lütfen biraz bekleyin.';
        errorActions = ['Birkaç saniye bekle', 'WhatsApp', 'Telefon'];
      } else if (errorMsg.includes('503')) {
        errorMessage = 'Yapay zekâ servisi şu an bakımda. Lütfen daha sonra tekrar deneyin.';
        errorActions = ['Daha sonra dene', 'WhatsApp', 'Telefon'];
      } else {
        errorActions = ['Tekrar dene', 'WhatsApp', 'Telefon', 'İnsan Desteği'];
      }

      const quickReplies = errorActions.map(action => ({
        label: action,
        action: action === 'Tekrar dene' ? 'retry-last-message' : action.toLowerCase().replace(' ', '-'),
        icon: action === 'Tekrar dene' ? 'rotate-ccw' : action === 'WhatsApp' ? 'message' : action === 'Telefon' ? 'phone' : 'user',
      }));

      addAssistantMessages([errorMessage], quickReplies, { showHumanHandoff: true });
      trackEvent('assistant_api_error', { error: String(error) });
      setIsStreaming(false);
      setStreamingMessageId(null);
    } finally {
      clearTimeout(firstTokenTimeoutId);
      clearTimeout(overallTimeoutId);
      if (!isStreaming) {
        setStreamingMessageId(null);
      }
    }
  }, [conversationHistory, addAssistantMessages, isStreaming]);

  // Retry last user message
  const retryLastMessage = useCallback(() => {
    if (lastUserMessage) {
      sendMessageToAPI(lastUserMessage);
    }
  }, [lastUserMessage, sendMessageToAPI]);

  const handleHumanHandoff = useCallback(() => {
    trackEvent('assistant_human_handoff_requested', {});
    sendMessageToAPI('İnsan desteği talep ediyorum. Sekreterinizle iletişime geçmek istiyorum.');

    // Add notification for human handoff request
    addNotification({
      type: 'human_handoff',
      title: 'İnsan Desteği Talep Edildi',
      message: 'Sekreterimiz en kısa sürede sizinle WhatsApp veya telefon üzerinden iletişime geçecektir.',
      data: {},
    });
  }, [sendMessageToAPI, addNotification]);

  const handleExternalLink = useCallback((type: 'whatsapp' | 'phone' | 'maps') => {
    trackEvent('assistant_external_link_click', { type });
    if (type === 'whatsapp') {
      window.open(clinic.contact.whatsappLink, '_blank', 'noopener,noreferrer');
      trackEvent('assistant_whatsapp_opened', {});
    } else if (type === 'phone') {
      window.location.href = clinic.contact.phoneLink;
      trackEvent('assistant_phone_call_initiated', {});
    } else if (type === 'maps') {
      window.open(clinic.location.mapsUrl, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const handleInputSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputRef.current?.value.trim() || isStreaming) return;

    const userText = chatInputRef.current.value.trim();
    const lower = userText.toLowerCase();

    setLastUserMessage(userText);

    // Local intent detection: if user types hizmet/adres/saat keywords, respond from site data
    const localKeywords = ['hizmet', 'adres', 'saat', 'çalışma saat', 'calisma saat', 'konum', 'nerede', 'neredeyiz', 'klinik'];
    const isLocalIntent = localKeywords.some(kw => lower.includes(kw));

    chatInputRef.current.value = '';
    setMessages(prev => [...prev, { role: 'user', content: userText, id: `user-${Date.now()}` }]);

    if (isLocalIntent) {
      addAssistantMessages([
        'Hizmetlerimiz, adresimiz ve çalışma saatlerimiz:',
      ], QUICK_REPLIES, { showClinicInfo: true });
    } else {
      sendMessageToAPI(userText);
    }
  }, [chatInputRef, isStreaming, addAssistantMessages, sendMessageToAPI]);

  const handleQuickReply = useCallback((action: string) => {
    trackEvent('assistant_quick_reply', { action });
    const reply = QUICK_REPLIES.find(r => r.action === action);

    // Handle book-* actions from service selection
    if (action.startsWith('book-')) {
      const slug = action.replace('book-', '');
      handleBookType(slug);
      return;
    }

    if (reply) {
      setMessages(prev => [...prev, { role: 'user', content: reply.label, id: `user-${Date.now()}` }]);

      switch (action) {
        case 'services':
          addAssistantMessages([
            'Hizmetlerimiz, adresimiz ve çalışma saatlerimiz:',
          ], QUICK_REPLIES, { showClinicInfo: true });
          break;
        case 'appointment':
          handleQuickReplyBooking();
          break;
        case 'whatsapp':
          handleExternalLink('whatsapp');
          addAssistantMessages([
            'WhatsApp açılıyor... Sekreterimizle doğrudan yazışabilirsiniz.',
          ], QUICK_REPLIES);
          break;
        case 'call':
          handleExternalLink('phone');
          addAssistantMessages([
            'Arama başlatılıyor...',
          ], QUICK_REPLIES);
          break;
        case 'human':
          handleHumanHandoff();
          break;
        case 'retry-last-message':
          retryLastMessage();
          break;
        default:
          sendMessageToAPI(reply.label);
      }
    }
  }, [addAssistantMessages, handleQuickReplyBooking, handleBookType, sendMessageToAPI, handleExternalLink, handleHumanHandoff, retryLastMessage]);

  const handleSlotSelect = useCallback((slot: AppointmentSlot) => {
    trackEvent('assistant_slot_selected', { slot });
    const typeLabel = appointmentTypes.find(t => t.value === slot.appointmentType)?.label || slot.appointmentType;
    addAssistantMessages([
      `Harika! ${slot.formattedDate} tarihinde ${slot.time} saatinde ${typeLabel} randevusu müsait.`,
      'Randevuyu onaylamak için adınız, soyadınız, e-posta ve telefon numaranızı paylaşır mısınız?',
    ]);
  }, [addAssistantMessages]);

  const handleConfirmAppointment = useCallback((data: ConfirmationData) => {
    trackEvent('assistant_appointment_confirmed', { data });
    sendMessageToAPI(`ONAY: ${JSON.stringify(data)}`);

    // Add notification for appointment confirmation request
    addNotification({
      type: 'appointment_confirmed',
      title: 'Randevu Onayı Bekleniyor',
      message: `${data.appointmentTypeLabel} randevunuz ${data.formattedDate} tarihinde ${data.time} saatine onay için gönderildi.`,
      data: { appointmentId: data.appointmentType },
    });
  }, [sendMessageToAPI, addNotification]);

  // Render message content
  const renderMessageContent = (message: ChatMessage) => {
    const isStreamingMessage = message.isStreaming && message.id === streamingMessageId;
    if (message.appointmentSlots?.length) {
      return (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>
          <div className="space-y-2" role="list" aria-label="Müsait randevu saatleri">
            {message.appointmentSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => handleSlotSelect(slot)}
                className="w-full text-left p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-champagne/50 transition-all min-h-[48px] flex items-center gap-3"
                role="listitem"
              >
                <Calendar className="h-5 w-5 text-champagne flex-shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ivory text-sm truncate">{slot.formattedDate}</p>
                  <p className="text-xs text-sage-light">{slot.time} • {appointmentTypes.find(t => t.value === slot.appointmentType)?.label || slot.appointmentType}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-champagne flex-shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (message.confirmationData) {
      const d = message.confirmationData;
      return (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>
          <div className="bg-white/5 border-2 border-champagne/30 rounded-xl p-4" role="region" aria-label="Randevu özeti">
            <h4 className="font-semibold text-ivory mb-3 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-champagne" aria-hidden="true" />
              Randevu Özeti
            </h4>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-sage-light">İsim</dt><dd className="font-medium text-ivory">{d.firstName} {d.lastName}</dd></div>
              <div className="flex justify-between"><dt className="text-sage-light">E-posta</dt><dd className="font-medium text-ivory truncate max-w-[140px]">{d.email}</dd></div>
              <div className="flex justify-between"><dt className="text-sage-light">Telefon</dt><dd className="font-medium text-ivory">{d.phone}</dd></div>
              <div className="flex justify-between"><dt className="text-sage-light">Hizmet</dt><dd className="font-medium text-ivory">{d.appointmentTypeLabel}</dd></div>
              <div className="flex justify-between"><dt className="text-sage-light">Tarih</dt><dd className="font-medium text-ivory">{d.formattedDate}</dd></div>
              <div className="flex justify-between"><dt className="text-sage-light">Saat</dt><dd className="font-medium text-ivory">{d.time}</dd></div>
            </dl>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleConfirmAppointment(d)}
                className="flex-1 py-3 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px]"
              >
                Onayla ve Oluştur
              </button>
              <button
                onClick={() => addAssistantMessages(['Randevu iptal edildi. Başka bir tarih denemek ister misiniz?'], QUICK_REPLIES)}
                className="flex-1 py-3 border-2 border-white/20 text-ivory font-semibold rounded-xl hover:bg-white/10 transition-colors min-h-[48px]"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (message.showHumanHandoff) {
      return (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>
          <div className="space-y-2" role="region" aria-label="İnsan desteği seçenekleri">
            <button
              onClick={() => handleExternalLink('whatsapp')}
              className="w-full flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/30 rounded-xl hover:bg-green-500/20 transition-colors min-h-[48px]"
            >
              <WhatsAppIcon brandColor className="h-5 w-5" aria-hidden="true" />
              <span className="font-medium text-green-300">WhatsApp'tan Sekreterle Yazış</span>
            </button>
            <button
              onClick={() => handleExternalLink('phone')}
              className="w-full flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition-colors min-h-[48px]"
            >
              <Phone className="h-5 w-5 text-blue-400" aria-hidden="true" />
              <span className="font-medium text-blue-300">{clinic.contact.phone} - Hemen Ara</span>
            </button>
            <button
              onClick={() => handleExternalLink('maps')}
              className="w-full flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors min-h-[48px]"
            >
              <MapPin className="h-5 w-5 text-champagne" aria-hidden="true" />
              <span className="font-medium text-ivory">Klinik Konumu - Haritada Aç</span>
            </button>
          </div>
        </div>
      );
    }

    if (message.showClinicInfo) {
      return (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>

          <div className="space-y-2" role="region" aria-label="Hizmetlerimiz">
            <h4 className="font-semibold text-ivory flex items-center gap-2 text-sm">
              <Zap className="h-4 w-4 text-champagne" aria-hidden="true" />
              Hizmetlerimiz
            </h4>
            <div className="space-y-1.5">
              {activeServices.map((svc) => (
                <div key={svc.slug} className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-champagne/30 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-champagne/20 flex items-center justify-center flex-shrink-0">
                      {svc.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ivory text-sm">{svc.title}</p>
                      <p className="text-xs text-sage-light">{svc.shortDescription}</p>
                      <p className="text-xs text-champagne/80 mt-1">{svc.duration}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-champagne flex-shrink-0" aria-hidden="true" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
                <h5 className="font-medium text-ivory flex items-center gap-2 text-sm mb-2">
                  <MapPin className="h-4 w-4 text-champagne" aria-hidden="true" />
                  Adres
                </h5>
                <p className="text-sm text-ivory/90 mb-2">{clinic.location.full}</p>
                {isContactPublishable(clinic.location.verified) && (
                  <button
                    onClick={() => handleExternalLink('maps')}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-champagne bg-champagne/20 rounded-full hover:bg-champagne/30 transition-colors min-h-[36px]"
                  >
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    Haritada Aç
                  </button>
                )}
              </div>

              <div className="p-3 bg-white/5 border border-white/10 rounded-xl">
                <h5 className="font-medium text-ivory flex items-center gap-2 text-sm mb-2">
                  <Clock className="h-4 w-4 text-champagne" aria-hidden="true" />
                  Çalışma Saatleri
                </h5>
                <dl className="space-y-1 text-sm">
                  {clinic.hours.list.map((h, idx) => (
                    <div key={idx} className="flex justify-between">
                      <dt className="text-sage-light">{h.days}</dt>
                      <dd className="font-medium text-ivory">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
              <button
                onClick={() => handleExternalLink('phone')}
                className="w-full flex items-center justify-center gap-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition-colors min-h-[48px]"
              >
                <Phone className="h-5 w-5 text-blue-400" aria-hidden="true" />
                <span className="font-medium text-blue-300">{clinic.contact.phone}</span>
              </button>
              <button
                onClick={() => handleExternalLink('whatsapp')}
                className="w-full flex items-center justify-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl hover:bg-green-500/20 transition-colors min-h-[48px]"
              >
                <WhatsAppIcon brandColor className="h-5 w-5" aria-hidden="true" />
                <span className="font-medium text-green-300">WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Simple booking form
    if (message.showBookingForm && message.step) {
      return renderBookingForm(message.step);
    }

    return <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>;
  };

  const renderBookingForm = (step: ChatMessage['step']) => {
    switch (step) {
      case 'type':
        return (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">Hangi hizmet için randevu almak istiyorsunuz?</p>
            <div className="space-y-2">
              {activeServices.map((svc) => (
                <button
                  key={svc.slug}
                  onClick={() => handleBookType(svc.slug)}
                  className="w-full text-left p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-champagne/30 transition-all min-h-[48px] flex items-center justify-between"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ivory text-sm">{svc.title}</p>
                    <p className="text-xs text-sage-light">{svc.duration}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-champagne" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        );
      case 'date':
        return (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">Hangi tarihte randevu almak istiyorsunuz?</p>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-light" aria-hidden="true" />
              <input
                type="date"
                ref={inputRef}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <button
              onClick={() => {
                const date = inputRef.current?.value;
                if (!date) return;
                setBookingFormData(prev => ({ ...prev, date }));
                setMessages(prev => [...prev, {
                  role: 'assistant',
                  content: `${new Date(date).toLocaleDateString('tr-TR')} tarihi seçildi. Hangi saatte randevu almak istiyorsunuz?`,
                  quickReplies: [],
                  showBookingForm: true,
                  step: 'time',
                }, {
                  role: 'user',
                  content: date,
                }]);
              }}
              className="w-full py-3 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px]"
            >
              Devam Et
            </button>
          </div>
        );
      case 'time':
        return (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">Hangi saatte randevu almak istiyorsunuz?</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                '09:00', '09:30', '10:00', '10:30',
                '11:00', '11:30', '13:00', '13:30',
                '14:00', '14:30', '15:00', '15:30',
                '16:00', '16:30', '17:00', '17:30',
              ].map((time) => (
                <button
                  key={time}
                  onClick={() => {
                    setBookingFormData(prev => ({ ...prev, time }));
                    setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `${time} saati seçildi. Lütfen adınız, soyadınız, e-posta ve telefon numaranızı girin:`,
                      quickReplies: [],
                      showBookingForm: true,
                      step: 'details',
                    }, {
                      role: 'user',
                      content: time,
                    }]);
                  }}
                  className="py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-ivory hover:bg-white/10 transition-colors min-h-[44px]"
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        );
      case 'details':
        return (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">Lütfen aşağıdaki bilgileri doldurun:</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-light" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Ad"
                  aria-label="Adınız"
                  autoComplete="given-name"
                  className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                  value={bookingFormData.firstName}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, firstName: e.target.value })}
                />
              </div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-light" aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Soyad"
                  aria-label="Soyadınız"
                  autoComplete="family-name"
                  className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                  value={bookingFormData.lastName}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, lastName: e.target.value })}
                />
              </div>
            </div>
            <div className="relative">
              <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-light" aria-hidden="true" />
              <input
                type="email"
                placeholder="E-posta"
                aria-label="E-posta adresiniz"
                autoComplete="email"
                className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                value={bookingFormData.email}
                onChange={(e) => setBookingFormData({ ...bookingFormData, email: e.target.value })}
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sage-light" aria-hidden="true" />
              <input
                type="tel"
                placeholder="Telefon"
                aria-label="Telefon numaranız"
                autoComplete="tel"
                className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                value={bookingFormData.phone}
                onChange={(e) => setBookingFormData({ ...bookingFormData, phone: e.target.value })}
              />
            </div>
            <button
              onClick={() => handleBookingFormSubmit(bookingFormData)}
              className="w-full py-3 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!bookingFormData.firstName || !bookingFormData.lastName || !bookingFormData.email || !bookingFormData.phone}
            >
              Randevu Talebi Gönder
            </button>
          </div>
        );
      case 'confirm':
        return (
          <div className="space-y-3 text-center">
            <CheckCircle className="w-10 h-10 text-green-400 mx-auto" aria-hidden="true" />
            <h4 className="font-semibold text-ivory mb-2">Randevu Talebiniz Alındı</h4>
            <p className="text-xs text-sage-light mb-4">Onay size WhatsApp ve/veya e-posta ile gönderilecek.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Floating Bubble Button */}
      {!mobileMenuOpen && (
        <>
          <motion.button
            ref={bubbleRef}
            data-assistant-bubble="true"
            className={cn(
              'fixed bottom-[calc(20px+env(safe-area-inset-bottom))] left-4 z-[70] w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-soft',
              'bg-champagne text-deep-forest flex items-center justify-center',
              'hover:scale-105 hover:shadow-[0_0_0_4px_rgba(197,167,125,0.2)] transition-all duration-300 ease-out',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-white',
              'min-w-[44px] min-h-[44px] sm:min-w-[48px] sm:min-h-[48px]',
              pulse && 'animate-pulse'
            )}
            onClick={state === 'minimized' ? expandPanel : openPanel}
            aria-expanded={state !== 'closed'}
            aria-controls="assistant-panel"
            aria-label={state === 'closed' ? 'Asistanı aç - Sorularınız mı var? Size en uygun randevuyu birlikte oluşturalım' : 'Asistanı kapat'}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            <MessageSquare className="h-7 w-7" aria-hidden="true" />
            {/* Notification badge on assistant button */}
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            )}
            <AnimatePresence>
              {pulse && (
                <motion.div
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-2xl border border-champagne pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>
          </motion.button>
        </>
      )}

      {/* Minimized bubble */}
      <AnimatePresence>
        {state === 'minimized' && (
          <motion.button
            onClick={expandPanel}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-[calc(20px+env(safe-area-inset-bottom))] left-4 z-[69] w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-soft bg-deep-forest border-2 border-champagne flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[48px] sm:min-h-[48px]"
            aria-label="Asistanı genişlet"
            whileHover={{ scale: 1.05 }}
          >
            <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7 text-champagne" aria-hidden="true" />
            {unreadCount > 0 ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </motion.span>
            ) : messages.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-champagne text-deep-forest text-[10px] font-bold rounded-full flex items-center justify-center"
              >
                {messages.filter(m => m.role === 'user').length}
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {(state === 'open' || state === 'chatting') && !isMinimized && (
          <motion.div
            ref={panelRef}
            id="assistant-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Fizyoterapi Asistanı"
            aria-describedby="assistant-description"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-20 left-4 z-[69] w-full max-w-xs lg:max-w-sm rounded-2xl shadow-strong border border-white/10 overflow-hidden flex flex-col surface-deep-forest"
            style={{
              maxHeight: keyboardOpen ? 'calc(100vh - env(keyboard-inset-height) - 100px)' : '70vh',
              minHeight: '400px',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 sticky top-0 z-10 flex-shrink-0 surface-deep-forest">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-champagne/20 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-5 w-5 text-champagne" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-ivory text-sm truncate">Fizyoterapi Asistanı</p>
                  <p className="text-xs text-sage-light truncate">Yapay zekâ destekli • Genellikle dakikalar içinde yanıtlıyoruz</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={minimizePanel}
                  className="p-2 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label="Küçült"
                >
                  <Minimize2 className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  onClick={() => setShowNewChatConfirm(true)}
                  className="p-2 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label="Yeni sohbet"
                >
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  onClick={closePanel}
                  className="p-2 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5 transition-colors min-w-[44px] min-h-[44px]"
                  aria-label="Asistanı kapat"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-3 space-y-3"
              style={{ minHeight: '200px' }}
              role="log"
              aria-live="polite"
              aria-atomic="false"
              aria-label="Sohbet mesajları"
            >
              <div id="assistant-description" className="sr-only">
                Yapay zekâ destekli fizyoterapi asistanı. Mesajlarınızı yazın veya hızlı yanıt butonlarını kullanın.
              </div>
              <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <motion.div
                    key={`${message.role}-${index}-${message.id || message.content.slice(0, 20)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={cn(
                      'flex gap-3',
                      message.role === 'assistant' ? 'items-start' : 'items-start justify-end'
                    )}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne/20 flex items-center justify-center">
                        <Zap className="h-4 w-4 text-champagne" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      className={cn(
                        'max-w-[85%] px-4 py-3 rounded-2xl',
                        message.role === 'assistant'
                          ? 'bg-white/10 text-ivory border border-white/20 rounded-bl-md'
                          : 'bg-champagne text-deep-forest rounded-br-md'
                      )}
                    >
                      {renderMessageContent(message)}
                      {message.quickReplies && !inputFocused && (
                        <div
                          className="flex flex-wrap gap-2 mt-3"
                          role="list"
                          aria-label="Hızlı yanıt seçenekleri"
                        >
                          {message.quickReplies.map((qr) => (
                            <button
                              key={qr.action}
                              onClick={() => {
                                if (qr.action.startsWith('book-')) {
                                  handleBookType(qr.action.replace('book-', ''));
                                } else {
                                  handleQuickReply(qr.action);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-champagne bg-champagne/20 rounded-full hover:bg-champagne/30 transition-colors min-h-[44px] min-w-[44px]"
                              role="listitem"
                              aria-label={qr.label}
                            >
                              {qr.icon === 'calendar' && <Calendar className="h-4 w-4" aria-hidden="true" />}
                              {qr.icon === 'message' && <MessageCircle className="h-4 w-4" aria-hidden="true" />}
                              {qr.icon === 'phone' && <Phone className="h-4 w-4" aria-hidden="true" />}
                              {qr.icon === 'zap' && <Zap className="h-4 w-4" aria-hidden="true" />}
                              {qr.icon === 'user' && <UserCheck className="h-4 w-4" aria-hidden="true" />}
                              {qr.icon === 'rotate-ccw' && <RotateCcw className="h-4 w-4" aria-hidden="true" />}
                              {qr.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center" aria-hidden="true">
                        <UserCheck className="h-4 w-4 text-champagne" aria-hidden="true" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Streaming typing indicator with stop button */}
            {isStreaming && streamingMessageId && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3 items-start"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne/20 flex items-center justify-center">
                  <Zap className="h-4 w-4 text-champagne" aria-hidden="true" />
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md border border-white/10 flex items-center gap-3">
                  <div className="flex gap-1 items-center" aria-hidden="true">
                    <motion.span
                      className="w-2 h-2 bg-champagne/50 rounded-full"
                      animate={{ y: [-4, 4, -4] }}
                      transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <motion.span
                      className="w-2 h-2 bg-champagne/50 rounded-full"
                      animate={{ y: [-4, 4, -4] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.1, ease: 'easeInOut' }}
                    />
                    <motion.span
                      className="w-2 h-2 bg-champagne/50 rounded-full"
                      animate={{ y: [-4, 4, -4] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2, ease: 'easeInOut' }}
                    />
                  </div>
                  <span className="text-xs text-sage-light hidden sm:inline">Yanıt yazılıyor...</span>
                  <button
                    onClick={() => {
                      if (abortControllerRef.current) {
                        abortControllerRef.current.abort();
                      }
                      setIsStreaming(false);
                      setStreamingMessageId(null);
                      trackEvent('assistant_streaming_cancelled', {});
                    }}
                    className="ml-auto px-3 py-1 text-xs text-sage-light hover:text-champagne hover:bg-white/10 rounded-full transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                    aria-label="Yanıt oluşturmayı durdur"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Text input for free-form chat */}
            <form onSubmit={handleInputSubmit} className="flex-shrink-0 p-3 border-t border-white/10 bg-white/5">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    ref={chatInputRef}
                    type="text"
                    placeholder="Mesaj yazın..."
                    className="w-full pl-4 pr-10 py-3 bg-white/10 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne focus:bg-white/15 transition-all min-h-[48px] text-sm"
                    disabled={isStreaming}
                    aria-label="Asistana mesaj yazın"
                    aria-describedby="input-hint"
                    autoComplete="on"
                    autoCorrect="on"
                    autoCapitalize="sentences"
                    spellCheck={true}
                    inputMode="text"
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-sage-light hover:text-champagne hover:bg-white/10 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    disabled={isStreaming || !chatInputRef.current?.value?.trim()}
                    aria-label={isStreaming ? 'Yanıt bekleniyor, lütfen bekleyin' : 'Mesaj gönder'}
                  >
                    {isStreaming ? (
                      <Loader2 className="h-5 w-5 animate-spin text-champagne" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              <p id="input-hint" className="text-[11px] text-white/30 mt-1.5 text-center">
                Yapay zekâ destekli asistan. Tıbbi tavsiye değildir. Enter ile gönderin.
              </p>
            </form>

            <div ref={messagesEndRef} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for mobile */}
      <AnimatePresence>
        {(state === 'open' || state === 'chatting') && !isMinimized && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[68] bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={closePanel}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* New Chat Confirmation Modal */}
      <AnimatePresence>
        {showNewChatConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNewChatConfirm(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Yeni sohbet onayı"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-deep-forest border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-strong"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-champagne/20 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-champagne" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-ivory">Yeni Sohbet Başlat</h3>
              </div>
              <p className="text-sage-light text-sm mb-6">
                Mevcut sohbet geçmişiniz silinecek ve yeni bir konuşma başlayacak. Devam etmek istediğinizden emin misiniz?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={startNewChat}
                  className="flex-1 py-3 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px]"
                >
                  Evet, Yeni Sohbet
                </button>
                <button
                  onClick={() => setShowNewChatConfirm(false)}
                  className="flex-1 py-3 border-2 border-white/20 text-ivory font-semibold rounded-xl hover:bg-white/10 transition-colors min-h-[48px]"
                >
                  İptal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
