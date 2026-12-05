import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'İçerik Düzenle - CMS',
  description: 'İçeriği düzenle',
};

const CONTENT_TYPES = [
  { value: 'HERO', label: 'Hero' },
  { value: 'ABOUT', label: 'Hakkımızda' },
  { value: 'SERVICE', label: 'Hizmet' },
  { value: 'BLOG_POST', label: 'Blog Yazısı' },
  { value: 'FAQ', label: 'SSS' },
  { value: 'CONTACT_INFO', label: 'İletişim Bilgisi' },
  { value: 'LEGAL', label: 'Yasal Metin' },
  { value: 'FOOTER', label: 'Footer' },
  { value: 'SETTINGS_PAGE', label: 'Ayarlar Sayfası' },
  { value: 'CUSTOM', label: 'Özel' },
];

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Taslak' },
  { value: 'PUBLISHED', label: 'Yayında' },
  { value: 'ARCHIVED', label: 'Arşiv' },
];

interface Props {
  params: Promise<{ id: string }>;
}

async function getContent(id: string) {
  return prisma.cMSContent.findUnique({ where: { id } });
}

export default async function EditContentPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  const { id } = await params;
  const content = await getContent(id);

  if (!content) {
    redirect('/panel/admin/cms');
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/panel/admin/cms/${content.id}`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>İçerik Düzenle</h1>
          <p className="text-text-muted mt-1">/{content.slug}</p>
        </div>
        <Link href={`/panel/admin/cms/${content.id}`} className="ml-auto inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
          <Eye className="h-4 w-4" /> Detay
        </Link>
      </div>

      <form action="/api/panel/admin/cms/[id]" method="POST" className="surface-white border border-border rounded-2xl p-6 space-y-6">
        <input type="hidden" name="id" value={content.id} />

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="title" className="text-sm font-medium text-text-muted">Başlık *</label>
          <input type="text" id="title" name="title" required defaultValue={content.title} className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="slug" className="text-sm font-medium text-text-muted">Slug *</label>
          <input type="text" id="slug" name="slug" required defaultValue={content.slug} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
          <p className="text-xs text-text-muted">Benzersiz, URL dostu tanımlayıcı</p>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="type" className="text-sm font-medium text-text-muted">Tür *</label>
          <select id="type" name="type" required defaultValue={content.type} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
            {CONTENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="status" className="text-sm font-medium text-text-muted">Durum</label>
          <select id="status" name="status" defaultValue={content.status} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
          <label htmlFor="content" className="text-sm font-medium text-text-muted">İçerik (JSON) *</label>
          <textarea
            id="content"
            name="content"
            required
            rows={15}
            className="w-full px-4 py-3 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary font-mono text-sm"
            defaultValue={JSON.stringify(content.content, null, 2)}
          />
          <p className="text-xs text-text-muted">Portable Text / TipTap JSON formatında içerik</p>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
          <label htmlFor="meta" className="text-sm font-medium text-text-muted">SEO Meta (JSON)</label>
          <textarea
            id="meta"
            name="meta"
            rows={6}
            className="w-full max-w-xl px-4 py-3 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary font-mono text-sm"
            defaultValue={content.metadata ? JSON.stringify(content.metadata, null, 2) : ''}
            placeholder='{"title": "SEO Başlık", "description": "SEO Açıklama", "ogImage": "/images/og.jpg"}'
          />
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <Link href={`/panel/admin/cms/${content.id}`} className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
            İptal
          </Link>
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Değişiklikleri Kaydet
          </button>
        </div>
      </form>
    </div>
  );
}