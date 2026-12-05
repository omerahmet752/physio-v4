'use client';

import { motion } from 'framer-motion';
import {
  GraduationCap,
  Award,
  Briefcase,
  Heart,
  Brain,
  Target,
  Zap,
  Leaf,
  Shield,
  Users,
  Sparkles,
  Stethoscope,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui';
import Link from 'next/link';
import { therapistDisplayTitle } from '@/lib/clinic';

interface Credential {
  year: string;
  title: string;
  institution: string;
  type: 'education' | 'certification' | 'experience';
  description?: string;
}

interface Philosophy {
  title: string;
  description: string;
  principles: string[];
}

interface Approach {
  title: string;
  description: string;
  methods: Array<{
    icon: React.ReactNode;
    title: string;
    description: string;
  }>;
}

const defaultCredentials: Credential[] = [
  {
    year: '2014',
    title: 'Fizyoterapi ve Rehabilitasyon Lisans',
    institution: 'Hacettepe Üniversitesi Sağlık Bilimleri Fakültesi',
    type: 'education',
    description: 'Temel fizyoterapi bilimleri, anatomi, fizyoloji ve klinik uygulamalar eğitimi.',
  },
  {
    year: '2016',
    title: 'Ortopedik Manuel Terapi Sertifikası (OMT)',
    institution: 'İstanbul Manuel Terapi Derneği / IFOMPT Standartları',
    type: 'certification',
    description: 'Ekstremite ve omurga mobilizasyon/manipülasyon teknikleri, klinik akıl yürütme.',
  },
  {
    year: '2017',
    title: 'Nörolojik Rehabilitasyon (Bobath) Sertifikası',
    institution: 'Bobath Türkiye / IBITA',
    type: 'certification',
    description: 'Felç, travmatik beyin yaralanması ve nörolojik hastalıklarda Bobath konsepti uygulaması.',
  },
  {
    year: '2018-2020',
    title: 'Spor Fizyoterapisi Eğitimi',
    institution: 'Türkiye Spor Fizyoterapileri Derneği',
    type: 'certification',
    description: 'Spor yaralanmaları önleme, rehabilitasyon ve performans optimizasyonu protokolleri.',
  },
  {
    year: '2019',
    title: 'Klinik Pilates Eğitimi (APPI)',
    institution: 'Australian Physiotherapy & Pilates Institute',
    type: 'certification',
    description: 'Klinik Pilates yöntemi ile core stabilizasyon ve hareket kontrolü rehabilitasyonu.',
  },
  {
    year: '2020-2022',
    title: 'Baş Fizyoterapist',
    institution: 'Özel Fizyoterapi Merkezi, İstanbul',
    type: 'experience',
    description: 'Ortopedik ve nörolojik hasta popülasyonunda çok disiplinli ekip içinde tedavi planlaması ve uygulama.',
  },
  {
    year: '2022-Günümüz',
    title: 'Kurucu Fizyoterapist',
    institution: 'Kendi Kliniği / Online Danışmanlık',
    type: 'experience',
    description: 'Bireysel tedavi planları, online rehabilitasyon programları ve hasta eğitimi odaklı özel uygulama.',
  },
  {
    year: '2023',
    title: 'Kinesio Taping KT1-KT3 Sertifikası',
    institution: 'Kinesio Taping Association International',
    type: 'certification',
    description: 'Kinesio Taping yöntemi ile ağrı yönetimi, ödem kontrolü ve kas fonksiyonu düzeltme.',
  },
  {
    year: '2024',
    title: 'Ergonomi ve İş Yeri Sağlığı Sertifikası',
    institution: 'Türkiye Ergonomi Derneği',
    type: 'certification',
    description: 'İş yeri ergonomisi değerlendirmesi, mesleki hastalık önleme ve dönüş programları.',
  },
];

const defaultPhilosophy: Philosophy = {
  title: 'Tedavi Felsefem',
  description: 'Bilimsel kanıta dayalı, hastaya odaklı ve sürdürülebilir iyileşme anlayışı.',
  principles: [
    'Her hasta benzersizdir; protokoller değil, kişiye özel planlar uygularım.',
    'Ağrının kaynağını bulmak, semptomları bastırmaktan daha önemlidir.',
    'Hasta eğitimi ve aktif katılım, tedavinin en güçlü unsuru olmalıdır.',
    'Sürekli öğrenme ve güncel literatu takibi ile en modern yöntemleri sunarım.',
    'Yaşam kalitesini artırmak, sadece ağrıyı gidermekten üstündür.',
  ],
};

const defaultApproach: Approach = {
  title: 'Tedavi Yaklaşımım',
  description: 'Bireysel değerlendirmeden başlayıp, hedeflere yönelik çok boyutlu protokollerle sürdürülebilir sonuçlar.',
  methods: [
    {
      icon: <Stethoscope className="h-6 w-6" />,
      title: 'Kapsamlı Değerlendirme',
      description: 'Anamnez, fizikal muayene, hareket analizi ve fonksiyonel testlerle kök nedeni tespit ederim.',
    },
    {
      icon: <Brain className="h-6 w-6" />,
      title: 'Manuel Terapi',
      description: 'Mobilizasyon, manipülasyon, yumuşak doku teknikleri ve nörodinamik mobilizasyon uygulamaları.',
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: 'Terapötik Egzaklis',
      description: 'Hastaya özel, progresif ve fonksiyonel egzersiz programları ile kas gücü, dayanıklılık ve kontrol.',
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: 'Nörolojik Rehabilitasyon',
      description: 'Bobath, PNF, motor yeniden öğrenme ve fonksiyonel elektrostimülasyon protokolleri.',
    },
    {
      icon: <Leaf className="h-6 w-6" />,
      title: 'Manuel Limfa Drenaj ve Taping',
      description: 'Ödem yönetimi, travma sonrası şiş kontrolü ve Kinesio Taping ile fonksiyonel destek.',
    },
    {
      icon: <Heart className="h-6 w-6" />,
      title: 'Hasta Eğitimi ve Ev Programı',
      description: 'Hastanın kendi iyileşmesinde aktif rol almasını sağlayan evde uygulanabilir programlar ve ergonomi danışmanlığı.',
    },
  ],
};

const typeIcons = {
  education: GraduationCap,
  certification: Award,
  experience: Briefcase,
};

const typeLabels = {
  education: 'Eğitim',
  certification: 'Sertifika',
  experience: 'Deneyim',
};

// Dark theme type styles
const typeStyles = {
  education: { dot: '#3db8e0', bg: 'rgba(61, 184, 224, 0.1)' },
  certification: { dot: '#d4af37', bg: 'rgba(212, 175, 55, 0.1)' },
  experience: { dot: '#c46b3d', bg: 'rgba(196, 107, 61, 0.1)' },
};

export function Team() {
  return (
    <section className="section-padding surface-deep-forest" aria-labelledby="team-heading">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-12 lg:mb-14"
        >
          <h2 id="team-heading" className="font-display font-semibold text-display-sm lg:text-display text-ivory mb-4 leading-[1.02]"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Fizyoterapist<br />
            Profili
          </h2>
          <p className="text-sage-light text-lg leading-relaxed max-w-2xl mx-auto">
            Bilimsel dayanağa dayalı, hastaya özgü tedavi protokolleri ile sürdürülebilir iyileşme hedeflerini destekliyoruz.
            Her program bireysel değerlendirme sonrası özel olarak hazırlanır.
          </p>
        </motion.div>

        {/* Therapist Profile Card - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
        >
          <Card variant="elevated" padding="lg" className="max-w-4xl mx-auto mb-12 bg-forest border border-white/10">
            <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
              {/* Photo */}
              <div className="relative flex-shrink-0">
                <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-champagne/10 to-forest-light flex items-center justify-center">
                  <div className="text-center">
                    <Users className="h-14 w-14 text-champagne/40 mx-auto mb-2" />
                    <span className="text-sage-light text-sm">Fotoğraf Eklenecek</span>
                  </div>
                </div>
                {/* Experience Badge */}
                <motion.div
                  initial={{ scale: 0, rotate: -12 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.5 }}
                  className="absolute -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 px-4 py-2 rounded-xl text-deep-forest font-semibold text-sm shadow-md bg-champagne"
                >
                  {therapistDisplayTitle}
                </motion.div>
              </div>

              {/* Info */}
              <div className="flex-1 text-center lg:text-left">
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="font-display font-semibold text-h1 text-ivory mb-2"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                >
                  Emine Sevde Çelenk
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                  className="text-champagne font-medium text-lg mb-6"
                >
                  {therapistDisplayTitle}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
                  className="text-sage-light leading-relaxed max-w-none"
                >
                  <p>
                    10+ yıl deneyimle ortopedik ve nörolojik rehabilitasyon alanlarında odaklanmış bir fizyoterapistim.
                    Kariyerim boyunca yüzlerce hastanın iyileşme sürecine tanık oldum. Her hasta benzersizdir ve bu yüzden
                    her tedavi planını bireysel ihtiyaçlara göre şekillendiriyorum.
                  </p>
                </motion.div>

                {/* Specialties - refined */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: 0.3 }}
                  className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-2.5"
                >
                  {[
                    { label: 'Ortopedik Rehabilitasyon' },
                    { label: 'Nörolojik Rehabilitasyon' },
                    { label: 'Spor Fizyoterapisi' },
                    { label: 'Manuel Terapi' },
                    { label: 'Geriatrik Rehabilitasyon' },
                  ].map((spec, i) => (
                    <motion.span
                      key={spec.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.4 + i * 0.06 }}
                      className="px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors bg-champagne/10 border border-champagne/20 text-champagne hover:bg-champagne hover:text-deep-forest"
                    >
                      {spec.label}
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Credentials Timeline - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
          className="mb-12"
        >
          <div className="text-center mb-8 max-w-3xl mx-auto">
            <h3 className="font-display font-semibold text-h2 text-ivory"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Eğitim, Sertifikalar ve Deneyim
            </h3>
            <p className="text-sage-light mt-2">Sürekli gelişim ve öğrenme yolculuğu</p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/10" />

            {defaultCredentials.map((cred, index) => (
              <motion.div
                key={`${cred.year}-${cred.title}`}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.1 }}
                className="relative mb-8"
              >
                <div className="flex flex-col lg:flex-row gap-6 items-start">
                  {/* Year & Type Badge */}
                  <div className="flex lg:flex-none w-32 lg:w-28 shrink-0 relative z-10">
                    <div className="text-center lg:text-right">
                      <div className="font-bold text-lg text-ivory">
                        {cred.year}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          background: typeStyles[cred.type].bg,
                          color: typeStyles[cred.type].dot,
                        }}>
                        {typeLabels[cred.type]}
                      </span>
                    </div>
                    {/* Timeline Dot */}
                    <div
                      className="absolute lg:absolute right-0 top-4 lg:right-[-6px] lg:top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-4 z-20 flex items-center justify-center"
                      style={{
                        background: '#142E27',
                        borderColor: typeStyles[cred.type].dot,
                      }}
                    >
                      {(() => { const Icon = typeIcons[cred.type]; return <Icon className="h-3 w-3" style={{ color: typeStyles[cred.type].dot }} />; })()}
                    </div>
                  </div>

                  {/* Content */}
                  <Card variant="interactive" padding="md" className="flex-1 min-w-0 bg-forest border border-white/10">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{
                          background: typeStyles[cred.type].bg,
                          color: typeStyles[cred.type].dot,
                        }}
                      >
                        {(() => { const Icon = typeIcons[cred.type]; return <Icon className="h-5 w-5" />; })()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate text-ivory">
                          {cred.title}
                        </h4>
                        <p className="text-sm text-sage-light mt-1">{cred.institution}</p>
                        {cred.description && (
                          <p className="text-sm mt-2 text-sage-light line-clamp-2">{cred.description}</p>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Philosophy Section - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
          className="mb-12"
        >
          <div className="text-center mb-8 max-w-3xl mx-auto">
            <h3 className="font-display font-semibold text-h2 text-ivory"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              {defaultPhilosophy.title}
            </h3>
            <p className="text-sage-light mt-2">{defaultPhilosophy.description}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {defaultPhilosophy.principles.map((principle, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, ease: 'easeOut', delay: i * 0.1 }}
              >
                <Card variant="interactive" padding="md" className="group bg-forest border border-white/10">
                  <div className="flex items-start gap-4">
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-champagne"
                      style={{ background: 'rgba(212, 175, 55, 0.1)' }}
                    >
                      <CheckCircle2 className="h-5 w-5" />
                    </motion.div>
                    <p className="text-sage-light text-sm leading-relaxed group-hover:text-ivory transition-colors">
                      {principle}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Treatment Approach Section - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.4 }}
        >
          <div className="text-center mb-8 max-w-3xl mx-auto">
            <h3 className="font-display font-semibold text-h2 text-ivory"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              {defaultApproach.title}
            </h3>
            <p className="text-sage-light mt-2">{defaultApproach.description}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {defaultApproach.methods.map((method, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, ease: 'easeOut', delay: i * 0.1 }}
              >
                <Card variant="interactive" padding="lg" className="h-full group bg-forest border border-white/10">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 text-champagne group-hover:scale-105 transition-transform duration-300"
                    style={{ background: 'rgba(212, 175, 55, 0.1)' }}
                  >
                    {method.icon}
                  </div>
                  <h4
                    className="font-display font-semibold text-h4 text-ivory mb-2 group-hover:text-champagne transition-colors"
                    style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
                  >
                    {method.title}
                  </h4>
                  <p className="text-sage-light text-sm leading-relaxed">
                    {method.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5, ease: 'easeOut' }}
            className="mt-8 text-center"
          >
            <Link href="/randevu">
              <Button size="xl" icon={<ArrowRight className="h-5 w-5" />}>
                Randevu Alın — Değerlendirme Başlayalım
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default Team;