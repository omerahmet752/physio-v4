import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { PersonalIntro } from '@/components/sections/PersonalIntro';
import { Services } from '@/components/sections/Services';
import { Approach } from '@/components/sections/Approach';
import { Articles } from '@/components/sections/Articles';
import { FAQ } from '@/components/sections/FAQ';
import { Contact } from '@/components/sections/Contact';
import { pageMetadata } from '@/lib/seo';
import { siteTitle, siteDescription } from '@/lib/clinic';

export const metadata: Metadata = pageMetadata(
  siteTitle,
  siteDescription,
  '/'
);

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Hero />
        <PersonalIntro />
        <Services />
        <Approach />
        <Articles />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}