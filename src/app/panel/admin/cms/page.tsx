import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { FileText, Plus, Edit, Eye, Trash2, Search, Filter, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'CMS - Yönetim Paneli',
  description: 'İçerik yönetim sistemi',
};

async function getContent(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const type = params.type as string;
  const status = params.status as string;
  const search = params.search as string;

  const where: any = {};
  if (type && type !== 'ALL') where.type = type;
  if (status && status !== 'ALL') where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [content, total] = await Promise.all([
    prisma.cMSContent.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.cMSContent.count({ where }),
  ]);

  return { content, total, page, totalPages: Math.ceil(total / limit) };
}

const TYPE_LABELS: Record<string, string> = {
  HERO: 'Hero', ABOUT: 'Hakkımızda', SERVICE: 'Hizmet', BLOG_POST: 'Blog',
  FAQ: 'SSS', CONTACT_INFO: 'İletişim', LEGAL: 'Yasal', FOOTER: 'Footer',
  SETTINGS_PAGE: 'Ayarlar Sayfası', CUSTOM: 'Özel',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Taslak', PUBLISHED: 'Yayında', ARCHIVED: 'Arşiv',
};

const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 border-gray-200',
  PUBLISHED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ARCHIVED: 'bg-amber-100 text-amber-800 border-amber-200',
};

export default async function CMSPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) { redirect('/panel'); }

  const { content, total, page, totalPages } = await getContent(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>CMS - İçerik Yönetimi</h1>
          <p className="text-text-muted mt-1">{total} toplam içerik</p>
        </div>
        <Link href="/panel/admin/cms/yeni" className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"><Plus className="h-4 w-4" /> İçerik Ekle</Link>
      </div>

      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" /><input type="search" name="search" value={params.search as string || ''} placeholder="Başlık, slug, içerik..." className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" /></div>
          <div className="relative"><Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" /><select name="type" defaultValue={params.type as string || 'ALL'} className="pl-10 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none"><option value="ALL">Tüm Türler</option><option value="HERO">Hero</option><option value="ABOUT">Hakkımızda</option><option value="SERVICE">Hizmet</option><option value="BLOG_POST">Blog</option><option value="FAQ">SSS</option><option value="CONTACT_INFO">İletişim</option><option value="LEGAL">Yasal</option><option value="FOOTER">Footer</option><option value="SETTINGS_PAGE">Ayarlar</option><option value="CUSTOM">Özel</option></select></div>
          <select name="status" defaultValue={params.status as string || 'ALL'} className="pl-4 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none"><option value="ALL">Tüm Durumlar</option><option value="DRAFT">Taslak</option><option value="PUBLISHED">Yayında</option><option value="ARCHIVED">Arşiv</option></select>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">Filtrele</button>
          {(params.search || params.type || params.status) && <a href="/panel/admin/cms" className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors">Temizle</a>}
        </div>
      </form>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full" role="table"><thead><tr className="border-b border-border bg-surface-muted"><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Başlık / Slug</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Tür</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Durum</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Versiyon</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Güncelleme</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İşlemler</th></tr></thead><tbody className="divide-y divide-border">
          {content.length === 0 ? (<tr><td colSpan={6} className="px-4 py-12 text-center text-text-muted"><FileText className="h-12 w-12 mx-auto mb-4 text-text-muted/50" /><p>İçerik bulunamadı</p></td></tr>) : (content.map((c) => (<tr key={c.id} className="hover:bg-surface-muted/50 transition-colors"><td className="px-4 py-4"><p className="font-medium text-text truncate max-w-xs">{c.title}</p><p className="text-sm text-text-muted truncate max-w-xs">/{c.slug}</p></td><td className="px-4 py-4"><span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-surface-muted text-text-muted">{TYPE_LABELS[c.type] || c.type}</span></td><td className="px-4 py-4"><span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', STATUS_STYLES[c.status] || STATUS_STYLES.DRAFT)}>{STATUS_LABELS[c.status] || c.status}</span></td><td className="px-4 py-4 text-text-muted text-sm">v{c.version}</td><td className="px-4 py-4 text-text-muted text-sm">{formatDate(c.updatedAt)}</td><td className="px-4 py-4"><div className="flex items-center gap-2"><Link href={`/panel/admin/cms/${c.id}`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Detay"><Eye className="h-4 w-4" /></Link><Link href={`/panel/admin/cms/${c.id}/duzenle`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Düzenle"><Edit className="h-4 w-4" /></Link><form action={`/api/panel/admin/cms/${c.id}/delete`} method="POST" className="inline"><button type="submit" className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors" title="Sil"><Trash2 className="h-4 w-4" /></button></form></div></td></tr>)))}
        </tbody></table></div>
        {totalPages > 1 && (<div className="px-4 py-4 border-t border-border flex items-center justify-between"><p className="text-sm text-text-muted">Sayfa {page} / {totalPages} — Toplam {total} kayıt</p><div className="flex items-center gap-2">{page > 1 && <a href={`/panel/admin/cms?page=${page - 1}${params.type ? `&type=${params.type}` : ''}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Önceki</a>}{page < totalPages && <a href={`/panel/admin/cms?page=${page + 1}${params.type ? `&type=${params.type}` : ''}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Sonraki</a>}</div></div>)}
      </div>
    </div>
  );
}
