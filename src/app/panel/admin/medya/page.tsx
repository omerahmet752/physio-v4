import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Image as ImageIcon, Plus, Search, Eye, Trash2, Download, Upload, FileText } from 'lucide-react';
import NextImage from 'next/image';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Medya Kütüphanesi - Yönetim Paneli',
  description: 'Medya dosyaları yönetimi',
};

async function getMedia(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 24;
  const skip = (page - 1) * limit;
  const search = params.search as string;
  const type = params.type as string;

  const where: any = {};
  if (search) {
    where.OR = [
      { originalName: { contains: search, mode: 'insensitive' } },
      { alt: { contains: search, mode: 'insensitive' } },
      { tags: { hasSome: [search] } },
    ];
  }
  if (type && type !== 'ALL') where.mimeType = { startsWith: type };

  const [media, total] = await Promise.all([
    prisma.mediaFile.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.mediaFile.count({ where }),
  ]);

  return { media, total, page, totalPages: Math.ceil(total / limit) };
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) { redirect('/panel'); }

  const { media, total, page, totalPages } = await getMedia(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Medya Kütüphanesi</h1>
          <p className="text-text-muted mt-1">{total} toplam dosya</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/panel/admin/medya/yukle" className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors"><Upload className="h-4 w-4" /> Yükle</Link>
          <Link href="/panel/admin/medya/yeni" className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"><Plus className="h-4 w-4" /> Yeni</Link>
        </div>
      </div>

      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" /><input type="search" name="search" value={params.search as string || ''} placeholder="Dosya adı, etiket, alt metni..." className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" /></div>
          <select name="type" defaultValue={params.type as string || 'ALL'} className="pl-4 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none"><option value="ALL">Tüm Türler</option><option value="image/">Resimler</option><option value="video/">Videolar</option><option value="application/pdf">PDF</option><option value="application/">Diğer</option></select>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">Filtrele</button>
          {(params.search || params.type) && <a href="/panel/admin/medya" className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors">Temizle</a>}
        </div>
      </form>

      <div className="surface-white border border-border rounded-2xl p-6">
        {media.length === 0 ? (
          <div className="text-center py-16"><ImageIcon className="h-16 w-16 mx-auto mb-4 text-text-muted/50" /><p className="text-text-muted">Henüz medya dosyası yok</p></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {media.map((file) => (
              <div key={file.id} className="relative group surface-muted rounded-xl overflow-hidden border border-border">
                {file.mimeType.startsWith('image/') ? (
                  <NextImage src={file.url} alt={file.alt || file.originalName} width={320} height={160} className="w-full h-32 object-cover" />
                ) : (
                  <div className="w-full h-32 flex items-center justify-center bg-surface-muted">
                    <FileText className="h-12 w-12 text-text-muted" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                  <Link href={file.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-white text-forest hover:bg-surface-muted transition-colors" title="Aç"><Eye className="h-4 w-4" /></Link>
                  <a href={file.url} download className="p-2 rounded bg-white text-forest hover:bg-surface-muted transition-colors" title="İndir"><Download className="h-4 w-4" /></a>
                  <form action={`/api/panel/admin/medya/${file.id}/delete`} method="POST" className="inline"><button type="submit" className="p-2 rounded bg-white text-red-600 hover:bg-red-100 transition-colors" title="Sil"><Trash2 className="h-4 w-4" /></button></form>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-text truncate" title={file.originalName}>{file.originalName}</p>
                  <p className="text-[10px] text-text-muted">{formatSize(file.size)} · {formatDate(file.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-text-muted">Sayfa {page} / {totalPages} — Toplam {total} dosya</p>
            <div className="flex items-center gap-2">
              {page > 1 && <a href={`/panel/admin/medya?page=${page - 1}${params.type ? `&type=${params.type}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Önceki</a>}
              {page < totalPages && <a href={`/panel/admin/medya?page=${page + 1}${params.type ? `&type=${params.type}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Sonraki</a>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
