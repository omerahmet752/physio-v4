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
import { getAllBlogPosts } from '@/lib/mdx';

export const metadata: Metadata = pageMetadata(
  siteTitle,
  siteDescription,
  '/'
);

export default function HomePage() {
  const allPosts = getAllBlogPosts();
  const articles = allPosts.slice(0, 3).map(post => ({
    slug: post.slug,
    category: post.category,
    title: post.title,
    excerpt: post.description,
    date: post.date,
    readTime: post.readingTime,
    image: post.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80',
  }));

  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        <Hero />
        <PersonalIntro />
        <Services />
        <Approach />
        <Articles articles={articles} />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}