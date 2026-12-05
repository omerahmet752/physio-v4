'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clinic } from '@/lib/clinic';

// Client-side check for contact publishing (NEXT_PUBLIC_ prefix makes it available in client bundle)
const showContact = process.env.NEXT_PUBLIC_PUBLISH_CONTACT === '1';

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
    answer: 'Evet, klinigimiz SGK ve çeşitli özel sigorta şirketleriyle anlaşmalı fizyoterapi hizmeti sunmaktadır. Sigortanızın kapsamı, muayene raporu süreci ve detaylar bireysel olarak değerlendirilir. Bilgi almak için bize ulaşabilirsiniz.',
  },
  {
    question: 'Randevumu nasıl iptal / erteleyebilirim?',
    answer: 'Randevunuzdan en az 24 saat önce iptal/erteleme yaparsanız ücret alınmaz. 24 saatten az kalan bildirimlerde veya gelinmeyen seanslarda seans hakkı kullanılmış sayılır. Online sistemden, WhatsApp\'tan veya telefonla işlem yapabilirsiniz.',
  },
  {
    question: 'Ev egzersiz programı verilir mi?',
    answer: 'Evet, her hastamıza özel ev egzersiz programı (video/PDF) hazırlanır. Seanslar arası süreklilik için kritiktir. Programınıza mobil uygulamadan veya e-posta ile ulaşabilirsiniz.',
  },
  {
    question: 'Acil durum / ani ağrı şikayetinde ne yapmalıyım?',
    answer: 'Acil ve hayatı tehdit eden durumlarda (nefes darlığı, göğüs ağrısı, aniden başlayan şiddetli nörolojik bulgular vb.) mutlaka 112 Acil Sağlık Hattı\'nı arayın. Klinikimiz acil servis değil; fizyoterapi ve rehabilitasyon klinidir. Ağrı ve şikayetleriniz için randevu oluşturarak klinik çalışma saatleri içinde değerlendirme talep edebilirsiniz.',
  },
  {
    question: 'Online / video konsültasyon (tele-rehabilitasyon) yapıyor musunuz?',
    answer: 'Evet, tele-rehabilitasyon hizmeti sunuyoruz. İlk değerlendirme şahsen yapılmalıdır; takip seansları, ev programı kontrolü ve danışmanlık videoconference ile gerçekleştirilebilir.',
  },
  {
    question: 'Klinik nerede? Park yeri var mı?',
    answer: showContact
      ? `Klinigimiz ${clinic.location.full}. Binada ve çevresinde park imkânı bulunmaktadır. Detaylı konum, yol tarifi ve ulaşım alternatifleri için iletişime geçebilirsiniz.`
      : 'Klinik adresi ve ulaşım bilgileri doğrulama tamamlandığında yayınlanacaktır. Online randevu sistemini kullanarak iletişime geçebilirsiniz.',
  },
];

export function FAQ() {
  return (
    <section
      id="sss"
      className="section-padding surface-white"
      aria-labelledby="faq-heading"
    >
      <div className="container-custom">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-2xl mb-12 lg:mb-16"
        >
          <div className="flex items-center gap-4 mb-5">
            <hr className="divider h-px bg-champagne" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
              Sık Sorulanlar
            </span>
          </div>
          <h2
            id="faq-heading"
            className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02]"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            Sık Sorulan<br />
            Sorular
          </h2>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <div className="space-y-2.5">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.question}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, ease: 'easeOut', delay: index * 0.04 }}
                className="bg-ivory border border-border-hairline overflow-hidden"
              >
                <FAQItem question={faq.question} answer={faq.answer} />
              </motion.div>
            ))}
          </div>

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
            className="text-center mt-12 pt-10 border-t border-border"
          >
            <h3 className="font-display font-semibold text-h3 text-deep-forest mb-3"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Sorunuz Cevaplanmadı mı?
            </h3>
            <p className="text-text-muted mb-5">
              WhatsApp, telefon veya e-posta ile bize ulaşın. En kısa sürede size dönelim.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="/iletisim"
                className="inline-flex items-center justify-center px-8 py-4 bg-forest text-white text-xs font-semibold uppercase tracking-[0.16em] min-h-[48px] hover:bg-transparent hover:border-2 hover:border-forest hover:text-forest transition-all duration-300 ease-out"
              >
                İletişim Sayfası
              </a>
              <a
                href="/randevu"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-forest text-forest text-xs font-semibold uppercase tracking-[0.16em] min-h-[48px] hover:bg-forest hover:text-white transition-all duration-300 ease-out"
              >
                Randevu Al
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details className="group">
      <summary
        className={cn(
          'flex items-center justify-between w-full px-6 py-4 text-left',
          'cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
          'transition-colors hover:bg-ivory/50'
        )}
        aria-expanded={isOpen}
        onClick={(e) => {
          e.preventDefault();
          setIsOpen(!isOpen);
        }}
      >
        <span className="font-medium text-deep-forest pr-8 text-base lg:text-lg">{question}</span>
        <div
          className={cn(
            'flex-shrink-0 w-6 h-6 text-champagne transition-transform duration-200 ease-out',
            isOpen ? 'rotate-180' : 'rotate-0'
          )}
          aria-hidden="true"
        >
          <ChevronDown className="h-6 w-6" />
        </div>
      </summary>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="px-6 pb-5"
          >
            <div className="pt-3 border-t border-border-hairline">
              <p className="text-text-muted leading-relaxed text-base">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </details>
  );
}