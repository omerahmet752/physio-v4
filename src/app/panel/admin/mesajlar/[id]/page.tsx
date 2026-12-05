import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { MessageSquare, Mail, Phone, Calendar, ArrowLeft, Check, X, Send, Edit, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Mesaj Detayı - Yönetim Paneli',
};

async function getMessage(id: string) {
  return prisma.contactMessage.findUnique({ where: { id } });
}

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Yeni', READ: 'Okundu', IN_PROGRESS: 'İşlemde',
  REPLIED: 'Cevaplandı', ARCHIVED: 'Arşiv',
};

const STATUS_STYLES: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800 border-blue-200',
  READ: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 border-amber-200',
  REPLIED: 'bg-purple-100 text-purple-800 border-purple-200',
  ARCHIVED: 'bg-gray-100 text-gray-800 border-gray-200',
};

export default async function MessageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') { redirect('/panel'); }

  const { id } = await params;
  const message = await getMessage(id);
  if (!message) { redirect('/panel/admin/mesajlar'); }

  if (message.status === 'NEW') {
    await prisma.contactMessage.update({ where: { id }, data: { status: 'READ', read: true } });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/panel/admin/mesajlar" className="inline-flex items-center gap-2 text-text-muted hover:text-forest transition-colors">
        <ArrowLeft className="h-4 w-4" /> Mesajlara Dön
      </Link>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border bg-surface-muted/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-semibold text-h2 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              {message.subject}
            </h1>
            <p className="text-text-muted mt-1">{message.name} - {formatDate(message.createdAt)}</p>
          </div>
          <span className={cn('inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border', STATUS_STYLES[message.status] || STATUS_STYLES.NEW)}>
            {STATUS_LABELS[message.status] || message.status}
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4 surface-muted rounded-xl p-4">
            <div className="flex items-center gap-3"><MessageSquare className="h-5 w-5 text-champagne" /><div><p className="text-xs font-medium text-text-muted">Gönderen</p><p className="font-medium text-text">{message.name}</p></div></div>
            <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-champagne" /><div><p className="text-xs font-medium text-text-muted">E-posta</p><a href={`mailto:${message.email}`} className="text-text hover:underline">{message.email}</a></div></div>
            {message.phone && <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-champagne" /><div><p className="text-xs font-medium text-text-muted">Telefon</p><a href={`tel:${message.phone}`} className="text-text hover:underline">{message.phone}</a></div></div>}
          </div>

          <div className="border-t border-border pt-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Mesaj İçeriği</h2>
            <div className="surface-muted p-6 rounded-xl whitespace-pre-wrap text-text">{message.message}</div>
          </div>

          <div className="border-t border-border pt-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Durum Güncelle</h2>
            <div className="flex flex-wrap gap-2">
              {['NEW', 'READ', 'IN_PROGRESS', 'REPLIED', 'ARCHIVED'].map((status) => (
                <form key={status} action={`/panel/admin/mesajlar/${id}/status`} method="POST">
                  <input type="hidden" name="status" value={status} />
                  <button type="submit" className={cn('px-4 py-2 rounded-xl font-medium transition-colors', message.status === status ? 'bg-forest text-white' : 'bg-surface-muted text-text hover:bg-border')}>
                    {STATUS_LABELS[status]}
                  </button>
                </form>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Cevap Gönder</h2>
            <form action={`/panel/admin/mesajlar/${id}/reply`} method="POST" className="space-y-4">
              <div><label htmlFor="reply" className="block text-sm font-medium text-text-muted mb-1.5">Cevap Mesajı</label><textarea id="reply" name="reply" rows={6} required className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="Hasta cevabınızı buraya yazın..." /></div>
              <div className="flex items-center gap-3">
                <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"><Send className="h-4 w-4" /> Cevap Gönder (E-posta)</button>
                <button type="submit" name="channel" value="whatsapp" className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"><MessageSquare className="h-4 w-4" /> WhatsApp ile Gönder</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
