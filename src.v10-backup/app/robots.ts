import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://eminesevdecelenk.com';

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