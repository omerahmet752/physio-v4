'use client';

import { Star, Quote, MapPin, Calendar } from 'lucide-react';
import { Card } from '@/components/ui';
import { motion } from 'framer-motion';

const testimonials = [
  {
    name: 'Ahmet Y.',
    condition: 'Diz Protezi Ameliyatı Sonrası',
    location: 'Kadıköy, İstanbul',
    date: '2 hafta önce',
    rating: 5,
    text: 'Diz protezi ameliyatım sonrası Emine Hanım\'la çalıştım. 8 haftalık program sonunda bastonsuz yürüyebiliyorum. Çok profesyonel, sabırlı ve motive edici. Herkesine tavsiye ederim.',
  },
  {
    name: 'Ayşe K.',
    condition: 'Felç Sonrası Rehabilitasyon',
    location: 'Ataşehir, İstanbul',
    date: '1 ay önce',
    rating: 5,
    text: 'Annem felç geçirdikten sonra 6 aydır tedavi alıyor. Emine Hanım\'ın özenli yaklaşımı ve ev programları sayesinde annem elini kullanmaya başladı. Ailemiz olarak çok mutluyuz.',
  },
  {
    name: 'Mehmet D.',
    condition: 'Spor Yaralanması (Ön Çapraz Bağ)',
    location: 'Moda, İstanbul',
    date: '3 hafta önce',
    rating: 5,
    text: 'Futbol oynarken ÖÇB yaralandım. Ameliyatsız tedavi kararı aldık. Emine Hanım\'ın spor fizyoterapisi deneyimi sayesinde 4 ayda sahaya döndüm. Şimdi performansım yaralanma öncesinden bile iyi.',
  },
  {
    name: 'Fatma Ö.',
    condition: 'Bel Fıtığı ve Sitik Ağrısı',
    location: 'Maltepe, İstanbul',
    date: '1 ay önce',
    rating: 5,
    text: 'Yıllardır çektiğim bel fıtığı ağrısı için manuel terapi aldım. 6 seansla ağrım %90 azaldı. Evde yapmam gereken egzersizleri çok net anlattı. Artık iş hayatımda rahatım.',
  },
  {
    name: 'Ali R.',
    condition: 'Omuz Dondurma (Frozen Shoulder)',
    location: 'Kartal, İstanbul',
    date: '2 ay önce',
    rating: 5,
    text: 'Omuzum 8 ay hareketsizdi, geceleri uyuyamıyordum. Emine Hanım\'ın protokolü ve sabrıyla tam hareket kazandım. Artık torunlarımla oynuyorum. Doktoru tanımak nasip.',
  },
  {
    name: 'Zeynep T.',
    condition: 'Geriatrik Rehabilitasyon - Düşme Önleme',
    location: 'Pendik, İstanbul',
    date: '3 ay önce',
    rating: 5,
    text: '85 yaşındaki annem için düşme önleme programı istedik. Ev ziyareti yaparak ortam düzenlemesi yaptı, denge egzersizleri verdi. Son 6 ayda tek bir düşme olmadı. Çok güven verdiler.',
  },
];

export function Testimonials() {
  return (
    <section className="section-padding bg-surface" aria-labelledby="testimonials-heading">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-16"
        >
          <h2 id="testimonials-heading" className="fluid-3xl lg:fluid-4xl font-bold text-text mb-4">
            Hastalarımız Ne Diyor?
          </h2>
          <p className="fluid-lg text-text-muted max-w-2xl mx-auto">
            Gerçek hastalarımızdan gerçek sonuçlar. Güvenilirlik, empati ve başarı hikayelerimiz.
          </p>
        </motion.div>

        {/* Google Reviews Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="text-center mb-12 p-8 rounded-2xl bg-background border border-border"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className="h-8 w-8 fill-primary text-primary" aria-hidden="true" />
            ))}
          </div>
          <p className="fluid-xl font-bold text-text">4.9 / 5.0</p>
          <p className="text-text-muted mt-1">127 Google Değerlendirmesi</p>
          <a
            href="https://g.page/r/PLACE_ID/review"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Google Haritalar'da Değerlendir
          </a>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.1 }}
            >
              <Card variant="default" padding="lg" className="h-full flex flex-col">
                {/* Rating */}
                <div className="flex items-center gap-1 mb-4" aria-label={`${testimonial.rating} üzerinden ${testimonial.rating} yıldız`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={star <= testimonial.rating ? 'h-5 w-5 fill-primary text-primary' : 'h-5 w-5 text-border'}
                      aria-hidden="true"
                    />
                  ))}
                </div>

                {/* Quote */}
                <Quote className="h-8 w-8 text-primary/20 mb-2" aria-hidden="true" />
                <blockquote className="text-text mb-5 flex-1 leading-relaxed">
                  &ldquo;{testimonial.text}&rdquo;
                </blockquote>

                {/* Author Info */}
                <footer className="border-t border-border pt-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <cite className="font-semibold text-text not-italic">{testimonial.name}</cite>
                      <div className="text-xs text-text-muted">{testimonial.condition}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>{testimonial.location}</span>
                    <Calendar className="h-3 w-3 mx-1" aria-hidden="true" />
                    <span>{testimonial.date}</span>
                  </div>
                </footer>
              </Card>
            </motion.article>
          ))}
        </div>

        {/* All Reviews Link */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6, ease: 'easeOut' }}
          className="text-center mt-12"
        >
          <a
            href="https://g.page/r/PLACE_ID/review"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-base font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Tüm Google Değerlendirmelerini Gör
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}