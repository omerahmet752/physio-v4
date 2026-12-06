import { Metadata } from 'next';
import { MapPin, Phone, Mail, Clock, Send, MapPin as MapPinIcon, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button, Input, Textarea } from '@/components/ui';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MapWrapper } from '@/components/ui/MapWrapper';

export const metadata: Metadata = {
  title: 'İletişim',
  description: `${clinic.clinicName} ile iletişime geçin. ${clinic.location.city}/${clinic.location.district}.`,
};

export default function ContactPage() {
  const showAddress = isContactPublishable(clinic.location.verified);
  const showPhone = isContactPublishable(clinic.contact.phoneVerified);
  const showEmail = isContactPublishable(clinic.contact.emailVerified);
  const showWhatsApp = isContactPublishable(clinic.contact.whatsappVerified);
  const showHours = isContactPublishable(clinic.hours.verified);
  const showMap = isContactPublishable(clinic.location.verified);

  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial, matches homepage language - left aligned */}
        <section className="surface-deep-forest pt-16 pb-6 lg:pt-24 lg:pb-8" aria-labelledby="contact-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-3 lg:mb-4">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  İletişim
                </span>
              </div>
              <h1
                id="contact-heading"
                className="font-display font-semibold text-h1 lg:text-display text-ivory leading-[1.02] mb-2 lg:mb-4"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Bize Ulaşın
              </h1>
              <p className="text-base lg:text-xl text-muted leading-relaxed max-w-2xl">
                Sorularınız, randevu talepleriniz veya geri bildirimleriniz için bizimle iletişime geçebilirsiniz.
                En kısa sürede size dönüş yapacağız.
              </p>
            </div>
          </div>
        </section>

        {/* Contact content */}
        <section className="surface-forest pb-12 lg:pb-16" aria-label="İletişim bilgileri ve form">
          <div className="container-custom overflow-x-hidden">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 max-w-full">
              {/* Left column - Contact info */}
              <div className="lg:col-span-5 space-y-3">
                {/* Contact cards */}
                <div className="space-y-2">
                  {/* Address Card */}
                  {showAddress && (
                    <div className="surface-sage-dark border border-white/10 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <div className="flex-1">
                          <h2 className="font-display font-semibold text-h4 text-ivory mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            Klinik Konumu
                          </h2>
                          <address className="not-italic text-ivory/90 leading-relaxed">
                            <div>{clinic.location.street}</div>
                            <div>{clinic.location.district}, {clinic.location.city}</div>
                          </address>
                          {clinic.location.description && (
                            <p className="text-xs text-muted mt-1">{clinic.location.description}</p>
                          )}
                          <div className="flex flex-col sm:flex-row gap-2 mt-3">
                            <a
                              href={clinic.location.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-deep-forest bg-champagne hover:bg-champagne-light transition-colors rounded-xl group min-h-[44px]"
                            >
                              <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                              Haritada Aç
                            </a>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clinic.location.full)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-ivory border-2 border-white/20 hover:bg-white/10 hover:border-champagne hover:text-champagne transition-colors rounded-xl min-h-[44px]"
                            >
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              Yol Tarifi
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Phone Card */}
                  {showPhone && (
                    <div className="surface-sage-dark border border-white/10 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Phone className="h-5 w-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-display font-semibold text-h4 text-ivory mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            Randevu ve Asistan Hattı
                          </h2>
                          <a
                            href={clinic.contact.phoneLink}
                            className="block text-xl font-semibold text-champagne hover:text-champagne-light transition-colors whitespace-nowrap mb-2"
                          >
                            {clinic.contact.phone}
                          </a>
                          <a
                            href={clinic.contact.phoneLink}
                            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-deep-forest bg-champagne hover:bg-champagne-light transition-colors rounded-xl min-h-[44px]"
                          >
                            <Phone className="h-4 w-4" aria-hidden="true" />
                            Ara
                          </a>
                          {showHours && (
                            <dl className="mt-3 pt-3 border-t border-white/10 space-y-1">
                              {clinic.hours.list.map((item, index) => (
                                <div key={index} className="flex justify-between gap-3">
                                  <dt className="text-sm text-muted">{item.days}</dt>
                                  <dd className="text-sm font-semibold text-ivory text-right">{item.time}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Email Card - only if verified */}
                  {showEmail && (
                    <div className="surface-sage-dark border border-white/10 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Mail className="h-5 w-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-display font-semibold text-h4 text-ivory mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            E-posta
                          </h2>
                          <a
                            href={`mailto:${clinic.contact.email}`}
                            className="block text-ivory/90 hover:text-champagne transition-colors truncate mb-1"
                          >
                            {clinic.contact.email}
                          </a>
                          <p className="text-xs text-muted">7/24 mesaj gönderebilirsiniz, iş günü içinde dönüş yapılır</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* WhatsApp CTA - Using standardized WhatsAppIcon component */}
                  {showWhatsApp && (
                    <a
                      href={clinic.contact.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block surface-sage-dark border border-white/10 rounded-xl p-4 transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center text-white" aria-hidden="true">
                          <WhatsAppIcon className="h-5 w-5" />
                        </span>
                        <div className="flex-1">
                          <h3 className="font-display font-semibold text-h4 text-ivory"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            WhatsApp'tan Yazın
                          </h3>
                          <p className="text-muted text-sm mt-1">Anında mesajlaşma için tıklayın, hızlıca dönüş alalım</p>
                        </div>
                        <ArrowRight className="h-5 w-5 mt-1 text-champagne flex-shrink-0" aria-hidden="true" />
                      </div>
                    </a>
                  )}

                  {/* Working Hours - shown with phone if both available, else standalone */}
                  {showHours && !showPhone && (
                    <div className="surface-sage-dark border border-white/10 rounded-xl p-4">
                      <h2 className="font-display font-semibold text-h4 text-ivory mb-3 flex items-center gap-2"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        <Clock className="h-5 w-5 text-champagne" aria-hidden="true" />
                        Çalışma Saatlerimiz
                      </h2>
                      <dl className="space-y-2">
                        {clinic.hours.list.map((item, index) => (
                          <div key={index} className="flex justify-between gap-4 py-1.5 border-t border-white/10 last:border-b-0">
                            <dt className="text-muted">{item.days}</dt>
                            <dd className="font-medium text-ivory text-right">{item.time}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>

                {/* If no contact info is publishable, show placeholder */}
                {!showAddress && !showPhone && !showEmail && !showWhatsApp && !showHours && (
                  <div className="surface-sage-dark border border-white/10 rounded-xl p-5 text-center">
                    <MapPin className="h-10 w-10 mx-auto mb-3 text-muted/50" aria-hidden="true" />
                    <h3 className="font-display font-semibold text-h4 text-ivory mb-2"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      İletişim Bilgileri Doğrulanıyor
                    </h3>
                    <p className="text-muted">
                      Güncel iletişim bilgileri ve çalışma saatlerimiz yakında yayınlanacaktır.
                      Randevu ve sorularınız için formu kullanabilirsiniz.
                    </p>
                  </div>
                )}
              </div>

              {/* Right column - Form */}
              <div className="lg:col-span-7">
                <div className="surface-sage-dark border border-white/10 rounded-2xl p-5 lg:p-8 max-w-full overflow-hidden">
                  <h2 className="font-display font-semibold text-h2 lg:text-h1 text-ivory mb-5"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Bize Mesaj Gönderin
                  </h2>
                  <p className="text-muted mb-6 max-w-xl">
                    Formu doldurun, en kısa sürede size dönüş yapalım. Acil ve hayatı tehdit eden durumlarda 112 Acil Sağlık Hattı'nı arayın.
                  </p>

                  <form className="space-y-5" action="/api/contact" method="POST">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Input
                        name="name"
                        label="Ad Soyad"
                        placeholder="Adınız ve Soyadınız"
                        required
                        autoComplete="name"
                      />
                      <Input
                        name="email"
                        type="email"
                        label="E-posta Adresi"
                        placeholder="ornek@email.com"
                        required
                        autoComplete="email"
                      />
                    </div>

                    <Input
                      name="phone"
                      type="tel"
                      label="Telefon Numarası (İsteğe bağlı)"
                      placeholder="05XX XXX XX XX"
                      autoComplete="tel"
                    />

                    <Input
                      name="subject"
                      label="Konu"
                      placeholder="Örn: Randevu talebi, soru, öneri..."
                      required
                    />

                    <Textarea
                      name="message"
                      label="Mesajınız"
                      placeholder="Mesajınızı buraya yazın..."
                      rows={6}
                      required
                    />

                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                      <Button type="submit" className="w-full sm:w-auto" size="lg" icon={<Send className="h-5 w-5" />}>
                        Gönder
                      </Button>
                      <a
                        href="/randevu"
                        className="inline-flex items-center justify-center px-5 py-2.5 border-2 border-white/20 text-ivory font-semibold rounded-xl hover:border-champagne hover:bg-white/5 transition-colors min-h-[44px] w-full sm:w-auto"
                      >
                        Randevu Al
                      </a>
                    </div>
                  </form>

                  {/* KVKK Notice */}
                  <p className="mt-6 text-xs leading-relaxed text-muted text-center">
                    Formu göndererek <Link href="/kvkk" className="text-champagne underline underline-offset-2 hover:text-champagne-light">KVKK Aydınlatma Metni</Link>'ni okuduğunuzu ve kişisel verilerinizin işlenmesini onayladığınızı kabul etmiş olursunuz.
                  </p>
                </div>
              </div>
            </div>

            {/* Map section - only if address is publishable */}
            {showMap && clinic.location.coordinates && (
              <div className="mt-12">
                <div className="surface-sage-dark border border-white/10 rounded-2xl overflow-hidden">
                  <div className="relative aspect-video lg:aspect-[16/9]">
                    <MapWrapper
                      lat={clinic.location.coordinates.lat}
                      lng={clinic.location.coordinates.lng}
                      zoom={16}
                      mapsUrl={clinic.location.mapsUrl}
                      clinicName={clinic.clinicName}
                      className="absolute inset-0"
                    />
                    <a
                      href={clinic.location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 px-3 py-2 bg-white/95 backdrop-blur-sm text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors rounded-xl shadow-soft border border-border"
                      aria-label="Haritada tam ekran görüntüle"
                    >
                      <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                      Haritada Aç
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
