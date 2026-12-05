'use client';

import { motion } from 'framer-motion';
import {
  Stethoscope,
  Dumbbell,
  Wifi,
  Shield,
  Award,
  Users,
  HeartPulse,
  CheckCircle,
  MapPin,
  Clock,
  Sparkles,
  Building2,
  Bed,
  Laptop,
  ParkingCircle,
  Accessibility,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '@/components/ui';
import { clinic } from '@/lib/clinic';

// Client-side check for contact publishing (NEXT_PUBLIC_ prefix makes it available in client bundle)
const showContact = process.env.NEXT_PUBLIC_PUBLISH_CONTACT === '1';

// Working hours from centralized config (only if publishable)
const workingHours = showContact ? clinic.hours.list.map((item) => ({
  days: item.days,
  hours: item.time,
  icon: Clock,
  closed: item.time === 'Kapalı',
})) : [];

const facilityFeatures = [
  {
    category: 'Ekipman ve Teknoloji',
    icon: Dumbbell,
    items: [
      { label: 'İleri Seviye Egzersiz Ekipmanları', description: 'Kinesis, reformer, isokinetik sistemler ve fonksiyonel antrenman cihazları' },
      { label: 'Elektroterapi ve Ajanlar', description: 'TENS, EMS, ultrases, lazer, manyetik alan, parafin ve sıcak/soğuk terapi' },
      { label: 'Değerlendirme Teknolojisi', description: 'İzometrik kuvvet test cihazları, goniometre, dinamometre ve posture analiz sistemleri' },
      { label: 'Nörolojik Rehabilitasyon Ünitesi', description: 'Bobath masası, PNF ekipmanları, fonksiyonel elektrostimülasyon ve motor yeniden öğrenme araçları' },
    ],
  },
  {
    category: 'Tedavi Odaları',
    icon: Building2,
    items: [
      { label: 'Manuel Terapi Odası', description: 'Özel mobilizasyon/manipülasyon masası, gölgelendirme ve ergonomik çalışma alanı' },
      { label: 'Spor Rehabilitasyon Alanı', description: 'Açık alan, agility ladder, plyometrik kutular, direnç bantları ve fonksiyonel antrenman zemini' },
      { label: 'Nörolojik Tedavi Odası', description: 'Bobath masası, paralel barlar, merdiven antrenmanı, denge platformları ve güvenli hareket alanı' },
      { label: 'Özel Egzersiz Stüdyosu', description: 'Reformer, Cadillac, Wunda Chair ve klinik Pilates ekipmanları ile bire bir stüdyo ortamı' },
    ],
  },
  {
    category: 'Erişilebilirlik ve Konfor',
    icon: Accessibility,
    items: [
      { label: 'Engelsiz Giriş ve Asansör', description: 'Rampa, geniş kapılar, kabin asansörü ve tekerlekli sandalye uyumlu tüm alanlar' },
      { label: 'Özel Park Alanı', description: 'Klinik önünde engelli park yeri, valet servis ve kolay araç erişimi' },
      { label: 'Rahat Bekleme Alanı', description: 'Ergonomik koltuklar, su/şarj istasyonu, Wi-Fi, sessiz köşe ve çocuk oyun köşesi' },
      { label: 'Hijyen ve Güvenlik', description: 'HEPA filtreli havalandırma, tek kullanımlık bezler, düzenli sterilizasyon ve KVKK uyumlu hasta gizliliği' },
    ],
  },
];

const certifications = [
  { name: 'Türk Fizyoterapistler Derneği', abbreviation: 'TFD', icon: Award },
  { name: 'World Physiotherapy', abbreviation: 'WCPT', icon: HeartPulse },
  { name: 'Uluslararası Nörolojik Fizyoterapi Derneği', abbreviation: 'INPA', icon: Stethoscope },
  { name: 'Spor Fizyoterapisi Derneği', abbreviation: 'SFD', icon: Dumbbell },
  { name: 'IFOMPT Standartlarında Manuel Terapi', abbreviation: 'OMT', icon: Shield },
  { name: 'Bobath / IBITA Nörolojik Rehabilitasyon', abbreviation: 'Bobath', icon: Sparkles },
  { name: 'APPI Klinik Pilates', abbreviation: 'APPI', icon: Users },
  { name: 'Kinesio Taping Association Int.', abbreviation: 'KT', icon: CheckCircle2 },
];

export function ClinicInfo() {
  return (
    <section className="section-padding bg-surface" aria-labelledby="clinic-info-heading">
      <div className="container-custom">
        {/* Section Header - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-14 max-w-3xl mx-auto"
        >
          <h2 id="clinic-info-heading" className="text-h2 font-bold text-text mb-4">
            Klinik Bilgileri ve Altyapı
          </h2>
          <p className="text-lead">
            Modern donanım, erişilebilir alanlar ve uluslararası standartlarda sertifikalarla güvenilir rehabilitasyon hizmeti.
          </p>
        </motion.div>

        {/* Facility Features Grid - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="mb-14"
        >
          <h3 className="text-center text-h3 font-bold text-text mb-10">
            Klinik Özellikleri ve Ekipmanlar
          </h3>
          <div className="grid lg:grid-cols-3 gap-6">
            {facilityFeatures.map((category, catIndex) => (
              <motion.div
                key={category.category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: catIndex * 0.12 }}
              >
                <Card variant="interactive" padding="lg" className="h-full">
                  <div className="w-11 h-11 rounded-xl bg-primary/8 text-primary flex items-center justify-center mb-6">
                    <category.icon className="h-5.5 w-5.5" aria-hidden="true" />
                  </div>
                  <h4 className="text-h4 font-semibold text-text mb-5 pb-4 border-b border-border-hairline">
                    {category.category}
                  </h4>
                  <ul className="space-y-4" role="list" aria-label={`${category.category} detayları`}>
                    {category.items.map((item, itemIndex) => (
                      <motion.li
                        key={item.label}
                        initial={{ opacity: 0, x: -15 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, ease: 'easeOut', delay: catIndex * 0.12 + itemIndex * 0.06 }}
                        className="flex items-start gap-3 p-3.5 rounded-lg transition-colors hover:bg-surface-muted"
                      >
                        <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-primary"
                             style={{ background: 'var(--color-primary)/8' }}>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-text">{item.label}</div>
                          <div className="text-xs text-text-muted mt-0.5 leading-relaxed">{item.description}</div>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Certifications / Badges - refined */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
          className="mb-14"
        >
          <h3 className="text-center text-h3 font-bold text-text mb-10">
            Sertifikalar ve Üyelikler
          </h3>
          <div className="flex flex-wrap justify-center gap-3 min-w-0">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ type: 'spring', stiffness: 300, damping: 25, delay: index * 0.06 }}
              >
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-border-subtle bg-surface text-text text-sm font-medium transition-all hover:border-primary/50 hover:text-primary hover:bg-primary/5">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-primary flex-shrink-0"
                       style={{ background: 'var(--color-primary)/8' }}>
                    <cert.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <div className="hidden sm:block">
                    <div className="font-medium">{cert.name}</div>
                    <div className="text-xs text-text-muted font-semibold">{cert.abbreviation}</div>
                  </div>
                  <div className="hidden sm:block text-text-muted font-semibold">{cert.abbreviation}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Working Hours & Map Placeholder - refined */}
        {showContact && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
          >
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Working Hours */}
              <Card variant="elevated" padding="lg" className="h-full">
                <h4 className="text-h4 font-semibold text-text mb-6 flex items-center gap-2">
                  <Clock className="h-5.5 w-5.5 text-primary" aria-hidden="true" />
                  Çalışma Saatleri
                </h4>
                <dl className="space-y-3" role="list">
                  {workingHours.map((schedule, index) => (
                    <motion.div
                      key={schedule.days}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.1 }}
                      className="flex items-center justify-between p-3.5 rounded-lg transition-colors"
                      style={{ background: schedule.closed ? 'var(--color-danger)/5' : 'var(--color-surface-muted)' }}
                    >
                      <div className="flex items-center gap-3">
                        <schedule.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                        <dt className="font-medium text-text">{schedule.days}</dt>
                      </div>
                      <dd className={`font-semibold ${schedule.closed ? 'text-danger' : 'text-text'}`}>
                        {schedule.hours}
                      </dd>
                    </motion.div>
                  ))}
                </dl>
                <div className="mt-5 pt-5 border-t border-border-hairline">
                  <p className="text-sm text-text-muted flex items-center gap-2">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    <span>{clinic.location.district}, {clinic.location.city} — Detaylı konum ve yol tarifi için iletişime geçin</span>
                  </p>
                </div>
              </Card>

              {/* Map Placeholder - refined */}
              <Card variant="elevated" padding="none" className="h-full overflow-hidden">
                <div className="aspect-video relative">
                  {/* Map Placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center"
                       style={{ background: 'linear-gradient(135deg, var(--color-primary)/8 0%, var(--color-accent)/8 100%)' }}>
                    <div className="text-center p-8">
                      <MapPin className="h-14 w-14 text-primary/40 mx-auto mb-4" aria-hidden="true" />
                      <h5 className="text-xl font-bold text-text mb-2">Harita Yerleşimi</h5>
                      <p className="text-text-muted mb-6 max-w-sm mx-auto">
                        Google Haritalar entegrasyonu için API anahtarı eklendiğinde interaktif harita görünecektir.
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-background/50 text-sm text-text-muted">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-primary/75 animate-ping" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                        </span>
                        <span>Yerleşim Hazırlanıyor</span>
                      </div>
                    </div>
                  </div>
                  {/* Map Overlay Info */}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 justify-center">
                    <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-background/90 backdrop-blur-sm border border-border text-text">
                      <MapPin className="h-3 w-3 inline mr-1" aria-hidden="true" />
                      {clinic.location.district}, {clinic.location.city}
                    </div>
                    <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-background/90 backdrop-blur-sm border border-border text-text">
                      <ParkingCircle className="h-3 w-3 inline mr-1" aria-hidden="true" />
                      Yanında Park Var
                    </div>
                    <div className="px-3 py-1.5 rounded-full text-xs font-medium bg-background/90 backdrop-blur-sm border border-border text-text">
                      <Accessibility className="h-3 w-3 inline mr-1" aria-hidden="true" />
                      Engelsiz Erişim
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default ClinicInfo;