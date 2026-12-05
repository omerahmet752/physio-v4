import { NextResponse } from 'next/server';

export async function GET() {
  const siteUrl = 'https://physio-v2.vercel.app';

  const robots = `User-agent: *
Allow: /

# Disallow private/admin/preview paths
Disallow: /panel/
Disallow: /giris
Disallow: /kayit
Disallow: /api/
Disallow: /_next/
Disallow: /*.json$

# Sitemap
Sitemap: ${siteUrl}/sitemap.xml
`;

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}