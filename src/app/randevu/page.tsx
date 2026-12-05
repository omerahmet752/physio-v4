import type { Metadata } from 'next';
import { Header } from "@/components/layout/Header";
import Link from 'next/link';
import { Phone, MapPin, ArrowRight } from 'lucide-react';
import { BookingForm } from '@/components/forms/BookingForm';
import { clinic, isContactPublishable } from '@/lib/clinic';

export const metadata: Metadata = {
  title: 'Online Randevu Al',
  description:
    'Fizyoterapi randevunuzu online olarak kolayca alın. Uygun tarih ve saat seçin, randevu talebinizi iletin.',
};

export default function AppointmentPage() {
  // Check if contact info is publishable
  const showContact = isContactPublishable(clinic.location.verified);

  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {/* Page header - editorial, matches homepage language */}
        <section className="surface-ivory pt-20 pb-10 lg:pt-28 lg:pb-12" aria-labelledby="booking-heading">
          <div className="container-custom">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-5">
                <hr className="divider h-px bg-champagne" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                  Randevu
                </span>
              </div>
              <h1
                id="booking-heading"
                className="font-display font-semibold text-display-sm lg:text-display text-deep-forest leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Değerlendirme Randevusu<br />
                Oluşturun
              </h1>
              <p className="text-lg lg:text-xl text-text-muted leading-relaxed max-w-2xl">
                Size uygun tarihi ve saati seçin, randevu talebinizi iletin.
                Değerlendirme sonrası size özel bir protokol paylaşılır.
              </p>
            </div>
          </div>
        </section>

        {/* Booking form */}
        <section className="surface-white pb-12 lg:pb-16" aria-label="Randevu formu">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start overflow-hidden">
              <div className="lg:col-span-8 min-w-0">
                <div className="bg-surface border border-border rounded-2xl p-6 lg:p-10 shadow-soft">
                  <BookingForm />
                </div>
              </div>

              {/* Sidebar - alternative contact channels */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="surface-ivory border border-border rounded-2xl p-7">
                  <h2 className="font-display font-semibold text-h3 text-deep-forest mb-3"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Formu kullanmak istemiyorsanız
                  </h2>
                  <p className="text-text-muted text-sm leading-relaxed mb-6">
                    Doğrudan telefon veya WhatsApp üzerinden de randevu talebinizi iletebilirsiniz.
                  </p>

                  {showContact && (
                    <div className="space-y-3">
                      <a
                        href={clinic.contact.phoneLink}
                        className="flex items-center gap-3 p-4 bg-surface border border-border rounded-xl min-h-[56px] transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                      >
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <Phone className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-xs uppercase tracking-[0.14em] text-text-subtle">Telefon</span>
                          <span className="block font-medium text-text">{clinic.contact.phone}</span>
                        </span>
                      </a>

                      <a
                        href={clinic.contact.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-4 bg-surface border border-border rounded-xl min-h-[56px] transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                      >
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.247-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.67-.297-.472-.324-.525-.398-.628-.073-.101-.174-.202-.272-.378-.098-.174-.098-.274-.073-.348.025-.074.149-.272.373-.756.298-.497.421-.52.67-.547.248-.027.497-.054.745-.054.248 0 .497.027.745.054.174.027.401.076.87.477.418.35 1.22 1.583 1.394 1.787.174.201.401.521.67.816.297.272.57.64.57 1.135 0 .434-.149.84-.52 1.166-.372.324-.89.547-1.595.547-.712 0-1.36-.124-1.872-.349-.571-.227-1.134-.562-1.463-.856-.329-.297-.57-.497-.792-.67-.222-.174-.547-.324-.89-.497-.372-.174-.718-.297-1.22-.297-.418 0-.89.149-1.265.348-.373.222-.745.445-1.117.445-.273 0-.571-.074-.816-.223-.248-.149-.472-.297-.67-.373-.198-.074-.421-.073-.745-.073-.324 0-.598.074-.871.222-.272.148-.547.422-.745.718-.198.297-.297.547-.372.77-.074.222-.074.372-.05.472.024.074.198.223.472.57.273.324.497.67.67.917.174.272.324.52.398.697.073.198.05.398-.024.52l-.817 1.413c-.099.174-.272.372-.446.546-.297.297-.767.766-1.516 1.393-.665.562-1.361 1.083-1.977 1.413-.547.298-1.14.497-1.761.625-.433.085-.89.124-1.342.124-.52 0-.966-.073-1.36-.248-.297-.149-.598-.373-.87-.646-.272-.248-.446-.521-.52-.793-.074-.247-.074-.497-.025-.67.05-.174.223-.348.497-.52.273-.198.619-.398 1.065-.625.421-.227.817-.472 1.265-.745.397-.272.89-.497 1.516-.77.546-.248 1.14-.373 1.843-.398.618-.025 1.237.05 1.733.248.572.222 1.093.547 1.49.945.398.373.719.866.817 1.46.099.598.074 1.223-.074 1.843-.149.547-.497 1.042-1.017 1.413-.52.373-1.19.624-2.006.916-.745.248-1.516.348-2.26.348-.398 0-.793-.05-.173-.174z" />
                          </svg>
                        </span>
                        <span>
                          <span className="block text-xs uppercase tracking-[0.14em] text-text-subtle">WhatsApp</span>
                          <span className="block font-medium text-text">Mesaj gönderin</span>
                        </span>
                      </a>
                    </div>
                  )}

                  {!showContact && (
                    <p className="text-text-muted text-sm text-center">
                      Telefon ve WhatsApp iletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.
                    </p>
                  )}
                </div>

                {/* Clinic info */}
                <div className="surface-ivory border border-border rounded-2xl p-7">
                  <h2 className="font-display font-semibold text-h3 text-deep-forest mb-4"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Klinik Bilgileri
                  </h2>
                  <dl className="space-y-4 text-sm">
                    {showContact && (
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" aria-hidden="true" />
                        <div>
                          <dt className="text-text-subtle mb-0.5">Adres</dt>
                          <dd className="text-text-muted">{clinic.location.full}</dd>
                        </div>
                      </div>
                    )}
                    {showContact && (
                      <div>
                        <dt className="text-text-subtle mb-2">Çalışma Saatleri</dt>
                        <dd>
                          <ul className="space-y-1.5 text-text-muted">
                            {clinic.hours.list.map((h) => (
                              <li key={h.days} className="flex justify-between gap-4">
                                <span>{h.days}</span>
                                <span className="font-medium text-text">{h.time}</span>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <Link
                    href="/iletisim"
                    className="inline-flex items-center gap-2 mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors group"
                  >
                    İletişim bilgileri
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>

                {/* KVKK notice */}
                <div className="p-6 rounded-2xl border border-champagne/25 bg-champagne/5">
                  <p className="text-xs leading-relaxed text-text-muted">
                    Formu doldurarak{' '}
                    <Link href="/kvkk" className="text-forest underline underline-offset-2 hover:text-champagne">
                      KVKK Aydınlatma Metni
                    </Link>
                    &apos;ni okuduğunuzu ve kişisel verilerinizin randevu amacıyla işlenmesini onayladığınızı
                    belirtirsiniz. Formda yalnızca randevu için gerekli bilgiler istenir.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

/** Sabit header için üst boşluk */
function HeaderSpacer() {
  return <div className="h-20 lg:h-24" aria-hidden="true" />;
}