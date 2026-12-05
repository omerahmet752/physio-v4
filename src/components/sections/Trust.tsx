'use client';

import { GraduationCap, Award, Shield, HeartPulse, Users, Stethoscope, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui';
import { motion } from 'framer-motion';

const credentials = [
  { icon: GraduationCap, title: 'Lisans Eğitimi', detail: 'Hacettepe Üniversitesi Fizyoterapi ve Rehabilitasyon ABD' },
  { icon: Award, title: 'Fizyoterapist', detail: 'Klinik deneyim: özel hastaneler, rehabilitasyon merkezleri ve bağımsız pratik' },
  { icon: Shield, title: 'Çalışma Alanları', detail: 'Manuel terapi, nörolojik rehabilitasyon, spor fizyoterapisi, ortopedik rehabilitasyon' },
  { icon: HeartPulse, title: 'Hasta Odaklı Yaklaşım', detail: 'Bireysel değerlendirme, kanıta dayalı protokoller, sürekli takip' },
  { icon: Users, title: 'Kişiye Özel Program', detail: 'Hedeflere ve yaşam kalitesine göre bireysel protokoller' },
  { icon: Stethoscope, title: 'Klinik İşbirlikleri', detail: 'Önde gelen sağlık kuruluşlarıyla tedavi protokolü ortaklığı' },
];

const associations = [
  { name: 'Türk Fizyoterapistler Derneği', abbreviation: 'TFD' },
  { name: 'World Physiotherapy', abbreviation: 'WCPT' },
  { name: 'Uluslararası Nörolojik Fizyoterapi Derneği', abbreviation: 'INPA' },
  { name: 'Spor Fizyoterapisi Derneği', abbreviation: 'SFD' },
];

export function Trust() {
  return (
    <section className="section-padding surface-deep-forest" aria-labelledby="trust-heading">
      <div className="container-custom">
        {/* Section Header - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-12 max-w-3xl mx-auto"
        >
          <h2 id="trust-heading" className="font-display font-semibold text-display-sm lg:text-display text-ivory mb-4 leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Neden Bizimle<br />
            Çalışmalısınız?
          </h2>
          <p className="text-sage-light text-lg leading-relaxed">
            Tecrübe, kanıta dayalı yaklaşım ve hasta odaklı bakım ilkesiyle güvenilir rehabilitasyon hizmeti sunuyoruz.
          </p>
        </motion.div>

        {/* Credentials Grid - refined cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 mb-12">
          {credentials.map((cred, index) => (
            <motion.article
              key={cred.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.08 }}
            >
              <Card variant="interactive" padding="lg" className="h-full bg-forest border border-white/10">
                <div className="w-10 h-10 rounded-xl bg-champagne/10 flex items-center justify-center mb-4">
                  <cred.icon className="h-5 w-5 text-champagne" aria-hidden="true" />
                </div>
                <h3 className="font-display font-semibold text-h4 text-ivory mb-2"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                  {cred.title}
                </h3>
                <p className="text-sage-light text-sm leading-relaxed">{cred.detail}</p>
              </Card>
            </motion.article>
          ))}
        </div>

        {/* Associations - refined pills */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <h3 className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-champagne mb-6">Üyelikler ve İşbirlikleri</h3>
          <div className="flex flex-wrap justify-center gap-3 min-w-0">
            {associations.map((assoc) => (
              <motion.div
                key={assoc.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="px-4 py-2 rounded-full border border-white/10 bg-forest text-sage-light text-sm font-medium transition-all hover:border-champagne/50 hover:text-champagne hover:bg-champagne/5"
              >
                {assoc.name}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}