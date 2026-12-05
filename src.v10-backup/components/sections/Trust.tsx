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
    <section className="section-padding bg-background" aria-labelledby="trust-heading">
      <div className="container-custom">
        {/* Section Header - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-14 max-w-3xl mx-auto"
        >
          <h2 id="trust-heading" className="text-h2 font-bold text-text mb-4">
            Neden Bizimle Çalışmalısınız?
          </h2>
          <p className="text-lead">
            Tecrübe, kanıta dayalı yaklaşım ve hasta odaklı bakım ilkesiyle güvenilir rehabilitasyon hizmeti sunuyoruz.
          </p>
        </motion.div>

        {/* Credentials Grid - refined cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {credentials.map((cred, index) => (
            <motion.article
              key={cred.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.08 }}
            >
              <Card variant="interactive" padding="lg" className="h-full">
                <div className="w-11 h-11 rounded-xl bg-primary/8 text-primary flex items-center justify-center mb-4">
                  <cred.icon className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <h3 className="text-h4 font-semibold text-text mb-2">{cred.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{cred.detail}</p>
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
          <h3 className="text-center text-sm font-semibold text-text-muted mb-6 tracking-wide uppercase">Üyelikler ve İşbirlikleri</h3>
          <div className="flex flex-wrap justify-center gap-3 min-w-0">
            {associations.map((assoc) => (
              <motion.div
                key={assoc.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="px-5 py-2.5 rounded-full border border-border-subtle bg-surface text-text-muted text-sm font-medium transition-all hover:border-primary/50 hover:text-primary hover:bg-primary/5"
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