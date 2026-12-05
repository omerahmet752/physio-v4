import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAllBlogPosts } from '@/lib/mdx';
import { conditions } from '@/data/conditions';
import { services } from '@/data/services';
import { getSiteUrl } from '@/lib/clinic';

async function generateSitemap() {
  const siteUrl = getSiteUrl();
  const staticPages: {
    url: string;
    changefreq: string;
    priority: number;
    lastmod?: string;
  }[] = [
    { url: '/', changefreq: 'weekly', priority: 1.0 },
    { url: '/hizmetler', changefreq: 'weekly', priority: 0.9 },
    { url: '/hastaliklar', changefreq: 'weekly', priority: 0.9 },
    { url: '/blog', changefreq: 'daily', priority: 0.8 },
    { url: '/iletisim', changefreq: 'monthly', priority: 0.7 },
    { url: '/randevu', changefreq: 'weekly', priority: 0.8 },
    { url: '/fiyatlar', changefreq: 'monthly', priority: 0.6 },
    { url: '/kvkk', changefreq: 'yearly', priority: 0.4 },
    { url: '/cerez-politikasi', changefreq: 'yearly', priority: 0.4 },
    { url: '/basari-hikayeleri', changefreq: 'monthly', priority: 0.5 },
  ];

  // Blog posts
  const blogPosts = getAllBlogPosts().map((post) => ({
    url: `/blog/${post.slug}`,
    changefreq: 'monthly' as const,
    priority: 0.7,
    lastmod: post.date,
  }));

  // Service detail pages
  const servicePages = services.map((service) => ({
    url: `/hizmetler/${service.slug}`,
    changefreq: 'monthly' as const,
    priority: 0.7,
    lastmod: new Date().toISOString().split('T')[0],
  }));

  // Condition detail pages
  const conditionPages = conditions.map((condition) => ({
    url: `/hastaliklar/${condition.slug}`,
    changefreq: 'monthly' as const,
    priority: 0.7,
    lastmod: new Date().toISOString().split('T')[0],
  }));

  const allUrls = [...staticPages, ...blogPosts, ...servicePages, ...conditionPages];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allUrls
  .map(
    (page) => `  <url>
    <loc>${siteUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    ${page.lastmod ? `<lastmod>${new Date(page.lastmod).toISOString().split('T')[0]}</lastmod>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>`;

  return sitemap;
}

export async function GET() {
  try {
    const sitemap = await generateSitemap();
    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
    return new NextResponse('Error generating sitemap', { status: 500 });
  }
}