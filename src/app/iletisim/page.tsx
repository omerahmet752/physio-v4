import { Metadata } from 'next';
import { MapPin, Phone, Mail, Clock, Send, MapPin as MapPinIcon, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button, Input, Textarea } from '@/components/ui';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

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
      <Header />
      <main id="main" className="flex-1">
        {/* Page header - editorial, matches homepage language */}
        <section className="surface-ivory pt-16 pb-8 lg:pt-28 lg:pb-12" aria-labelledby="contact-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-3 lg:mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  İletişim
                </span>
              </div>
              <h1
                id="contact-heading"
                className="font-display font-semibold text-h1 lg:text-display text-deep-forest leading-[1.02] mb-3 lg:mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Bize Ulaşın
              </h1>
              <p className="text-base lg:text-xl text-text-muted leading-relaxed max-w-2xl">
                Sorularınız, randevu talepleriniz veya geri bildirimleriniz için bizimle iletişime geçebilirsiniz.
                En kısa sürede size dönüş yapacağız.
              </p>
            </div>
          </div>
        </section>

        {/* Contact content */}
        <section className="surface-white pb-12 lg:pb-16" aria-label="İletişim bilgileri ve form">
          <div className="container-custom overflow-x-hidden">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 max-w-full">
              {/* Left column - Contact info */}
              <div className="lg:col-span-5 space-y-4">
                {/* Contact cards */}
                <div className="space-y-2">
                  {/* Address Card */}
                  {showAddress && (
                    <div className="surface-ivory border border-border rounded-2xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <div className="flex-1">
                          <h2 className="font-display font-semibold text-h4 text-deep-forest mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            Klinik Konumu
                          </h2>
                          <address className="not-italic text-text leading-relaxed">
                            <div>{clinic.location.street}</div>
                            <div>{clinic.location.district}, {clinic.location.city}</div>
                          </address>
                          {clinic.location.description && (
                            <p className="text-xs text-text-muted mt-1">{clinic.location.description}</p>
                          )}
                          <div className="flex flex-col sm:flex-row gap-2 mt-3">
                            <a
                              href={clinic.location.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-forest hover:bg-champagne transition-colors rounded-xl group min-h-[44px]"
                            >
                              <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                              Haritada Aç
                            </a>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clinic.location.full)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-forest border-2 border-forest hover:bg-forest/5 transition-colors rounded-xl min-h-[44px]"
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
                    <div className="surface-ivory border border-border rounded-2xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Phone className="h-5 w-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-display font-semibold text-h4 text-deep-forest mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            Randevu ve Asistan Hattı
                          </h2>
                          <a
                            href={clinic.contact.phoneLink}
                            className="block text-xl font-semibold text-forest hover:text-champagne transition-colors whitespace-nowrap mb-2"
                          >
                            {clinic.contact.phone}
                          </a>
                          <a
                            href={clinic.contact.phoneLink}
                            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white bg-forest hover:bg-champagne hover:text-deep-forest transition-colors rounded-xl min-h-[44px]"
                          >
                            <Phone className="h-4 w-4" aria-hidden="true" />
                            Ara
                          </a>
                          {showHours && (
                            <dl className="mt-3 pt-3 border-t border-border-hairline space-y-1">
                              {clinic.hours.list.map((item, index) => (
                                <div key={index} className="flex justify-between gap-3">
                                  <dt className="text-sm text-text-muted">{item.days}</dt>
                                  <dd className="text-sm font-semibold text-deep-forest text-right">{item.time}</dd>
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
                    <div className="surface-ivory border border-border rounded-2xl p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                          <Mail className="h-5 w-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-display font-semibold text-h4 text-deep-forest mb-1"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            E-posta
                          </h2>
                          <a
                            href={`mailto:${clinic.contact.email}`}
                            className="block text-text hover:text-champagne transition-colors truncate mb-1"
                          >
                            {clinic.contact.email}
                          </a>
                          <p className="text-xs text-text-muted">7/24 mesaj gönderebilirsiniz, iş günü içinde dönüş yapılır</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* WhatsApp CTA */}
                  {showWhatsApp && (
                    <a
                      href={clinic.contact.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block surface-ivory border border-border rounded-2xl p-4 transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600" aria-hidden="true">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.247-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.67-.297-.472-.324-.525-.398-.628-.073-.101-.174-.202-.272-.378-.098-.174-.098-.274-.073-.348.025-.074.149-.272.373-.756.298-.497.421-.52.67-.547.248-.027.497-.054.745-.054.248 0 .497.027.745.054.174.027.401.076.87.477.418.35 1.22 1.583 1.394 1.787.174.201.401.521.67.816.297.272.57.64.57 1.135 0 .434-.149.84-.52 1.166-.372.324-.89.547-1.595.547-.712 0-1.36-.124-1.872-.349-.571-.227-1.134-.562-1.463-.856-.329-.297-.57-.497-.792-.67-.222-.174-.547-.324-.89-.497-.372-.174-.718-.297-1.22-.297-.418 0-.89.149-1.265.348-.373.222-.745.445-1.117.445-.273 0-.571-.074-.816-.223-.248-.149-.472-.297-.67-.373-.198-.074-.421-.073-.745-.073-.324 0-.598.074-.871.222-.272.148-.547.422-.745.718-.198.297-.297.547-.372.77-.074.222-.074.372-.05.472.024.074.198.223.472.57.273.324.497.67.67.917.174.272.324.52.398.697.073.198.05.398-.024.52l-.817 1.413c-.099.174-.272.372-.446.546-.297.297-.767.766-1.516 1.393-.665.562-1.361 1.083-1.977 1.413-.547.298-1.14.497-1.761.625-.433.085-.89.124-1.342.124-.52 0-.966-.073-1.36-.248-.297-.149-.598-.373-.87-.646-.272-.248-.446-.521-.52-.793-.074-.247-.074-.497-.025-.67.05-.174.223-.348.497-.52.273-.198.619-.398 1.065-.625.421-.227.817-.472 1.265-.745.397-.272.89-.497 1.516-.77.546-.248 1.14-.373 1.843-.398.618-.025 1.237.05 1.733.248.572.222 1.093.547 1.49.945.398.373.719.866.817 1.46.099.598.074 1.223-.074 1.843-.149.547-.497 1.042-1.017 1.413-.52.373-1.19.624-2.006.916-.745.248-1.516.348-2.26.348-.398 0-.793-.05-.173-.174z" />
                          </svg>
                        </span>
                        <div className="flex-1">
                          <h3 className="font-display font-semibold text-h4 text-deep-forest"
                              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                            WhatsApp'tan Yazın
                          </h3>
                          <p className="text-text-muted text-sm mt-1">Anında mesajlaşma için tıklayın, hızlıca dönüş alalım</p>
                        </div>
                        <ArrowRight className="h-5 w-5 mt-1 text-champagne flex-shrink-0" aria-hidden="true" />
                      </div>
                    </a>
                  )}

                  {/* Working Hours - shown with phone if both available, else standalone */}
                  {showHours && !showPhone && (
                    <div className="surface-ivory border border-border rounded-2xl p-4">
                      <h2 className="font-display font-semibold text-h4 text-deep-forest mb-3 flex items-center gap-2"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        <Clock className="h-5 w-5 text-champagne" aria-hidden="true" />
                        Çalışma Saatlerimiz
                      </h2>
                      <dl className="space-y-2">
                        {clinic.hours.list.map((item, index) => (
                          <div key={index} className="flex justify-between gap-4 py-1.5 border-t border-border-hairline last:border-b-0">
                            <dt className="text-text-muted">{item.days}</dt>
                            <dd className="font-medium text-text text-right">{item.time}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>

                {/* If no contact info is publishable, show placeholder */}
                {!showAddress && !showPhone && !showEmail && !showWhatsApp && !showHours && (
                  <div className="surface-ivory border border-border rounded-2xl p-5 text-center">
                    <MapPin className="h-10 w-10 mx-auto mb-3 text-text-muted/50" aria-hidden="true" />
                    <h3 className="font-display font-semibold text-h4 text-deep-forest mb-2"
                        style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                      İletişim Bilgileri Doğrulanıyor
                    </h3>
                    <p className="text-text-muted">
                      Güncel iletişim bilgileri ve çalışma saatlerimiz yakında yayınlanacaktır.
                      Randevu ve sorularınız için formu kullanabilirsiniz.
                    </p>
                  </div>
                )}
              </div>

              {/* Right column - Form */}
              <div className="lg:col-span-7">
                <div className="surface-ivory border border-border rounded-2xl p-5 lg:p-8 max-w-full overflow-hidden">
                  <h2 className="font-display font-semibold text-h2 lg:text-h1 text-deep-forest mb-5"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Bize Mesaj Gönderin
                  </h2>
                  <p className="text-text-muted mb-6 max-w-xl">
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
                        className="inline-flex items-center justify-center px-5 py-2.5 border-2 border-border text-text font-semibold rounded-xl hover:border-primary hover:bg-primary/5 transition-colors min-h-[44px] w-full sm:w-auto"
                      >
                        Randevu Al
                      </a>
                    </div>
                  </form>

                  {/* KVKK Notice */}
                  <p className="mt-6 text-xs leading-relaxed text-text-muted text-center">
                    Formu göndererek <Link href="/kvkk" className="text-forest underline underline-offset-2 hover:text-champagne">KVKK Aydınlatma Metni</Link>'ni okuduğunuzu ve kişisel verilerinizin işlenmesini onayladığınızı kabul etmiş olursunuz.
                  </p>
                </div>
              </div>
            </div>

            {/* Map section - only if address is publishable */}
            {showMap && (
              <div className="mt-12">
                <div className="surface-ivory border border-border rounded-2xl overflow-hidden">
                  <a
                    href={clinic.location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block aspect-video lg:aspect-[16/9] flex items-center justify-center p-6 transition-colors hover:bg-champagne/5"
                  >
                    <div className="text-center max-w-md">
                      <MapPin className="h-12 w-12 mx-auto mb-3 text-champagne/50" aria-hidden="true" />
                      <h3 className="font-display font-semibold text-h3 text-deep-forest mb-2"
                          style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                        Konumumuzu Haritada Görün
                      </h3>
                      <p className="text-text-muted mb-3">
                        {clinic.location.full}
                      </p>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group">
                        Google Haritalar'da aç
                        <MapPinIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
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
