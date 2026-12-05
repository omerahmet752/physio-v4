import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const protectedRoutes = ['/panel'];
const authRoutes = ['/giris', '/kayit'];

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtectedRoute = protectedRoutes.some((route) =>
    req.nextUrl.pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) =>
    req.nextUrl.pathname.startsWith(route)
  );

  if (isProtectedRoute && !isLoggedIn) {
    const callbackUrl = encodeURIComponent(req.nextUrl.pathname);
    return NextResponse.redirect(
      new URL(`/giris?callbackUrl=${callbackUrl}`, req.url)
    );
  }

  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL('/panel', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/panel/:path*',
    '/giris',
    '/kayit',
  ],
};