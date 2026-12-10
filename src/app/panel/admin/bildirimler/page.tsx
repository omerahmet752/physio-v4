import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { Bell, Check, CheckCircle, Clock, Filter, X, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { SendNotificationClientWrapper } from '@/components/admin/SendNotificationClientWrapper';

export const metadata: Metadata = {
  title: 'Bildirimler - Yönetim Paneli',
  description: 'Sistem bildirimleri ve uyarıları',
};

const TYPE_LABELS: Record<string, string> = {
  APPOINTMENT_REQUEST: 'Randevu Talebi',
  APPOINTMENT_CONFIRMED: 'Randevu Onaylandı',
  APPOINTMENT_CANCELLED: 'Randevu İptal',
  APPOINTMENT_RESCHEDULED: 'Randevu Yeniden Planlandı',
  APPOINTMENT_REMINDER_24H: 'Randevu Hatırlatması (24s)',
  APPOINTMENT_REMINDER_2H: 'Randevu Hatırlatması (2s)',
  APPOINTMENT_COMPLETED: 'Randevu Tamamlandı',
  APPOINTMENT_NO_SHOW: 'Gelmeyen Hasta',
  CONTACT_MESSAGE: 'İletişim Mesajı',
  CONTACT_REPLY: 'Mesaj Yanıtı',
  SYSTEM_ALERT: 'Sistem Uyarısı',
  WHATSAPP_FAILED: 'WhatsApp Hatası',
  EMAIL_FAILED: 'E-posta Hatası',
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-gray-100 text-gray-800 border-gray-200',
  QUEUED: 'bg-blue-100 text-blue-800 border-blue-200',
  SENT: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  DELIVERED: 'bg-green-100 text-green-800 border-green-200',
  READ: 'bg-slate-100 text-slate-800 border-slate-200',
  FAILED: 'bg-red-100 text-red-800 border-red-200',
  CANCELLED: 'bg-amber-100 text-amber-800 border-amber-200',
};

const PRIORITY_STYLES: Record<string, string> = {
  LOW: 'text-gray-600',
  NORMAL: 'text-text',
  HIGH: 'text-amber-600',
  URGENT: 'text-red-600 font-semibold',
};

async function getNotifications(searchParams: { status?: string; type?: string; page?: string }) {
  const page = parseInt(searchParams.page || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (searchParams.status) where.status = searchParams.status;
  if (searchParams.type) where.type = searchParams.type;

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
    }),
    prisma.notification.count({ where }),
  ]);

  return { notifications, total, page, totalPages: Math.ceil(total / limit) };
}

export default async function BildirimlerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; page?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const params = await searchParams;
  const { notifications, total, page, totalPages } = await getNotifications(params);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Bildirimler
          </h1>
          <p className="text-text-muted mt-1">Sistem bildirimleri ve uyarıları</p>
        </div>
        <div className="flex items-center gap-2">
          <SendNotificationClientWrapper />
        </div>
      </div>

      {/* Filters */}
      <div className="surface-white border border-border rounded-2xl p-4 lg:p-6">
        <form className="flex flex-col sm:flex-row gap-4" method="GET">
          <div className="relative flex-1">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              name="status"
              value={params.status || ''}
              placeholder="Durum filtresi..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="relative flex-1">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              name="type"
              value={params.type || ''}
              placeholder="Tür filtresi (APPOINTMENT_REQUEST vb.)..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors whitespace-nowrap">
            Filtrele
          </button>
          {(params.status || params.type) && (
            <a href="/panel/admin/bildirimler" className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors whitespace-nowrap">
              <X className="h-4 w-4" /> Temizle
            </a>
          )}
        </form>
      </div>

      {/* Notifications Table */}
      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-muted border-b border-border">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Tür</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Başlık</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Alıcı</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Kanallar</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Durum</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Öncelik</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted">Oluşturulma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    <Bell className="h-12 w-12 mx-auto mb-4 text-text-muted/30" />
                    <p>Henüz bildirim yok</p>
                  </td>
                </tr>
              ) : (
                notifications.map((notification) => (
                  <tr key={notification.id} className="hover:bg-surface-muted transition-colors">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">
                        {TYPE_LABELS[notification.type] || notification.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-text">{notification.title}</div>
                      <div className="text-sm text-text-muted max-w-xs truncate">{notification.message}</div>
                    </td>
                    <td className="px-4 py-3">
                      {notification.user ? (
                        <div>
                          <div className="font-medium text-text">{notification.user.name || '—'}</div>
                          <div className="text-sm text-text-muted">{notification.user.email}</div>
                        </div>
                      ) : (
                        <span className="text-sm text-text-muted">Tüm yöneticiler/terapistler</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(notification.channels as string[]).map((ch) => (
                          <span key={ch} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-surface-muted text-text-muted">
                            {ch}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full border ${STATUS_STYLES[notification.status] || STATUS_STYLES.PENDING}`}>
                        {notification.status === 'SENT' || notification.status === 'DELIVERED' ? <CheckCircle className="h-3 w-3" /> : notification.status === 'FAILED' ? <AlertCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {notification.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={PRIORITY_STYLES[notification.priority] || PRIORITY_STYLES.NORMAL}>
                        {notification.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-muted">{formatDate(notification.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="text-sm text-text-muted">
              Sayfa {page} / {totalPages} — Toplam {total} bildirim
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a href={`/panel/admin/bildirimler?page=${page - 1}${params.status ? `&status=${params.status}` : ''}${params.type ? `&type=${params.type}` : ''}`}
                   className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">
                  Önceki
                </a>
              )}
              {page < totalPages && (
                <a href={`/panel/admin/bildirimler?page=${page + 1}${params.status ? `&status=${params.status}` : ''}${params.type ? `&type=${params.type}` : ''}`}
                   className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">
                  Sonraki
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}