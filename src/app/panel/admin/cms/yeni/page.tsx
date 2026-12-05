import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, Save, FileText } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Yeni İçerik - CMS',
  description: 'Yeni içerik oluştur',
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

export default async function NewContentPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/panel/admin/cms" className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Yeni İçerik Oluştur</h1>
          <p className="text-text-muted mt-1">CMS için yeni bir içerik kaydı ekleyin</p>
        </div>
      </div>

      <form action="/api/panel/admin/cms" method="POST" className="surface-white border border-border rounded-2xl p-6 space-y-6">
        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="title" className="text-sm font-medium text-text-muted">Başlık *</label>
          <input type="text" id="title" name="title" required className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="İçerik başlığı" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="slug" className="text-sm font-medium text-text-muted">Slug *</label>
          <input type="text" id="slug" name="slug" required className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="url-dostu-slug" />
          <p className="text-xs text-text-muted">Benzersiz, URL dostu tanımlayıcı</p>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="type" className="text-sm font-medium text-text-muted">Tür *</label>
          <select id="type" name="type" required className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
            <option value="">Tür seçin</option>
            {CONTENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="status" className="text-sm font-medium text-text-muted">Durum</label>
          <select id="status" name="status" defaultValue="DRAFT" className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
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
            placeholder='{"blocks": [{"type": "heading", "content": "Başlık"}, {"type": "paragraph", "content": "Paragraf metni"}]}'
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
            placeholder='{"title": "SEO Başlık", "description": "SEO Açıklama", "ogImage": "/images/og.jpg"}'
          />
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <Link href="/panel/admin/cms" className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
            İptal
          </Link>
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            İçerik Oluştur
          </button>
        </div>
      </form>
    </div>
  );
}