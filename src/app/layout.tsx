import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from './providers';
import { siteTitle, siteSocialTitle, siteDescription } from '@/lib/clinic';
import { AssistantBubble } from '@/components/ui/AssistantBubble';
import { NotificationProvider } from '@/components/ui/NotificationToast';
import { NotificationProvider as BellNotificationProvider } from '@/components/ui/NotificationContext';
import { NotificationPermission } from '@/components/ui/NotificationPermission';

// Use local font loading to avoid Google Fonts network issues during build
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-cormorant',
  weight: ['400', '500', '600', '700'],
  preload: false,
  adjustFontFallback: false,
});

const manrope = Manrope({
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700'],
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: '%s | Emine Sevde Çelenk Fizyoterapi',
  },
  description: siteDescription,
  keywords: ['fizyoterapi', 'fizyoterapist', 'rehabilitasyon', 'randevu', 'ortopedik', 'nörolojik', 'spor', 'Maltepe', 'İstanbul', 'Emine Sevde Çelenk'],
  authors: [{ name: 'Emine Sevde Çelenk' }],
  creator: 'Emine Sevde Çelenk Fizyoterapi',
  publisher: 'Emine Sevde Çelenk Fizyoterapi',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: 'https://physio-v2.vercel.app',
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
};

export const viewport: Viewport = {
  themeColor: '#23463C',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning className={`${cormorant.variable} ${manrope.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        {/* Remove no-js class immediately for progressive enhancement */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.remove("no-js");' }} />
      </head>
      <body className="min-h-screen flex flex-col relative no-js">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-ivory focus:text-forest focus:outline-none focus:ring-2 focus:ring-champagne"
        >
          Ana içeriğe atla
        </a>
        <Providers>
          <NotificationProvider>
            <BellNotificationProvider>
              {children}
              {/* Conversion-focused Assistant Bubble - appears on all pages */}
              <AssistantBubble />
              {/* Notification permission request for visitors */}
              <NotificationPermission />
            </BellNotificationProvider>
          </NotificationProvider>
        </Providers>
      </body>
    </html>
  );
}