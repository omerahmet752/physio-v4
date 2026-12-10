'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, UserCheck, Users, AlertCircle, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SendNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const NOTIFICATION_TYPES = [
  { value: 'SYSTEM_ALERT', label: 'Sistem Uyarısı', icon: AlertCircle },
  { value: 'APPOINTMENT_REQUEST', label: 'Randevu Talebi', icon: Bell },
  { value: 'APPOINTMENT_CONFIRMED', label: 'Randevu Onaylandı', icon: UserCheck },
  { value: 'APPOINTMENT_CANCELLED', label: 'Randevu İptal', icon: AlertCircle },
  { value: 'APPOINTMENT_REMINDER_24H', label: 'Randevu Hatırlatması (24s)', icon: Bell },
  { value: 'APPOINTMENT_REMINDER_2H', label: 'Randevu Hatırlatması (2s)', icon: Bell },
  { value: 'CONTACT_MESSAGE', label: 'İletişim Mesajı', icon: Bell },
];

const PRIORITIES = [
  { value: 'LOW', label: 'Düşük', color: 'text-gray-600' },
  { value: 'NORMAL', label: 'Normal', color: 'text-text' },
  { value: 'HIGH', label: 'Yüksek', color: 'text-amber-600' },
  { value: 'URGENT', label: 'Acil', color: 'text-red-600 font-semibold' },
];

const CHANNELS = [
  { value: 'PANEL', label: 'Yönetim Paneli', icon: Users },
  { value: 'WHATSAPP', label: 'WhatsApp', icon: Send },
  { value: 'EMAIL', label: 'E-posta', icon: Send },
  { value: 'SMS', label: 'SMS', icon: Send },
  { value: 'PUSH', label: 'Push Bildirimi', icon: Bell },
];

export function SendNotificationModal({ isOpen, onClose, onSuccess }: SendNotificationModalProps) {
  const [type, setType] = useState('SYSTEM_ALERT');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [channels, setChannels] = useState<string[]>(['PANEL']);
  const [recipientType, setRecipientType] = useState<'all' | 'specific'>('all');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !message.trim()) {
      setError('Başlık ve mesaj alanları zorunludur');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/panel/admin/bildirimler/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title: title.trim(),
          message: message.trim(),
          priority,
          channels,
          userIds: recipientType === 'specific' ? selectedUserIds : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Bildirim gönderilemedi');
      }

      onSuccess();
      onClose();
      // Reset form
      setTitle('');
      setMessage('');
      setPriority('NORMAL');
      setChannels(['PANEL']);
      setRecipientType('all');
      setSelectedUserIds([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChannel = (channel: string) => {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Bildirim Gönder"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-deep-forest border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-strong"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-champagne/20 flex items-center justify-center">
                <Bell className="h-6 w-6 text-champagne" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-ivory text-lg">Yeni Bildirim Gönder</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-sage-light hover:text-ivory hover:bg-white/5 transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm" role="alert">
                {error}
              </div>
            )}

            {/* Bildirim Türü */}
            <div>
              <label className="block text-sm font-medium text-sage-light mb-3">Bildirim Türü</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {NOTIFICATION_TYPES.map((t) => (
                  <label
                    key={t.value}
                    className={cn(
                      'flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all text-sm',
                      type === t.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-champagne text-text-muted'
                    )}
                  >
                    <input
                      type="radio"
                      name="type"
                      value={t.value}
                      checked={type === t.value}
                      onChange={() => setType(t.value)}
                      className="sr-only"
                    />
                    <t.icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Başlık */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-sage-light mb-2">
                Başlık <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Yeni randevu talebi, Sistem bakımı, vb."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all min-h-[48px]"
                required
                maxLength={100}
              />
            </div>

            {/* Mesaj */}
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-sage-light mb-2">
                Mesaj <span className="text-red-500">*</span>
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Alıcıların göreceği bildirim mesajını yazın..."
                rows={4}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-ivory placeholder-white/30 focus:ring-2 focus:ring-champagne focus:border-champagne transition-all resize-none min-h-[48px]"
                required
                maxLength={500}
              />
              <p className="text-xs text-white/30 mt-1 text-right">{message.length}/500</p>
            </div>

            {/* Öncelik */}
            <div>
              <label className="block text-sm font-medium text-sage-light mb-3">Öncelik</label>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map((p) => (
                  <label
                    key={p.value}
                    className={cn(
                      'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer transition-all',
                      priority === p.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-champagne text-text-muted'
                    )}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={p.value}
                      checked={priority === p.value}
                      onChange={() => setPriority(p.value)}
                      className="sr-only"
                    />
                    <span className={cn('font-medium', p.color)}>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Kanallar */}
            <div>
              <label className="block text-sm font-medium text-sage-light mb-3">Gönderim Kanalları</label>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.map((c) => (
                  <label
                    key={c.value}
                    className={cn(
                      'inline-flex items-center gap-2 px-3 py-2 rounded-xl border-2 cursor-pointer transition-all',
                      channels.includes(c.value)
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-champagne text-text-muted'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={channels.includes(c.value)}
                      onChange={() => toggleChannel(c.value)}
                      className="sr-only"
                    />
                    <c.icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm">{c.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Alıcılar */}
            <div>
              <label className="block text-sm font-medium text-sage-light mb-3">Alıcılar</label>
              <div className="space-y-2">
                <label className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                  recipientType === 'all'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-champagne text-text-muted'
                )}>
                  <input
                    type="radio"
                    name="recipientType"
                    value="all"
                    checked={recipientType === 'all'}
                    onChange={() => setRecipientType('all')}
                    className="sr-only"
                  />
                  <Users className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium">Tüm Yöneticiler ve Terapistler</p>
                    <p className="text-xs text-text-subtle">Sistemdeki tüm admin ve terapist rollü kullanıcılara gönder</p>
                  </div>
                </label>

                <label className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                  recipientType === 'specific'
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-champagne text-text-muted'
                )}>
                  <input
                    type="radio"
                    name="recipientType"
                    value="specific"
                    checked={recipientType === 'specific'}
                    onChange={() => setRecipientType('specific')}
                    className="sr-only"
                  />
                  <UserCheck className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium">Belirli Kullanıcılar</p>
                    <p className="text-xs text-text-subtle">Kullanıcı seçimi için geliştirilecek (şimdilik tümü gönderilir)</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Butonlar */}
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border-2 border-white/20 text-ivory font-semibold rounded-xl hover:bg-white/10 transition-colors min-h-[48px]"
                disabled={isLoading}
              >
                İptal
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[48px] flex items-center justify-center gap-2"
                disabled={isLoading || !title.trim() || !message.trim()}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" aria-hidden="true" />
                    Bildirim Gönder
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}