'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar, ArrowRight } from 'lucide-react';

const articles = [
  {
    slug: 'fizyoterapi-nedir',
    category: 'Temel Bilgiler',
    title: 'Fizyoterapi Nedir? Ne İşe Yarar?',
    excerpt: 'Fizyoterapinin tanımı, kapsamı, uygulama alanları ve hastalarına sağladığı faydalar hakkında kapsamlı bilgi.',
    date: '2025-11-15',
    readTime: '8 dk',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80',
  },
  {
    slug: 'bel-agrisi-onleme',
    category: 'Bel Ağrısı',
    title: 'Bel Ağrısını Önlemenin 7 Etkili Yolu',
    excerpt: 'Günlük yaşamda bel sağlığını koruyacak ergonomi, egzersiz ve yaşam tarzı değişiklikleri.',
    date: '2025-10-28',
    readTime: '6 dk',
    image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=1200&q=80',
  },
  {
    slug: 'spor-yaralanmalari',
    category: 'Spor Fizyoterapi',
    title: 'Spor Yaralanmalarında Hemen Ne Yapmalı?',
    excerpt: 'Akut yaralanma yönetimi, POLICE protokolü ve fizyoterapiste başvuru zamanlaması.',
    date: '2025-10-10',
    readTime: '7 dk',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80',
  },
];

export function Articles() {
  return (
    <section
      id="yazilar"
      className="section-padding surface-ivory"
      aria-labelledby="articles-heading"
    >
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 lg:mb-16"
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
              className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
            >
              Seçilmiş<br />
              Yazılar
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group mt-4 lg:mt-0"
          >
            Tüm yazılar
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        {/* Articles - Editorial layout: First article featured, others as list */}
        <div className="space-y-12 lg:space-y-16">
          {/* Featured article - larger, with image */}
          <motion.article
            key={articles[0].slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-center group"
          >
            <div className="relative aspect-[4/3] lg:aspect-[11/8] lg:col-span-7 overflow-hidden">
              <div className="absolute inset-0 bg-deep-forest/5" aria-hidden="true" />
              <Link href={`/blog/${articles[0].slug}`} className="block h-full overflow-hidden">
                <Image
                  src={articles[0].image}
                  alt=""
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 1023px) 100vw, 58vw"
                />
              </Link>
            </div>

            <div className="lg:col-span-5 self-center pt-10 lg:pt-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold bg-champagne/10 px-3 py-1">
                  {articles[0].category}
                </span>
                <time
                  dateTime={articles[0].date}
                  className="flex items-center gap-1 text-xs text-text-subtle"
                >
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {format(new Date(articles[0].date), 'd MMMM yyyy', { locale: tr })}
                </time>
              </div>

              <Link href={`/blog/${articles[0].slug}`}>
                <h3 className="font-display font-semibold text-h2 lg:text-h1 text-deep-forest mb-4 group-hover:text-champagne transition-colors duration-300 leading-[1.1]"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {articles[0].title}
                </h3>
              </Link>

              <p className="text-text-muted leading-relaxed mb-5 text-base lg:text-lg">
                {articles[0].excerpt}
              </p>

              <Link
                href={`/blog/${articles[0].slug}`}
                className="inline-flex items-center gap-1 text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group"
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
          <hr className="h-px bg-border-hairline my-6" aria-hidden="true" />

          {/* Secondary articles - horizontal list layout */}
          <div className="grid sm:grid-cols-2 gap-6 lg:gap-10">
            {articles.slice(1).map((article, index) => (
              <motion.article
                key={article.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: (index + 1) * 0.06 }}
                className="group relative p-5 lg:p-6 bg-white border border-border-hairline hover:border-champagne/30 hover:shadow-soft transition-all duration-300 ease-out"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs uppercase tracking-[0.14em] text-champagne font-semibold bg-champagne/10 px-3 py-1">
                    {article.category}
                  </span>
                  <time
                    dateTime={article.date}
                    className="flex items-center gap-1 text-xs text-text-subtle"
                  >
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {format(new Date(article.date), 'd MMMM yyyy', { locale: tr })}
                  </time>
                </div>

                <Link href={`/blog/${article.slug}`}>
                  <h3 className="font-display font-semibold text-h4 lg:text-h3 text-deep-forest mb-3 group-hover:text-champagne transition-colors duration-300 line-clamp-2 leading-[1.2]"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    {article.title}
                  </h3>
                </Link>

                <p className="text-text-muted text-sm leading-relaxed mb-5 line-clamp-2">
                  {article.excerpt}
                </p>

                <Link
                  href={`/blog/${article.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group"
                >
                  Devamını oku
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}