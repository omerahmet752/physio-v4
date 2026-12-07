import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { getAllBlogPosts } from '@/lib/mdx';
import { Calendar, Tag, Clock, ChevronRight } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui';
import { pageMetadata } from '@/lib/seo';
import { clinic } from '@/lib/clinic';

export const metadata: Metadata = pageMetadata(
  'Blog - Fizyoterapi Yazıları',
  'Fizyoterapi, rehabilitasyon, spor yaralanmaları, bel ağrısı ve sağlıklı yaşam hakkında bilgilendirici yazılar.',
  '/blog'
);

export default function BlogPage() {
  const posts = getAllBlogPosts();

  const categories = [...new Set(posts.map((p) => p.category))];

  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial */}
        <section className="surface-deep-forest pt-32 pb-14 lg:pt-40 lg:pb-16" aria-labelledby="blog-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Blog
                </span>
              </div>
              <h1
                id="blog-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Fizyoterapi<br />
                Yazıları
              </h1>
              <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl">
                {clinic.therapist.name} tarafından; rehabilitasyon, spor yaralanmaları, ağrı yönetimi
                ve sağlıklı yaşam hakkında yazıları.
              </p>
            </div>
          </div>
        </section>

        {/* Posts Grid */}
        <section className="surface-forest pb-16 lg:pb-24" aria-label="Blog yazıları">
          <div className="container-custom">
            {/* Categories Filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-12 lg:mb-16" role="group" aria-label="Kategori filtreleri">
              <button
                className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
                aria-pressed="true"
              >
                Tümü
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className="px-4 py-2 rounded-full border border-white/10 text-sm font-medium text-muted hover:border-primary hover:text-primary transition-colors"
                  aria-pressed="false"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="group surface-sage-dark border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-champagne/40 hover:shadow-soft focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-deep-forest"
                >
                  <Link href={`/blog/${post.slug}`} className="block">
                    {/* Use correct aspect ratio per image: fizyoterapi-nedir is portrait (2:3), others landscape (16:9) */}
                    <div className={`relative overflow-hidden bg-sage-dark ${post.slug === 'fizyoterapi-nedir' ? 'aspect-[2/3]' : 'aspect-video'}`}>
                      {post.image ? (
                        <Image
                          src={post.image}
                          alt=""
                          fill
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-primary/20" aria-hidden="true">
                          <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
                          {post.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 lg:p-7">
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDate(post.date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {post.readingTime}
                        </span>
                      </div>

                      <h2 className="font-display font-semibold text-h4 text-ivory mb-3 leading-snug group-hover:text-champagne transition-colors duration-300 line-clamp-2"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        {post.title}
                      </h2>

                      <p className="text-muted text-sm mb-4 leading-relaxed line-clamp-3">{post.description}</p>

                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-sage-dark border border-white/10 text-muted">
                            <Tag className="h-3 w-3" aria-hidden="true" />
                            {tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && (
                          <span className="text-xs text-subtle">+{post.tags.length - 3} daha</span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.1em] text-sage-light group-hover:text-champagne transition-colors">
                        Devamını oku
                        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}

              {posts.length === 0 && (
                <div className="col-span-full text-center py-16">
                  <p className="text-muted">Henüz yazı bulunmuyor.</p>
                </div>
              )}
            </div>

            {/* Newsletter CTA */}
            <section className="mt-16 lg:mt-24 surface-sage-dark border border-white/10 rounded-2xl p-8 lg:p-12 text-center">
              <div className="flex items-center justify-center gap-4 mb-6">
                <hr className="divider h-px bg-champagne flex-1 max-w-xs" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Bülten
                </span>
              </div>
              <h2 className="font-display font-semibold text-h2 text-ivory mb-4"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Yeniliklerden Haberdar Olun
              </h2>
              <p className="text-muted mb-8 max-w-md mx-auto">
                Yeni yazılar, egzersiz videoları ve sağlık ipuçları için bültenimize abone olun.
              </p>
              <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-2" action="/api/newsletter" method="POST">
                <input
                  type="email"
                  name="email"
                  placeholder="E-posta adresiniz"
                  className="flex-1 px-4 py-3 rounded-xl bg-sage-dark border border-white/10 text-ivory placeholder-subtle focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 min-h-[48px]"
                  required
                  aria-label="E-posta adresiniz"
                />
                <Button type="submit" className="whitespace-nowrap" size="lg">
                  Abone Ol
                </Button>
              </form>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}