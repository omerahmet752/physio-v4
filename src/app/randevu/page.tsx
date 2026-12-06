import type { Metadata } from 'next';
import { Header } from "@/components/layout/Header";
import Link from 'next/link';
import { Phone, MapPin, ArrowRight } from 'lucide-react';
import { BookingForm } from '@/components/forms/BookingForm';
import { clinic, isContactPublishable } from '@/lib/clinic';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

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
      <Header variant="dark" />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {/* Page header - editorial, matches homepage language */}
        <section className="surface-deep-forest pt-20 pb-10 lg:pt-28 lg:pb-12" aria-labelledby="booking-heading">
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
                className="font-display font-semibold text-display-sm lg:text-display text-ivory leading-[1.02] mb-6"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}
              >
                Değerlendirme Randevusu<br />
                Oluşturun
              </h1>
              <p className="text-lg lg:text-xl text-muted leading-relaxed max-w-2xl">
                Size uygun tarihi ve saati seçin, randevu talebinizi iletin.
                Değerlendirme sonrası size özel bir protokol paylaşılır.
              </p>
            </div>
          </div>
        </section>

        {/* Booking form */}
        <section className="surface-forest pb-12 lg:pb-16" aria-label="Randevu formu">
          <div className="container-custom">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start overflow-hidden">
              <div className="lg:col-span-8 min-w-0">
                <div className="bg-sage-dark border border-white/10 rounded-2xl p-4 lg:p-6 shadow-soft">
                  <BookingForm />
                </div>
              </div>

              {/* Sidebar - alternative contact channels */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                  <h2 className="font-display font-semibold text-h3 text-ivory mb-3"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Formu kullanmak istemiyorsanız
                  </h2>
                  <p className="text-muted text-sm leading-relaxed mb-6">
                    Doğrudan telefon veya WhatsApp üzerinden de randevu talebinizi iletebilirsiniz.
                  </p>

                  {showContact && (
                    <div className="space-y-2">
                      <a
                        href={clinic.contact.phoneLink}
                        className="flex items-center gap-3 p-3 bg-sage-dark border border-white/10 rounded-xl min-h-[48px] transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                      >
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <Phone className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs uppercase tracking-[0.14em] text-subtle">Telefon</span>
                          <span className="block font-medium text-ivory truncate">{clinic.contact.phone}</span>
                        </span>
                      </a>

                      <a
                        href={clinic.contact.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 bg-sage-dark border border-white/10 rounded-xl min-h-[48px] transition-colors hover:border-champagne/40 hover:bg-champagne/5"
                      >
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white">
                          <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs uppercase tracking-[0.14em] text-subtle">WhatsApp</span>
                          <span className="block font-medium text-ivory">Mesaj gönderin</span>
                        </span>
                      </a>
                    </div>
                  )}

                  {!showContact && (
                    <p className="text-muted text-sm text-center">
                      Telefon ve WhatsApp iletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.
                    </p>
                  )}
                </div>

                {/* Clinic info */}
                <div className="surface-sage-dark border border-white/10 rounded-2xl p-7">
                  <h2 className="font-display font-semibold text-h3 text-ivory mb-4"
                      style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                    Klinik Bilgileri
                  </h2>
                  <dl className="space-y-4 text-sm">
                    {showContact && (
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" aria-hidden="true" />
                        <div>
                          <dt className="text-subtle mb-0.5">Adres</dt>
                          <dd className="text-muted">{clinic.location.full}</dd>
                        </div>
                      </div>
                    )}
                    {showContact && (
                      <div>
                        <dt className="text-subtle mb-2">Çalışma Saatleri</dt>
                        <dd>
                          <ul className="space-y-1.5 text-muted">
                            {clinic.hours.list.map((h) => (
                              <li key={h.days} className="flex justify-between gap-4">
                                <span>{h.days}</span>
                                <span className="font-medium text-ivory">{h.time}</span>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <Link
                    href="/iletisim"
                    className="inline-flex items-center gap-2 mt-6 text-sm font-semibold uppercase tracking-[0.12em] text-sage-light hover:text-champagne transition-colors group"
                  >
                    İletişim bilgileri
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>

                {/* KVKK notice */}
                <div className="p-6 rounded-2xl border border-champagne/25 bg-champagne/5">
                  <p className="text-xs leading-relaxed text-muted">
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