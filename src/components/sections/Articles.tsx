'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar, ArrowRight } from 'lucide-react';

interface ArticleItem {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  image: string;
}

interface ArticlesProps {
  articles: ArticleItem[];
}

export function Articles({ articles }: ArticlesProps) {
  return (
    <section
      id="yazilar"
      className="section-padding surface-deep-forest"
      aria-labelledby="articles-heading"
    >
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-10 lg:mb-12"
        >
          <div className="max-w-xl">
            <div className="flex items-center gap-4 mb-5">
              <hr className="divider h-px bg-champagne" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                Bilgilendirme
              </span>
            </div>
            <h2
              id="articles-heading"
              className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              Seçilmiş<br />
              Yazılar
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-sage-light hover:text-champagne transition-colors group mt-4 lg:mt-0"
          >
            Tüm yazılar
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        {/* Articles - Editorial layout: First article featured, others as list */}
        <div className="space-y-8 lg:space-y-12">
          {/* Featured article - larger, with image */}
          <motion.article
            key={articles[0].slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center group"
          >
            {/* Use correct aspect ratio: fizyoterapi-nedir is portrait (2:3), others landscape (3:2) */}
            <div className="relative overflow-hidden rounded-xl lg:col-span-7" style={{ aspectRatio: articles[0].slug === 'fizyoterapi-nedir' ? '2 / 3' : '3 / 2' }}>
              <div className="absolute inset-0 bg-forest" aria-hidden="true" />
              <Link href={`/blog/${articles[0].slug}`} className="block h-full overflow-hidden">
                <Image
                  src={articles[0].image}
                  alt={`Yazı görseli: ${articles[0].title}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 1023px) 100vw, 58vw"
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
                />
              </Link>
            </div>

            <div className="lg:col-span-5 self-center pt-6 lg:pt-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold bg-champagne/10 px-3 py-1">
                  {articles[0].category}
                </span>
                <time
                  dateTime={articles[0].date}
                  className="flex items-center gap-1 text-xs text-sage-light"
                >
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {format(new Date(articles[0].date), 'd MMMM yyyy', { locale: tr })}
                </time>
              </div>

              <Link href={`/blog/${articles[0].slug}`}>
                <h3 className="font-display font-semibold text-h2 lg:text-h1 text-ivory mb-4 group-hover:text-champagne transition-colors duration-300 leading-[1.1]"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {articles[0].title}
                </h3>
              </Link>

              <p className="text-sage-light leading-relaxed mb-5 text-base lg:text-lg">
                {articles[0].excerpt}
              </p>

              <Link
                href={`/blog/${articles[0].slug}`}
                className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-[0.12em] text-champagne hover:text-ivory transition-colors group"
              >
                Devamını oku
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </motion.article>

          {/* Divider */}
          <hr className="h-px bg-white/10 my-5 lg:my-8" aria-hidden="true" />

          {/* Secondary articles - horizontal list layout with images */}
          <div className="grid sm:grid-cols-2 gap-5 lg:gap-8">
            {articles.slice(1).map((article, index) => (
              <motion.article
                key={article.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: (index + 1) * 0.06 }}
                className="group relative bg-forest border border-white/10 hover:border-champagne/30 hover:shadow-[0_0_40px_rgba(212,175,55,0.08)] transition-all duration-300 ease-out overflow-hidden rounded-xl"
              >
                {/* Article image */}
                <div className="relative overflow-hidden" style={{ aspectRatio: '3 / 2' }}>
                  <div className="absolute inset-0 bg-forest" aria-hidden="true" />
                  <Link href={`/blog/${article.slug}`} className="block h-full overflow-hidden">
                    <Image
                      src={article.image}
                      alt={`Yazı görseli: ${article.title}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                      placeholder="blur"
                      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
                    />
                  </Link>
                </div>

                <div className="p-4 lg:p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold bg-champagne/10 px-3 py-1">
                      {article.category}
                    </span>
                    <time
                      dateTime={article.date}
                      className="flex items-center gap-1 text-xs text-sage-light"
                    >
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      {format(new Date(article.date), 'd MMMM yyyy', { locale: tr })}
                    </time>
                  </div>

                  <Link href={`/blog/${article.slug}`}>
                    <h3 className="font-display font-semibold text-h4 lg:text-h3 text-ivory mb-3 group-hover:text-champagne transition-colors duration-300 line-clamp-2 leading-[1.2]"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      {article.title}
                    </h3>
                  </Link>

                  <p className="text-sage-light text-sm leading-relaxed mb-5 line-clamp-2">
                    {article.excerpt}
                  </p>

                  <Link
                    href={`/blog/${article.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-champagne hover:text-ivory transition-colors group"
                  >
                    Devamını oku
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}