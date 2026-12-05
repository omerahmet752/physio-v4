'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import Link from 'next/link';
import { clinic } from '@/lib/clinic';

// Client-side check for contact publishing (NEXT_PUBLIC_ prefix makes it available in client bundle)
const showContact = process.env.NEXT_PUBLIC_PUBLISH_CONTACT === '1';

export function Contact() {
  return (
    <section
      id="iletisim"
      className="section-padding surface-deep-forest relative overflow-hidden"
      aria-labelledby="contact-heading"
    >
      {/* Subtle background pattern */}
      <div className="absolute inset-0 -z-10 opacity-5" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60vw] max-w-[500px] h-[60vw] max-h-[500px] rounded-full blur-3xl" style={{ background: 'var(--color-champagne)' }} />
      </div>

      <div className="container-custom relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-xl mb-16 lg:mb-20 text-center lg:text-left"
        >
          <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
            <hr className="divider h-px bg-champagne" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
              İletişim
            </span>
          </div>
          <h2
            id="contact-heading"
            className="font-display font-semibold text-display-sm lg:text-display text-white leading-[1.02]"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
          >
            İletişime<br />
            Geçin
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Contact info - left */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-5 self-start"
          >
            <div className="space-y-8">
              {/* Address */}
              {showContact && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                    <MapPin className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-h4 text-white mb-1"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      Adres
                    </h3>
                    <address className="not-italic text-ivory/70 leading-relaxed">
                      {clinic.location.full}
                    </address>
                  </div>
                </div>
              )}

              {/* Phone */}
              {showContact && (
                <a
                  href={clinic.contact.phoneLink}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                    <Phone className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-h4 text-white mb-1"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      Telefon
                    </h3>
                    <p className="text-ivory/70 group-hover:text-champagne transition-colors">
                      {clinic.contact.phone}
                    </p>
                  </div>
                </a>
              )}

              {/* Email */}
              {showContact && (
                <a
                  href={`mailto:${clinic.contact.email}`}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 group"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-champagne">
                    <Mail className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-h4 text-white mb-1"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      E-posta
                    </h3>
                    <p className="text-ivory/70 group-hover:text-champagne transition-colors">
                      {clinic.contact.email}
                    </p>
                  </div>
                </a>
              )}

              {/* Hours */}
              {showContact && (
                <div>
                  <h3 className="font-display font-semibold text-h4 text-white mb-4"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Çalışma Saatleri
                  </h3>
                  <dl className="space-y-3">
                    {clinic.hours.list.map((hour, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between gap-4 py-3 border-b border-white/5 last:border-0"
                      >
                        <dt className="text-ivory/60 text-sm">{hour.days}</dt>
                        <dd className="flex items-center gap-2 text-white text-sm font-medium">
                          <Clock className="h-4 w-4 text-champagne" aria-hidden="true" />
                          {hour.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* Fallback when contact details are not published yet */}
              {!showContact && (
                <div>
                  <h3 className="font-display font-semibold text-h4 text-white mb-3"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    İletişim Bilgileri
                  </h3>
                  <p className="text-ivory/70 leading-relaxed">
                    Güncel adres, telefon ve çalışma saatlerimiz yakında yayınlanacaktır.
                    Randevu ve sorularınız için aşağıdaki randevu formunu kullanabilirsiniz.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* CTA / Appointment - right */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
            className="lg:col-span-7 lg:col-start-6 self-center"
          >
            <div className="bg-white/5 border border-white/10 p-8 lg:p-12 rounded-2xl">
              <h3 className="font-display font-semibold text-h3 text-white mb-3"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Randevu Alın
              </h3>
              <p className="text-ivory/60 mb-8 max-w-md">
                Değerlendirme randevunuz için formu doldurun, bize telefon edin ya da WhatsApp'tan yazın.
                Size en uygun zamanı birlikte belirleyelim.
              </p>

              <div className="space-y-3">
                <Link
                  href="/randevu"
                  className="flex items-center justify-center w-full py-4 bg-champagne text-deep-forest text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne transition-all duration-300 ease-out"
                >
                  Online Randevu Sistemi
                </Link>

                {showContact && (
                  <a
                    href={clinic.contact.phoneLink}
                    className="flex items-center justify-center w-full py-4 border-2 border-white/30 text-white text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-white hover:text-deep-forest transition-all duration-300 ease-out"
                  >
                    <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
                    Şimdi Ara: {clinic.contact.phone}
                  </a>
                )}

                {showContact && (
                  <a
                    href={clinic.contact.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full py-4 border-2 border-white/30 text-white text-sm font-semibold uppercase tracking-[0.14em] min-h-[48px] hover:bg-white/10 transition-all duration-300 ease-out"
                  >
                    <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.247-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.67-.297-.472-.324-.525-.398-.628-.073-.101-.174-.202-.272-.378-.098-.174-.098-.274-.073-.348.025-.074.149-.272.373-.756.298-.497.421-.52.67-.547.248-.027.497-.054.745-.054.248 0 .497.027.745.054.174.027.401.076.87.477.418.35 1.22 1.583 1.394 1.787.174.201.401.521.67.816.297.272.57.64.57 1.135 0 .434-.149.84-.52 1.166-.372.324-.89.547-1.595.547-.712 0-1.36-.124-1.872-.349-.571-.227-1.134-.562-1.463-.856-.329-.297-.57-.497-.792-.67-.222-.174-.547-.324-.89-.497-.372-.174-.718-.297-1.22-.297-.418 0-.89.149-1.265.348-.373.222-.745.445-1.117.445-.273 0-.571-.074-.816-.223-.248-.149-.472-.297-.67-.373-.198-.074-.421-.073-.745-.073-.324 0-.598.074-.871.222-.272.148-.547.422-.745.718-.198.297-.297.547-.372.77-.074.222-.074.372-.05.472.024.074.198.223.472.57.273.324.497.67.67.917.174.272.324.52.398.697.073.198.05.398-.024.52l-.817 1.413c-.099.174-.272.372-.446.546-.297.297-.767.766-1.516 1.393-.665.562-1.361 1.083-1.977 1.413-.547.298-1.14.497-1.761.625-.433.085-.89.124-1.342.124-.52 0-.966-.073-1.36-.248-.297-.149-.598-.373-.87-.646-.272-.248-.446-.521-.52-.793-.074-.247-.074-.497-.025-.67.05-.174.223-.348.497-.52.273-.198.619-.398 1.065-.625.421-.227.817-.472 1.265-.745.397-.272.89-.497 1.516-.77.546-.248 1.14-.373 1.843-.398.618-.025 1.237.05 1.733.248.572.222 1.093.547 1.49.945.398.373.719.866.817 1.46.099.598.074 1.223-.074 1.843-.149.547-.497 1.042-1.017 1.413-.52.373-1.19.624-2.006.916-.745.248-1.516.348-2.26.348-.398 0-.793-.05-.173-.174z" />
                    </svg>
                    WhatsApp ile Yaz
                  </a>
                )}

                {!showContact && (
                  <p className="text-ivory/60 text-sm text-center">
                    Telefon ve WhatsApp iletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.
                    Online randevu sistemini kullanarak bizimle iletişime geçebilirsiniz.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}