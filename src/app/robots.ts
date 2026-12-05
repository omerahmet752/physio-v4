import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/clinic';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  console.log('[robots] baseUrl:', baseUrl);

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/panel/',
        '/api/',
        '/giris',
        '/kayit',
        '/sifre-sifirla',
        '/kvkk',
        '/_next/',
        '/*.json$',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}