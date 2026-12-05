import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { MessageSquare, Search, Filter, Mail, Phone, Eye, Check, X, ArrowLeft, Send, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Mesajlar - Yönetim Paneli',
  description: 'İletişim formu mesajları yönetimi',
};

async function getMessages(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const status = params.status as string;
  const search = params.search as string;

  const where: any = {};
  if (status && status !== 'ALL') where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { subject: { contains: search, mode: 'insensitive' } },
      { message: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [messages, total] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.contactMessage.count({ where }),
  ]);

  return { messages, total, page, totalPages: Math.ceil(total / limit) };
}

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Yeni',
  READ: 'Okundu',
  IN_PROGRESS: 'İşlemde',
  REPLIED: 'Cevaplandı',
  ARCHIVED: 'Arşiv',
};

const STATUS_STYLES: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800 border-blue-200',
  READ: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 border-amber-200',
  REPLIED: 'bg-purple-100 text-purple-800 border-purple-200',
  ARCHIVED: 'bg-gray-100 text-gray-800 border-gray-200',
};

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const { messages, total, page, totalPages } = await getMessages(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Mesajlar
          </h1>
          <p className="text-text-muted mt-1">{total} toplam mesaj</p>
        </div>
      </div>

      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" aria-hidden="true" />
            <input
              type="search"
              name="search"
              value={params.search as string || ''}
              placeholder="İsim, e-posta, konu, mesaj içeriğinde ara..."
              className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" aria-hidden="true" />
            <select name="status" defaultValue={params.status as string || 'ALL'} className="pl-10 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
              <option value="ALL">Tüm Durumlar</option>
              <option value="NEW">Yeni</option>
              <option value="READ">Okundu</option>
              <option value="IN_PROGRESS">İşlemde</option>
              <option value="REPLIED">Cevaplandı</option>
              <option value="ARCHIVED">Arşiv</option>
            </select>
          </div>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">Filtrele</button>
          {(params.search || params.status) && <a href="/panel/admin/mesajlar" className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors">Temizle</a>}
        </div>
      </form>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Gönderen</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Konu</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İletişim</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Durum</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Tarih</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {messages.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-text-muted"><MessageSquare className="h-12 w-12 mx-auto mb-4 text-text-muted/50" /><p>Mesaj bulunamadı</p></td></tr>
              ) : (
                messages.map((msg) => (
                  <tr key={msg.id} className={cn('hover:bg-surface-muted/50 transition-colors', !msg.read && 'bg-blue-50/50')}>
                    <td className="px-4 py-4">
                      <p className="font-medium text-text">{msg.name}</p>
                      <p className="text-sm text-text-muted">{msg.email}</p>
                    </td>
                    <td className="px-4 py-4 max-w-xs">
                      <p className="font-medium text-text truncate">{msg.subject}</p>
                      <p className="text-sm text-text-muted truncate line-clamp-1">{msg.message}</p>
                    </td>
                    <td className="px-4 py-4 text-text-muted">
                      {msg.phone && <p className="text-sm">{msg.phone}</p>}
                      <a href={`mailto:${msg.email}`} className="text-sm hover:underline">{msg.email}</a>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', STATUS_STYLES[msg.status] || STATUS_STYLES.NEW)}>
                        {STATUS_LABELS[msg.status] || msg.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-text-muted text-sm">{formatDate(msg.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/panel/admin/mesajlar/${msg.id}`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Detay"><Eye className="h-4 w-4" /></Link>
                        {msg.status === 'NEW' && (
                          <form action={`/panel/admin/mesajlar/${msg.id}/read`} method="POST" className="inline">
                            <button type="submit" className="p-2 rounded-lg hover:bg-emerald-100 text-emerald-600 transition-colors" title="Okundu olarak işaretle"><Check className="h-4 w-4" /></button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="text-sm text-text-muted">Sayfa {page} / {totalPages} — Toplam {total} kayıt</p>
            <div className="flex items-center gap-2">
              {page > 1 && <a href={`/panel/admin/mesajlar?page=${page - 1}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Önceki</a>}
              {page < totalPages && <a href={`/panel/admin/mesajlar?page=${page + 1}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Sonraki</a>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
