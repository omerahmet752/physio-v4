'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Shield, CreditCard, HelpCircle, Sparkles, ArrowRight, ChevronDown } from 'lucide-react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import { motion } from 'framer-motion';

interface PricingTier {
  id: string;
  name: string;
  description: string;
  badge?: string;
  featured?: boolean;
  features: string[];
}

const tiers: PricingTier[] = [
  {
    id: 'initial-evaluation',
    name: 'İlk Değerlendirme',
    description: 'Kapsamlı öykü alma, fizikal muayene ve hareket analizi ile bireysel tedavi planı.',
    features: [
      'Detaylı anamnez ve fizikal muayene',
      'Fonksiyonel hareket ve güç testleri',
      'Kişiye özel tedavi planı ve hedef belirleme',
      'Evde uygulanabilir başlangıç egzersiz programı',
      'Mevcut rapor ve görüntüleme incelemesi (varsa)',
    ],
  },
  {
    id: 'package-short',
    name: 'Kısa Vadeli Paket',
    description: 'Aktif iyileşme süreci için yapılandırılmış seans planı.',
    badge: 'Başlangıç',
    features: [
      'Bireysel terapötik seanslar',
      'Manuel terapi + egzersiz kombinasyonu',
      'Kişiselleştirilmiş ev egzersiz programı',
      'Seans arası kısa mesaj desteği',
      'İlerleme takibi',
    ],
  },
  {
    id: 'package-standard',
    name: 'Standart Rehabilitasyon Paketi',
    description: 'Ameliyat sonrası ve kronik durumlarda yaygın tercih edilen kapsamlı paket.',
    badge: 'En Çok Tercih Edilen',
    featured: true,
    features: [
      'Bireysel terapötik seanslar',
      'Manuel terapi + gelişmiş egzersizler',
      'Periyodik yeniden değerlendirme ve program güncellemesi',
      'Video egzersiz kütüphanesi erişimi',
      'Seans arası WhatsApp/iMessage desteği',
      'Öncelikli randevu hakkı',
    ],
  },
  {
    id: 'package-extended',
    name: 'Uzun Vadeli Rehabilitasyon Paketi',
    description: 'Kronik ve çoklu sorunlu vaka takibi için genişletilmiş paket.',
    badge: 'Kapsamlı',
    features: [
      'Bireysel terapötik seanslar',
      'Gelişmiş manuel terapi teknikleri',
      'Özel ev programı ve video egzersiz desteği',
      'Düzenli ilerleme raporu ve yeniden değerlendirme',
      'Öncelikli randevu ve esnek saat seçeneği',
      'Aile/danışman desteği (isteğe bağlı)',
    ],
  },
];

const faqs = [
  {
    id: 'pricing-model',
    question: 'Fiyatlandırma nasıl belirlenir?',
    answer: 'Fiyatlar; değerlendirme sonucu belirlenen tedavi planının kapsamına, seans sayısına ve süresine göre şeffaf bir şekilde paylaşılır. Gizli ek maliyet yoktur.',
  },
  {
    id: 'insurance-coverage',
    question: 'Sigorta / SSI kapsamında mı?',
    answer: 'Klinigimiz SGK ve çeşitli özel sigorta şirketleriyle anlaşmalı fizyoterapi hizmeti sunmaktadır. Sigortanızın kapsamı, muayene raporu süreci ve ödeme detayları için randevu sırasında bilgilendirme yapılır.',
  },
  {
    id: 'evaluation-required',
    question: 'İlk değerlendirme şart mı?',
    answer: 'Evet. Güvenli ve etkili tedavi için kapsamlı bir başlangıç değerlendirmesi zorunludur. Değerlendirme sonucunda tedavi ihtiyacı duyulmazsa, süreç ve alternatifler paylaşılır.',
  },
  {
    id: 'package-validity',
    question: 'Paketlerin kullanım süresi var mı?',
    answer: 'Paketler satın alma tarihinden itibaren belirli bir süre (genellikle 6 ay) içinde kullanılabilir. Detaylar sözleşme aşamasında paylaşılır.',
  },
  {
    id: 'cancellation',
    question: 'Randevu iptal / erteleme şartları?',
    answer: 'Seans en az 24 saat öncesine kadar ücretsiz iptal/erteleme yapılabilir. Daha kısa süreli bildirimde veya gelinmeyen seanslarda seans hakkı kullanılmış sayılır.',
  },
  {
    id: 'payment-methods',
    question: 'Hangi ödeme yöntemleri kabul ediliyor?',
    answer: 'Nakit, kredi kartı ve banka kartı ile ödeme yapılabilir. Taksit seçenekleri paket kapsamına göre değerlendirilir.',
  },
];

export function Pricing() {
  return (
    <section className="section-padding surface-deep-forest" aria-labelledby="pricing-heading">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-12 lg:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne/10 text-champagne font-medium text-sm mb-5">
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            Şeffaf Fiyatlandırma
          </div>
          <h2 id="pricing-heading" className="font-display font-semibold text-display-sm lg:text-display text-ivory mb-4 leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Fiyatlandırma<br />
            ve Paketler
          </h2>
          <p className="text-sage-light text-lg leading-relaxed max-w-2xl mx-auto">
            Tedavi ihtiyacınıza göre şekillenen, şeffaf ve sürpriz maliyet içermeyen paketler.
            İlk değerlendirmeden sonra size en uygun planı birlikte belirleriz.
          </p>
        </motion.div>

        {/* İlk Değerlendirme - Featured Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="mb-10 lg:mb-12"
        >
          <Card variant="elevated" padding="lg" className="border-2 border-champagne shadow-[0_0_40px_rgba(212,175,55,0.12)] bg-forest">
            <div className="grid lg:grid-cols-4 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-1">
                <div className="w-14 h-14 rounded-2xl bg-champagne/10 text-champagne flex items-center justify-center mb-4">
                  <CreditCard className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="font-display font-semibold text-h2 text-ivory mb-3"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {tiers[0].name}
                </h3>
                <p className="text-sage-light leading-relaxed">
                  Kapsamlı anamnez, fizikal muayene ve hareket analizi ile bireysel tedavi planınız oluşturulur.
                </p>
              </div>
              <div className="lg:col-span-1 text-center border-l border-white/10 pl-6 lg:pl-0">
                <div className="flex items-center justify-center gap-2 mb-2 text-sage-light">
                  <span className="font-medium">Ücret için değerlendirme sonrası bilgi verilir</span>
                </div>
              </div>
              <div className="lg:col-span-1">
                <ul className="space-y-3" role="list">
                  {tiers[0].features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 bg-champagne/10">
                        <Check className="h-3.5 w-3.5 text-champagne" />
                      </span>
                      <span className="text-sage-light leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-1 flex flex-col justify-start">
                <Link href="/randevu">
                  <Button
                    size="lg"
                    variant="primary"
                    className="w-full justify-center"
                    icon={<ArrowRight className="h-4 w-4" />}
                    iconPosition="right"
                  >
                    Değerlendirme İçin Randevu Al
                  </Button>
                </Link>
                <p className="text-xs text-sage-light text-center mt-3">
                  Değerlendirme sonrası size en uygun paketi öneririz
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Seans Paketleri Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          className="mb-12 lg:mb-14"
        >
          <h3 className="text-center font-display font-semibold text-h2 text-ivory mb-8"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Seans Paketleri
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tiers.slice(1).map((tier, index) => (
              <PricingCard key={tier.id} tier={tier} index={index} />
            ))}
          </div>
        </motion.div>

        {/* Sigorta Bilgilendirme - Generic */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
          className="mb-12 lg:mb-14"
        >
          <Card variant="outlined" padding="lg" className="bg-forest border-white/10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-champagne/10 text-champagne mb-4">
                <Shield className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-display font-semibold text-h2 text-ivory"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Sigorta ve Kurumsal Anlaşmalar
              </h3>
              <p className="text-sage-light mt-3 max-w-2xl mx-auto">
                Klinigimiz SGK ve belirli özel sigorta kurumlarıyla fizyoterapi hizmeti anlaşması kapsamında çalışmaktadır.
                Sigortanızın kapsamı, muayene raporu süreci ve ödeme detayları bireysel olarak değerlendirilir.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Kamu Kurumları - Generic */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="h-5 w-5 text-champagne" aria-hidden="true" />
                  <h4 className="font-display font-semibold text-h4 text-ivory"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Kamu Kurumları
                  </h4>
                </div>
                <ul className="space-y-3" role="list">
                  <li className="flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-forest">
                    <Check className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" />
                    <div className="min-w-0">
                      <div className="font-medium text-ivory">SGK (Sosyal Güvenlik Kurumu)</div>
                      <div className="text-xs text-sage-light mt-0.5">Sağlık raporu ile fizyoterapi hakkı</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-forest">
                    <Check className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" />
                    <div className="min-w-0">
                      <div className="font-medium text-ivory">Bağ-Kur / Emekli Sandığı</div>
                      <div className="text-xs text-sage-light mt-0.5">Muayene raporu ile fizyoterapi desteği</div>
                    </div>
                  </li>
                </ul>
                <p className="text-xs text-sage-light mt-4">
                  Diğer kamu kurumları için detaylı bilgi ve başvuru süreci randevu sırasında paylaşılır.
                </p>
              </div>

              {/* Özel Sigorta - Generic */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-champagne" aria-hidden="true" />
                  <h4 className="font-display font-semibold text-h4 text-ivory"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Özel Sigorta Şirketleri
                  </h4>
                </div>
                <p className="text-sage-light text-sm mb-4">
                  Klinigimiz başlıca özel sigorta şirketleri (Anadolu, Axa, Groupama, Mapfre, Allianz, Türk Sigorta vb.)
                  ile anlaşmalı fizyoterapi hizmeti sunabilmektedir.
                </p>
                <ul className="space-y-2" role="list">
                  {[
                    'Anadolu Sigorta',
                    'Axa Sigorta',
                    'Groupama Sigorta',
                    'Mapfre Genel Sigorta',
                    'Allianz Sigorta',
                    'Türk Sigorta',
                  ].map((name) => (
                    <li key={name} className="flex items-center gap-2 text-sm text-sage-light">
                      <Check className="h-4 w-4 flex-shrink-0 text-champagne" />
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-sage-light mt-3">
                  Liste sınırlı değildir. Sigortanız listede yoksa bile iletişime geçin — kapsam kontrolü yapalım.
                </p>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
              className="mt-6 flex items-start gap-3 p-4 rounded-xl border border-champagne/20 bg-champagne/5"
            >
              <HelpCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-sage-light">
                Her sigorta şirketinin kabul kriteri, seans sayısı limiti ve ödeme oranı farklıdır.
                Sigortanızın kapsamını öğrenmek ve muayene raporu sürecinde yönlendirme almak için
                <Link href="/randevu" className="text-champagne underline hover:text-ivory">
                  randevu talebinizi
                </Link>
                iletmeniz yeterli.
              </p>
            </motion.div>
          </Card>
        </motion.div>

        {/* SSS */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.25 }}
          className="mb-12 lg:mb-14"
        >
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-champagne/10 text-champagne mb-4">
              <HelpCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="font-display font-semibold text-h2 text-ivory"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Sıkça Sorulan Sorular
            </h3>
            <p className="text-sage-light mt-3 max-w-2xl mx-auto">
              Fiyatlandırma, sigorta ve seans süreçleri hakkında merak ettiğiniz konular.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3" role="list" aria-label="Fiyatlandırma hakkında sık sorulan sorular">
            {faqs.map((faq) => (
              <FAQItem key={faq.id} question={faq.question} answer={faq.answer} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
            className="text-center mt-8"
          >
            <Link href="/randevu">
              <Button size="lg" icon={<Sparkles className="h-5 w-5" />} className="w-full sm:w-auto">
                Randevu Al
              </Button>
            </Link>
            <p className="text-sm text-sage-light mt-4 flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-champagne" aria-hidden="true" />
              <span>İlk değerlendirmede tüm sorularınızı yanıtlıyoruz</span>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function PricingCard({ tier, index }: { tier: PricingTier; index: number }) {
  const isFeatured = Boolean(tier.featured);

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: index * 0.1 }}
    >
      <Card
        variant={isFeatured ? 'elevated' : 'default'}
        padding="lg"
        hover
        className={`h-full flex flex-col relative bg-forest border border-white/10 ${isFeatured ? 'border-2 border-champagne shadow-[0_0_40px_rgba(212,175,55,0.12)]' : ''}`}
      >
        {isFeatured && tier.badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-deep-forest bg-champagne">
            {tier.badge}
          </div>
        )}
        {!isFeatured && tier.badge && (
          <span className="self-start mb-4 px-3 py-1 rounded-full text-xs font-medium bg-champagne/10 text-champagne">
            {tier.badge}
          </span>
        )}

        <div className="flex-1 flex flex-col">
          <h3 className="font-display font-semibold text-h3 text-ivory mb-2"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            {tier.name}
          </h3>
          <p className="text-sage-light mb-6 leading-relaxed">{tier.description}</p>

          <div className="mb-6 p-4 rounded-xl bg-deep-forest border border-white/10 text-center">
            <p className="text-sage-light text-sm">Fiyat ve seans detayları</p>
            <p className="font-semibold text-ivory mt-1">Değerlendirme sonrası paylaşılır</p>
          </div>

          <ul className="space-y-3 mb-8 flex-1">
            {tier.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 bg-champagne/10">
                  <Check className="h-3.5 w-3.5 text-champagne" />
                </span>
                <span className="text-sage-light leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>

          <Link href="/randevu">
            <Button
              variant={isFeatured ? 'primary' : 'outline'}
              size="lg"
              className="w-full justify-center"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
            >
              Detay ve Randevu
            </Button>
          </Link>
        </div>
      </Card>
    </motion.article>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <details className="group bg-forest border border-white/10 rounded-xl overflow-hidden">
      <summary
        className="flex items-center justify-between w-full p-5 text-left cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest transition-colors hover:bg-forest-light"
        aria-expanded={isOpen}
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
      >
        <span className="text-base font-semibold text-ivory pr-8">{question}</span>
        <div className={`flex-shrink-0 w-6 h-6 text-champagne transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'}`} aria-hidden="true">
          <ChevronDown className="h-6 w-6" />
        </div>
      </summary>

      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-5">
          <div className="pt-3 border-t border-white/10">
            <p className="text-sage-light leading-relaxed">{answer}</p>
          </div>
        </div>
      </motion.div>
    </details>
  );
}

export default Pricing;