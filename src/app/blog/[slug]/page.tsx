import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Calendar, Clock, Tag, ArrowLeft } from 'lucide-react';
import { getAllBlogPosts, getBlogPostBySlug, compileMDXSource, mdxComponents } from '@/lib/mdx';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { formatDate } from '@/lib/utils';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { clinic, getSiteUrl } from '@/lib/clinic';
import { ShareButtonClient } from '@/components/blog/ShareButtonClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return { title: 'Yazı Bulunamadı' };
  }

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: `${post.title} | ${clinic.clinicName}`,
      description: post.description,
      images: post.image ? [post.image] : [],
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: post.image ? [post.image] : [],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const allPosts = getAllBlogPosts();
  const currentIndex = allPosts.findIndex((p) => p.slug === slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;

  const postUrl = `${getSiteUrl()}/blog/${slug}`;

  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        <article>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="surface-forest border-b border-white/5">
            <div className="container-custom">
              <ol className="flex items-center gap-2 py-4 text-sm text-muted">
                <li>
                  <Link href="/" className="hover:text-champagne transition-colors">Ana Sayfa</Link>
                </li>
                <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
                <li>
                  <Link href="/blog" className="hover:text-champagne transition-colors">Blog</Link>
                </li>
                <li aria-hidden="true"><ChevronRight className="h-4 w-4" /></li>
                <li className="text-ivory font-medium max-w-xs truncate" aria-current="page">{post.title}</li>
              </ol>
            </div>
          </nav>

          {/* Hero - Editorial */}
          <header className="surface-deep-forest pt-14 pb-16 lg:pt-20 lg:pb-24" aria-labelledby="post-title">
            <div className="container-custom">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted mb-6">
                  <Link
                    href="/blog"
                    className="flex items-center gap-1 px-3 py-1 rounded-full bg-sage-dark border border-white/10 hover:border-champagne/40 hover:text-champagne transition-colors"
                  >
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    {post.category}
                  </Link>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDate(post.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {post.readingTime}
                  </span>
                </div>

                <h1
                  id="post-title"
                  className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  {post.title}
                </h1>
                <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl mb-8">
                  {post.description}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-ivory">{post.author}</p>
                      <p className="text-xs text-subtle">Fizyoterapist</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <ShareButtonClient title={post.title} url={postUrl} />
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Featured Image - use correct aspect ratio: fizyoterapi-nedir is portrait (2:3), others landscape (16:9) */}
          {post.image && (
            <div className="container-custom -mt-12 mb-12 lg:-mt-16 lg:mb-16">
              <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden surface-sage-dark border border-white/10" style={{ aspectRatio: post.slug === 'fizyoterapi-nedir' ? '2 / 3' : '16 / 9' }}>
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="w-full h-full object-cover object-center"
                  sizes="(max-width: 1023px) 100vw, 720px"
                  priority={false}
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
                />
              </div>
            </div>
          )}

          {/* Content */}
          <div className="surface-forest pb-16 lg:pb-24">
            <div className="container-custom">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
                <div className="lg:col-span-8">
                  {/* MDX Content with prose styling */}
                  <div className="prose prose-lg prose-invert max-w-none text-muted [&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-ivory [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-ivory [&_blockquote]:border-champagne/40 [&_blockquote]:bg-champagne/5 [&_code]:bg-sage-dark [&_pre]:bg-deep-forest [&_pre]:text-ivory [&_table]:w-full [&_th]:font-semibold [&_th]:text-ivory [&_td]:text-muted">
                    <MDXRemote
                      source={post.content}
                      options={{
                        parseFrontmatter: true,
                        mdxOptions: {
                          remarkPlugins: [remarkGfm],
                        },
                      }}
                      components={{
                        ...mdxComponents,
                        img: (props: any) => (
                          <figure className="my-8">
                            <Image
                              className="rounded-xl w-full h-auto"
                              {...props}
                              onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                                e.currentTarget.src = '/blog/placeholder.svg';
                                e.currentTarget.onerror = null;
                              }}
                              alt={props.alt || ''}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 80vw"
                              style={{ objectFit: 'cover' }}
                            />
                            {props.alt && <figcaption className="text-caption text-subtle text-center mt-2">{props.alt}</figcaption>}
                          </figure>
                        ),
                      }}
                    />
                  </div>

                  {/* Prev/Next Navigation */}
                  {(prevPost || nextPost) && (
                    <nav className="mt-16 lg:mt-24 pt-8 border-t border-white/10" aria-label="Yazı navigasyonu">
                      <div className="grid sm:grid-cols-2 gap-4">
                        {prevPost && (
                          <Link
                            href={`/blog/${prevPost.slug}`}
                            className="group flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-sage-dark hover:border-champagne/40 transition-colors"
                          >
                            <ArrowLeft className="h-5 w-5 text-champagne group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
                            <div>
                              <p className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold">Önceki yazı</p>
                              <p className="font-medium text-ivory line-clamp-1">{prevPost.title}</p>
                            </div>
                          </Link>
                        )}
                        {nextPost && (
                          <Link
                            href={`/blog/${nextPost.slug}`}
                            className="group flex items-center justify-end gap-3 p-4 rounded-xl border border-white/10 bg-sage-dark hover:border-champagne/40 transition-colors"
                          >
                            <div className="text-right">
                              <p className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold">Sonraki yazı</p>
                              <p className="font-medium text-ivory line-clamp-1">{nextPost.title}</p>
                            </div>
                            <ChevronRight className="h-5 w-5 text-champagne group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </nav>
                  )}

                  {/* CTA */}
                  <section className="mt-16 lg:mt-24 surface-forest rounded-2xl p-8 lg:p-12 text-on-forest text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-forest-light/20 to-forest/20" aria-hidden="true" />
                    <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
                    <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
                    <div className="relative z-10">
                      <h2 className="font-display font-semibold text-h2 mb-4"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        Sorularınız mı var?
                      </h2>
                      <p className="mb-8 max-w-md mx-auto text-on-forest/80">
                        Yazı ile ilgili sorularınız için veya kişisel durumunuz için fizyoterapi değerlendirmesi alın.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link href="/randevu" className="inline-flex items-center justify-center px-7 py-4 bg-champagne text-warning-foreground font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[52px]">
                          Randevu Alın
                        </Link>
                        <Link href="/blog" className="inline-flex items-center justify-center px-7 py-4 border-2 border-on-forest/40 rounded-xl font-semibold hover:bg-on-forest/10 transition-colors min-h-[52px]">
                          Tüm Yazılar
                        </Link>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4">
                  <div className="sticky top-24 space-y-6">
                    {/* Author Card */}
                    <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                      <div className="flex items-center gap-4 mb-5">
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-ivory">{post.author}</p>
                          <p className="text-sm text-subtle">Fizyoterapist</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted mb-5">
                        Fizyoterapi ve rehabilitasyon alanında yılların deneyimi. Hasta odaklı yaklaşımla fonksiyonel kazanıma odaklanır.
                      </p>
                      <Link
                        href="/randevu"
                        className="inline-flex items-center justify-center w-full px-4 py-3 bg-champagne text-warning-foreground font-medium rounded-xl hover:bg-champagne-light transition-colors min-h-[48px]"
                      >
                        Randevu Al
                      </Link>
                    </div>

                    {/* Tags */}
                    <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                      <h3 className="font-display font-semibold text-h4 text-ivory mb-4"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        Etiketler
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                          <Link
                            key={tag}
                            href={`/blog?tag=${tag}`}
                            className="px-3 py-1.5 rounded-full bg-sage-dark border border-white/10 text-sm text-muted hover:border-champagne/40 hover:text-champagne transition-colors"
                          >
                            {tag}
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Related Posts */}
                    {allPosts.length > 1 && (
                      <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                        <h3 className="font-display font-semibold text-h4 text-ivory mb-5"
                            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                          İlgili Yazılar
                        </h3>
                        <ul className="space-y-4">
                          {allPosts
                            .filter((p) => p.slug !== slug)
                            .slice(0, 3)
                            .map((related) => (
                              <li key={related.slug}>
                                <Link
                                  href={`/blog/${related.slug}`}
                                  className="group flex gap-3 hover:text-champagne transition-colors"
                                >
                                  <div className="w-16 h-16 rounded-lg bg-deep-forest border border-white/10 flex-shrink-0 overflow-hidden">
                                    {related.image ? (
                                      <Image
                                        src={related.image}
                                        alt=""
                                        fill
                                        className="object-cover"
                                        sizes="64px"
                                        placeholder="blur"
                                        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-primary/20" aria-hidden="true">
                                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm text-ivory group-hover:text-champagne line-clamp-2">{related.title}</p>
                                    <p className="text-xs text-subtle mt-0.5">{formatDate(related.date)} · {related.readingTime}</p>
                                  </div>
                                </Link>
                              </li>
                            ))}
                        </ul>
                      </div>
                    )}

                    {/* KVKK notice */}
                    <p className="text-xs text-subtle text-center">
                      Formu doldurarak{' '}
                      <Link href="/kvkk" className="text-champagne underline underline-offset-2 hover:text-champagne-light">
                        KVKK Aydınlatma Metni
                      </Link>
                      {' '}ni okuduğunuzu ve verilerinizin işlenmesini onayladığınızı kabul etmiş olursunuz.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}