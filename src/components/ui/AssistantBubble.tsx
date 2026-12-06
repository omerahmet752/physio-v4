'use client';

import { useState, useEffect, useRef, useCallback, useMemo, useContext, createContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  ChevronRight,
  Phone,
  Send,
  Zap,
  MapPin,
  RotateCcw,
  Minimize2,
  Maximize2,
  UserCheck,
  AlertCircle,
  Loader2,
  CheckCircle,
  Calendar,
  MessageCircle,
  Clock,
} from 'lucide-react';
import { clinic } from '@/lib/clinic';
import { appointmentTypes } from '@/data/services';
import { cn } from '@/lib/utils';

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

// Analytics event tracking
function trackEvent(eventName: string, properties?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, properties);
  }
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({ event: eventName, ...properties });
  }
}

// Context to communicate with Header (mobile menu state)
interface MobileMenuContextType {
  isMenuOpen: boolean;
}
const MobileMenuContext = createContext<MobileMenuContextType>({ isMenuOpen: false });

// Types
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

// Initial greeting and quick replies
const INITIAL_MESSAGE = 'Sorularınız mı var? Size yardımcı olabilirim.';

const QUICK_REPLIES: QuickReply[] = [
  { label: 'Randevu Al', action: 'appointment', icon: 'calendar' },
  { label: 'WhatsApp', action: 'whatsapp', icon: 'message' },
  { label: 'Ara', action: 'call', icon: 'phone' },
  { label: 'Hizmetler', action: 'services', icon: 'zap' },
  { label: 'İnsan Desteği', action: 'human', icon: 'user' },
];

// WhatsApp brand SVG icon component
function WhatsAppIcon({ className = 'h-5 w-5', ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.247-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.67-.297-.472-.324-.525-.398-.628-.073-.101-.174-.202-.272-.378-.098-.174-.098-.274-.073-.348.025-.074.149-.272.373-.756.298-.497.421-.52.67-.547.248-.027.497-.054.745-.054.248 0 .497.027.745.054.174.027.401.076.87.477.418.35 1.22 1.583 1.394 1.787.174.201.401.521.67.816.297.272.57.64.57 1.135 0 .434-.149.84-.52 1.166-.372.324-.89.547-1.595.547-.712 0-1.36-.124-1.872-.349-.571-.227-1.134-.562-1.463-.856-.329-.297-.57-.497-.792-.67-.222-.174-.547-.324-.89-.497-.372-.174-.718-.297-1.22-.297-.418 0-.89.149-1.265.348-.373.222-.745.445-1.117.445-.273 0-.571-.074-.816-.223-.248-.149-.472-.297-.67-.373-.198-.074-.421-.073-.745-.073-.324 0-.598.074-.871.222-.272.148-.547.422-.745.718-.198.297-.297.547-.372.77-.074.222-.074.372-.05.472.024.074.198.223.472.57.273.324.497.67.67.917.174.272.324.52.398.697.073.198.05.398-.024.52l-.817 1.413c-.099.174-.272.372-.446.546-.297.297-.767.766-1.516 1.393-.665.562-1.361 1.083-1.977 1.413-.547.298-1.14.497-1.761.625-.433.085-.89.124-1.342.124-.52 0-.966-.073-1.36-.248-.297-.149-.598-.373-.87-.646-.272-.248-.446-.521-.52-.793-.074-.247-.074-.497-.025-.67.05-.174.223-.348.497-.52.273-.198.619-.398 1.065-.625.421-.227.817-.472 1.265-.745.397-.272.89-.497 1.516-.77.546-.248 1.14-.373 1.843-.398.618-.025 1.237.05 1.733.248.572.222 1.093.547 1.49.945.398.373.719.866.817 1.46.099.598.074 1.223-.074 1.843-.149.547-.497 1.042-1.017 1.413-.52.373-1.19.624-2.006.916-.745.248-1.516.348-2.26.348-.398 0-.793-.05-.173-.174z" />
    </svg>
  );
}

export function AssistantBubble() {
  const [state, setState] = useState<AssistantState>('closed');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [showNewChatConfirm, setShowNewChatConfirm] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bubbleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pulse, setPulse] = useState(false);

  // Listen for mobile menu state changes
  useEffect(() => {
    const handleMenuChange = (e: CustomEvent) => {
      setMobileMenuOpen(e.detail.isOpen);
    };
    window.addEventListener('mobile-menu-change', handleMenuChange as EventListener);
    return () => window.removeEventListener('mobile-menu-change', handleMenuChange as EventListener);
  }, []);

  // Conversation history for API context (excludes streaming messages)
  const conversationHistory = useMemo(() => messages
    .filter(m => !m.isStreaming)
    .map(m => ({ role: m.role, content: m.content }))
    .slice(-10), [messages]);

  // Callback functions (defined before useEffects to avoid temporal dead zone)
  // addAssistantMessages must come first as it's used by other callbacks
  const addAssistantMessages = useCallback((texts: string[], quickReplies?: QuickReply[], extra?: Partial<ChatMessage>) => {
    texts.forEach((text, index) => {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: text,
          quickReplies: index === texts.length - 1 ? quickReplies : undefined,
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
    setTimeout(() => inputRef.current?.focus(), 100);
    trackEvent('assistant_bubble_expand', {});
  }, []);

  const openPanel = useCallback(() => {
    setState('open');
    setIsMinimized(false);
    trackEvent('assistant_bubble_open', { method: 'click' });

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
  }, [hasGreeted, addAssistantMessages]);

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

  // Pulse animation trigger (subtle, no annoying pulse)
  useEffect(() => {
    if (state === 'closed') {
      const timeout = setTimeout(() => {
        setPulse(true);
        setTimeout(() => setPulse(false), 1000);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [state]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when panel opens
  useEffect(() => {
    if ((state === 'open' || state === 'chatting') && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [state, isMinimized]);

  // Handle outside click to close (only when not minimized)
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

  // Mobile keyboard handling
  useEffect(() => {
    const handleResize = () => {
      const isKeyboardOpen = window.visualViewport
        ? window.innerHeight - window.visualViewport.height > 150
        : false;
      setKeyboardOpen(isKeyboardOpen);
    };
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => window.visualViewport?.removeEventListener('resize', handleResize);
  }, []);

  // Streaming API call with SSE
  const sendMessageToAPI = useCallback(async (userText: string) => {
    setIsStreaming(true);
    trackEvent('assistant_user_message', { length: userText.length });

    const messageId = Date.now().toString();

    // Client-side timeout: 20s for first token, then stream continues
    const firstTokenTimeoutId = setTimeout(() => {
      console.error('Assistant API first token timeout');
      setMessages(prev => prev.filter(m => m.id !== messageId));
      addAssistantMessages([
        'Üzgünüm, yanıt alınırken zaman aşımı oluştu (20 sn). Lütfen tekrar deneyin veya aşağıdan bir yöntemle iletişime geçin.',
        `• Randevu: /randevu sayfası`,
        `• Telefon: ${clinic.contact.phone}`,
        `• WhatsApp: ${clinic.contact.whatsappLink}`,
      ], QUICK_REPLIES, { showHumanHandoff: true });
      trackEvent('assistant_api_timeout', { phase: 'first_token' });
      setIsStreaming(false);
    }, 20000);

    // Overall timeout as safety net (125s)
    const overallTimeoutId = setTimeout(() => {
      console.error('Assistant API overall timeout');
      setIsStreaming(false);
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
      });

      if (!response.ok) throw new Error('API error');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';

      // Add initial streaming message placeholder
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
              // Check for tool results in the final message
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
                  m.id === messageId
                    ? { ...m, isStreaming: false, showHumanHandoff: true }
                    : m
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
      console.error('Assistant API error:', error);
      setMessages(prev => prev.filter(m => m.id !== messageId));
      addAssistantMessages([
        'Üzgünüm, şu an yapay zekâ servisi kullanılamıyor. Size manuel olarak yardımcı olabilirim:',
        `• Randevu için: /randevu sayfası veya ${clinic.contact.phone}`,
        `• WhatsApp: ${clinic.contact.whatsappLink}`,
        'Ya da "İnsan Desteği" ile sekreterimizle iletişime geçin.',
      ], QUICK_REPLIES, { showHumanHandoff: true });
      trackEvent('assistant_api_error', { error: String(error) });
    } finally {
      clearTimeout(firstTokenTimeoutId);
      clearTimeout(overallTimeoutId);
      setIsStreaming(false);
    }
  }, [conversationHistory, addAssistantMessages]);

  const handleInputSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    const userText = inputValue.trim();
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    sendMessageToAPI(userText);
  }, [inputValue, isStreaming, sendMessageToAPI]);

  const handleQuickReply = useCallback((action: string) => {
    trackEvent('assistant_quick_reply', { action });
    const reply = QUICK_REPLIES.find(r => r.action === action);
    if (reply) {
      setMessages(prev => [...prev, { role: 'user', content: reply.label }]);
      sendMessageToAPI(reply.label);
    }
  }, [sendMessageToAPI]);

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
    // Send confirmation to API
    sendMessageToAPI(`ONAY: ${JSON.stringify(data)}`);
  }, [sendMessageToAPI]);

  const handleHumanHandoff = useCallback(() => {
    trackEvent('assistant_human_handoff_requested', {});
    sendMessageToAPI('İnsan desteği talep ediyorum. Sekreterinizle iletişime geçmek istiyorum.');
  }, [sendMessageToAPI]);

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

  // Render message content with special UI for slots, confirmation, human handoff
  const renderMessageContent = (message: ChatMessage) => {
    // Appointment slots selection UI - Dark theme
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

    // Appointment confirmation card - Dark theme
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
            <p className="text-xs text-sage-light text-center mt-3">
              Randevunuz onaylandığında e-posta ve/veya WhatsApp ile onay mesajı alacaksınız.
            </p>
          </div>
        </div>
      );
    }

    // Human handoff UI - Dark theme
    if (message.showHumanHandoff) {
      return (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>
          <div className="space-y-2" role="region" aria-label="İnsan desteği seçenekleri">
            <button
              onClick={() => handleExternalLink('whatsapp')}
              className="w-full flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/30 rounded-xl hover:bg-green-500/20 transition-colors min-h-[48px]"
            >
              <WhatsAppIcon className="h-5 w-5 text-green-400" aria-hidden="true" />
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

    // Default message content
    return <p className="text-sm leading-relaxed whitespace-pre-line text-ivory/90">{message.content}</p>;
  };

  return (
    <>
      {/* Floating Bubble Button — bottom-left corner, safe-area aware */}
      {/* Hidden when mobile menu is open */}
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
            {/* Subtle pulse ring animation */}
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
            {/* Removed red notification badge - using pulse animation instead */}
          </motion.button>

          {/* Minimized bubble — bottom-left corner, safe-area aware */}
          <AnimatePresence>
            {state === 'minimized' && (
              <motion.button
                onClick={expandPanel}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="fixed bottom-[calc(20px+env(safe-area-inset-bottom))] left-4 z-[69] w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shadow-soft bg-white border-2 border-champagne flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[48px] sm:min-h-[48px]"
                aria-label="Asistanı genişlet"
                whileHover={{ scale: 1.05 }}
              >
                <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7 text-champagne" aria-hidden="true" />
                {messages.length > 0 && (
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
        </>
      )}

      {/* Chat Panel - Fully opaque with deep forest theme */}
      <AnimatePresence>
        {(state === 'open' || state === 'chatting') && !isMinimized && (
          <motion.div
            ref={panelRef}
            id="assistant-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Fizyoterapi Asistanı"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-20 left-4 z-[69] w-full max-w-xs lg:max-w-sm bg-deep-forest/95 backdrop-blur-sm rounded-2xl shadow-strong border border-white/10 overflow-hidden flex flex-col"
            style={{ maxHeight: keyboardOpen ? '85vh' : '70vh', minHeight: '400px' }}
          >
            {/* Header - Deep forest theme */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-[#142E27] sticky top-0 z-10 flex-shrink-0">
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
            <div className="flex-1 overflow-y-auto p-3 space-y-3" style={{ minHeight: '200px' }}>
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
                          ? 'bg-white/5 text-ivory border border-white/10 rounded-bl-md'
                          : 'bg-champagne text-deep-forest rounded-br-md'
                      )}
                    >
                      {renderMessageContent(message)}
                      {message.quickReplies && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {message.quickReplies.map((qr) => (
                            <button
                              key={qr.action}
                              onClick={() => handleQuickReply(qr.action)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-champagne bg-champagne/20 rounded-full hover:bg-champagne/30 transition-colors min-h-[36px]"
                            >
                              {qr.icon === 'calendar' && <Calendar className="h-3 w-3" aria-hidden="true" />}
                              {qr.icon === 'message' && <MessageCircle className="h-3 w-3" aria-hidden="true" />}
                              {qr.icon === 'phone' && <Phone className="h-3 w-3" aria-hidden="true" />}
                              {qr.icon === 'zap' && <Zap className="h-3 w-3" aria-hidden="true" />}
                              {qr.icon === 'user' && <UserCheck className="h-3 w-3" aria-hidden="true" />}
                              {qr.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center" aria-hidden="true">
                        <UserCheck className="h-4 w-4 text-champagne" aria-hidden="true" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Streaming typing indicator */}
              {isStreaming && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne/20 flex items-center justify-center">
                    <Zap className="h-4 w-4 text-champagne" aria-hidden="true" />
                  </div>
                  <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-bl-md border border-white/10">
                    <div className="flex gap-1 items-center">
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
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleInputSubmit}
              className="p-3 border-t border-white/10 bg-deep-forest/95 backdrop-blur-sm sticky bottom-0 z-10 flex-shrink-0"
              style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
            >
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Mesaj yazın... (örn: randevu, WhatsApp, hizmetler, konum)"
                  className="flex-1 px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-ivory placeholder:text-sage-light focus:outline-none focus:ring-2 focus:ring-champagne focus:border-champagne min-h-[44px]"
                  aria-label="Mesajınızı yazın"
                  autoComplete="off"
                  disabled={isStreaming}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isStreaming}
                  className="p-2.5 bg-champagne text-deep-forest rounded-xl hover:bg-champagne-light transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Gönder"
                >
                  {isStreaming ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for mobile - lg:hidden */}
      <AnimatePresence>
        {(state === 'open' || state === 'chatting') && !isMinimized && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[68] bg-black/5 backdrop-blur-sm lg:hidden"
            onClick={closePanel}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* New Chat Confirmation Modal - Dark theme */}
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