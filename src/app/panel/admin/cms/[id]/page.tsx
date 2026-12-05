import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, Edit, FileText, Calendar, Tag, Eye, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'İçerik Detayı - CMS',
  description: 'İçerik detayları',
};

interface Props {
  params: Promise<{ id: string }>;
}

async function getContent(id: string) {
  return prisma.cMSContent.findUnique({
    where: { id },
  });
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

export default async function ContentDetailPage({ params }: Props) {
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
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/panel/admin/cms" className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>{content.title}</h1>
          <p className="text-text-muted mt-1">/{content.slug}</p>
        </div>
        <Link
          href={`/panel/admin/cms/${content.id}/duzenle`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"
        >
          <Edit className="h-4 w-4" /> Düzenle
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status & Type Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', STATUS_STYLES[content.status] || STATUS_STYLES.DRAFT)}>
              {STATUS_LABELS[content.status] || content.status}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-surface-muted text-text-muted border border-border">
              {TYPE_LABELS[content.type] || content.type}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              v{content.version}
            </span>
          </div>

          {/* Content Preview */}
          <div className="surface-white border border-border rounded-2xl p-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>İçerik Önizleme</h2>
            <pre className="bg-surface-muted rounded-xl p-4 overflow-x-auto text-sm font-mono text-text max-h-96">
              {JSON.stringify(content.content, null, 2)}
            </pre>
          </div>

          {/* Meta */}
          {content.metadata && (
            <div className="surface-white border border-border rounded-2xl p-6">
              <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>SEO Meta</h2>
              <pre className="bg-surface-muted rounded-xl p-4 overflow-x-auto text-sm font-mono text-text">
                {JSON.stringify(content.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="surface-white border border-border rounded-2xl p-6">
            <h3 className="font-display font-semibold text-h5 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Bilgiler</h3>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-muted">Oluşturulma</dt>
                <dd className="text-text">{formatDate(content.createdAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Son Güncelleme</dt>
                <dd className="text-text">{formatDate(content.updatedAt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Versiyon</dt>
                <dd className="text-text font-medium">v{content.version}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Yayınlanma</dt>
                <dd className="text-text">{content.publishedAt ? formatDate(content.publishedAt) : 'Yayınlanmadı'}</dd>
              </div>
            </dl>
          </div>

          {/* Actions */}
          <div className="surface-white border border-border rounded-2xl p-6 space-y-3">
            <h3 className="font-display font-semibold text-h5 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>İşlemler</h3>
            <Link
              href={`/panel/admin/cms/${content.id}/duzenle`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-muted transition-colors text-text"
            >
              <Edit className="h-5 w-5 text-text-muted" />
              Düzenle
            </Link>
            <form action={`/api/panel/admin/cms/${content.id}/delete`} method="POST" className="inline">
              <button type="submit" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 text-red-600 w-full transition-colors">
                <FileText className="h-5 w-5" />
                Sil
              </button>
            </form>
            {content.status === 'PUBLISHED' && (
              <a
                href={`/${content.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-muted transition-colors text-text"
              >
                <ExternalLink className="h-5 w-5 text-text-muted" />
                Canlı Sayfayı Görüntüle
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}