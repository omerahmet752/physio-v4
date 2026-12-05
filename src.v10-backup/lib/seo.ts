import type { Metadata } from 'next';
import { clinic, siteUrl, therapistDisplayTitle, therapistFullTitle, siteTitle, siteSocialTitle, siteDescription } from '@/lib/clinic';

/** Preview ortamında noindex, nofollow */
function isPreview(): boolean {
  return process.env.VERCEL_ENV === 'preview' || process.env.NEXT_PUBLIC_IS_PREVIEW === 'true';
}

export function baseMetadata(overrides: Partial<Metadata> = {}): Metadata {
  const preview = isPreview();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteTitle,
      template: '%s | Emine Sevde Çelenk Fizyoterapi',
    },
    description: siteDescription,
    keywords: ['fizyoterapi', 'fizyoterapist', 'rehabilitasyon', 'randevu', 'ortopedik', 'nörolojik', 'spor', 'Kadıköy', 'İstanbul', 'Emine Sevde Çelenk'],
    authors: [{ name: 'Emine Sevde Çelenk' }],
    creator: 'Emine Sevde Çelenk Fizyoterapi',
    publisher: 'Emine Sevde Çelenk Fizyoterapi',
    robots: preview ? 'noindex, nofollow' : 'index, follow',
    openGraph: {
      type: 'website',
      locale: 'tr_TR',
      url: siteUrl,
      siteName: 'Emine Sevde Çelenk Fizyoterapi',
      title: siteSocialTitle,
      description: 'Online randevu al, fizyoterapi hakkında bilgi edin.',
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: 'Emine Sevde Çelenk Fizyoterapi',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: siteSocialTitle,
      description: 'Online randevu sistemi ile hızlıca randevunuzu alın.',
      images: ['/og-image.jpg'],
    },
    verification: {
      google: 'google-site-verification-code',
    },
    other: {
      'theme-color': '#23463C',
    },
    ...overrides,
  };
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options: { ogImage?: string; type?: 'website' | 'article' } = {}
): Metadata {
  const url = `${siteUrl}${path}`;
  const preview = isPreview();

  return {
    ...baseMetadata(),
    title,
    description,
    robots: preview ? 'noindex, nofollow' : 'index, follow',
    alternates: {
      canonical: url,
    },
    openGraph: {
      ...baseMetadata().openGraph,
      title,
      description,
      url,
      type: options.type ?? 'website',
      images: options.ogImage
        ? [{ url: options.ogImage, width: 1200, height: 630, alt: title }]
        : baseMetadata().openGraph!.images,
    },
    twitter: {
      ...baseMetadata().twitter,
      title,
      description,
      images: options.ogImage ? [options.ogImage] : baseMetadata().twitter!.images,
    },
  };
}