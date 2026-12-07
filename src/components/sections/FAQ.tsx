'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { gsap, prefersReducedMotion, createRevealFrom, ScrollTrigger } from '@/lib/gsap';

// Client-side check for contact publishing (NEXT_PUBLIC_ prefix makes it available in client bundle)
const showContact = isContactPublishable(clinic.location.verified);

const faqs = [
  {
    question: 'İlk randevuda ne olur? Ne getirmeliyim?',
    answer: 'İlk randevunuzda kapsamlı bir değerlendirme yapılır: öykü alma, fiziksel muayene, hareket analizi ve hedef belirleme. Yanınıza varsa önceki MR, röntgen, ameliyat raporları, ilaç listesi ve rahat spor kıyafeti getirin.',
  },
  {
    question: 'Tedavi süreci nasıl işler? Kaç seans gerekir?',
    answer: 'Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Değerlendirme sonrası size özel protokol ve tahmini süreç paylaşılır. Her seans genel olarak 45-60 dakika sürer.',
  },
  {
    question: 'Sosyal Güvenlik Kurumu (SGK) ve özel sigorta kapsamında mı?',
    answer: 'SGK ve özel sigorta kapsamındaki fizyoterapi hizmetleri için muayene raporu süreci gereklidir. Kapsamınızı ve uygunluk durumunu öğrenmek için iletişim sayfasından bize ulaşabilirsiniz.',
  },
  {
    question: 'Randevumu nasıl iptal / erteleyebilirim?',
    answer: 'Randevunuzdan en az 24 saat önce iptal/erteleme yaparsanız ücret alınmaz. 24 saatten az kalan bildirimlerde veya gelinmeyen seanslarda seans hakkı kullanılmış sayılır. Online sistemden, WhatsApp\'tan veya telefonla işlem yapabilirsiniz.',
  },
  {
    question: 'Ev egzersiz programı verilir mi?',
    answer: clinic.policy.homeProgramProvided
      ? 'Evet, her hastamıza özel ev egzersiz programı hazırlanır. Seanslar arası süreklilik için kritiktir.'
      : 'Değerlendirme sonrası size özel ev egzersiz önerileri seans içinde aktarılır. Yazılı program dağıtımı şu an aktif değil; bu konuda bilgi almak için iletişime geçebilirsiniz.',
  },
  {
    question: 'Acil durum / ani ağrı şikayetinde ne yapmalıyım?',
    answer: 'Acil ve hayatı tehdit eden durumlarda (nefes darlığı, göğüs ağrısı, aniden başlayan şiddetli nörolojik bulgular vb.) mutlaka 112 Acil Sağlık Hattı\'nı arayın. Klinikimiz acil servis değil; fizyoterapi ve rehabilitasyon klinidir. Ağrı ve şikayetleriniz için randevu oluşturarak klinik çalışma saatleri içinde değerlendirme talep edebilirsiniz.',
  },
  {
    question: 'Online / video konsültasyon (tele-rehabilitasyon) yapıyor musunuz?',
    answer: clinic.policy.telehealthAvailable
      ? 'Evet, tele-rehabilitasyon hizmeti sunuyoruz. İlk değerlendirme şahsen yapılmalıdır; takip seansları, ev programı kontrolü ve danışmanlık video konferans ile gerçekleştirilebilir.'
      : 'Şu an tele-rehabilitasyon hizmeti sunmuyoruz. Tüm seanslar klinikte, yüz yüze gerçekleştirilir. Bu hizmetin aktif olup olmadığını iletişim sayfasından öğrenebilirsiniz.',
  },
  {
    question: 'Klinik nerede? Park yeri var mı?',
    answer: showContact
      ? `Klinigimiz ${clinic.location.full}. Binada ve çevresinde park imkânı bulunmaktadır. Detaylı konum, yol tarifi ve ulaşım alternatifleri için iletişime geçebilirsiniz.`
      : 'Klinik adresi ve ulaşım bilgileri doğrulama tamamlandığında yayınlanacaktır. Online randevu sistemini kullanarak iletişime geçebilirsiniz.',
  },
];

export function FAQ() {
  const faqContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Staggered entry animation for FAQ items on scroll
      const items = faqContainerRef.current?.querySelectorAll('[data-faq-item]');
      if (items?.length) {
        items.forEach((item, index) => {
          createRevealFrom(
            item,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power3.out',
              delay: index * 0.08,
              scrollTrigger: {
                trigger: faqContainerRef.current,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }

      // Header reveal
      const header = document.querySelector('[data-faq-header]');
      if (header) {
        createRevealFrom(
          header,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: header,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // CTA reveal
      const cta = document.querySelector('[data-faq-cta]');
      if (cta) {
        createRevealFrom(
          cta,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            delay: 0.2,
            scrollTrigger: {
              trigger: cta,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="sss"
      className="section-padding surface-deep-forest"
      aria-labelledby="faq-heading"
      data-scroll-reveal
    >
      <div className="container-custom">
        {/* Header */}
        <div
          data-faq-header
          data-reveal
          className="max-w-2xl mb-10 lg:mb-12"
        >
          <div className="flex items-center gap-4 mb-5">
            <hr className="divider h-px bg-champagne" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
              Sık Sorulanlar
            </span>
          </div>
          <h2
            id="faq-heading"
            className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02]"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            Sık Sorulan<br />
            Sorular
          </h2>
        </div>

        <div ref={faqContainerRef} className="max-w-3xl mx-auto">
          <div className="space-y-2.5">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                data-faq-item
                data-reveal
                className="bg-forest border border-white/10 overflow-hidden"
              >
                <FAQItem question={faq.question} answer={faq.answer} />
              </div>
            ))}
          </div>

          {/* Contact CTA */}
          <div
            data-faq-cta
            data-reveal
            className="text-center mt-8 lg:mt-10 pt-8 lg:pt-10 border-t border-white/10"
          >
            <h3 className="font-display font-semibold text-h3 text-ivory mb-3"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Sorunuz Cevaplanmadı mı?
            </h3>
            <p className="text-sage-light mb-5">
              WhatsApp, telefon veya e-posta ile bize ulaşın. En kısa sürede size dönelim.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="/iletisim"
                className="inline-flex items-center justify-center px-8 py-4 bg-champagne text-deep-forest text-xs font-semibold uppercase tracking-[0.16em] min-h-[48px] hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne transition-colors duration-300 ease-out"
              >
                İletişim Sayfası
              </a>
              <a
                href="/randevu"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-champagne text-champagne text-xs font-semibold uppercase tracking-[0.16em] min-h-[48px] hover:bg-champagne hover:text-deep-forest transition-all duration-300 ease-out"
              >
                Randevu Al
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * FAQItem — Button-based accordion (not <details>/<summary>).
 *
 * ROOT CAUSE (V10 bug): the previous implementation used a native <details>
 * element combined with `e.preventDefault()` in the summary click handler AND
 * a Framer Motion height animation inside it. The <details> element's own
 * open/close behaviour fought the manual state, and the animated content was
 * mounted inside a closed <details> — so the answer was rendered in the DOM
 * but never visually revealed on real devices.
 *
 * FIX: use a plain <button> with `aria-expanded` / `aria-controls` and drive
 * the answer panel entirely with Framer Motion's height animation. The answer
 * is always present in the DOM when open, and the panel has `overflow-hidden`
 * so it never leaks outside the accordion.
 */
function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const answerId = `faq-answer-${question.slice(0, 20).replace(/\s+/g, '-')}`;
  const answerRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  // Framer Motion height animation for smooth accordion
  return (
    <div className="faq-item">
      <h3>
        <button
          type="button"
          className={cn(
            'flex items-center justify-between w-full px-6 py-4 text-left',
            'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-deep-forest',
            'transition-colors hover:bg-forest-light'
          )}
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={toggle}
        >
          <span className="font-medium text-ivory pr-6 text-base lg:text-lg leading-snug">
            {question}
          </span>
          <span
            className={cn(
              'flex-shrink-0 w-8 h-8 rounded-full border border-champagne/40 flex items-center justify-center text-champagne transition-transform duration-300 ease-out',
              isOpen && 'rotate-45'
            )}
            aria-hidden="true"
          >
            <Plus className="h-4 w-4" />
          </span>
        </button>
      </h3>

      {/* Framer Motion animated panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={answerId}
            role="region"
            ref={answerRef}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-4">
              <div className="pt-3 border-t border-white/10">
                <p className="text-sage-light leading-relaxed text-base">{answer}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}