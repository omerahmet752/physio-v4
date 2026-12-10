import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import { clinic, verifiedSocialLinks, isContactPublishable } from '@/lib/clinic';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

const footerNavigation = {
  hizmetler: [
    { name: 'Ortopedik Rehabilitasyon', href: '/hizmetler/ortopedik-rehabilitasyon' },
    { name: 'Nörolojik Rehabilitasyon', href: '/hizmetler/norolojik-rehabilitasyon' },
    { name: 'Spor Fizyoterapisi', href: '/hizmetler/spor-fizyoterapi' },
    { name: 'Manuel Terapi', href: '/hizmetler/manuel-terapi' },
    { name: 'Geriatrik Rehabilitasyon', href: '/hizmetler/geriatrik-rehabilitasyon' },
    { name: 'Evde Fizyoterapi', href: '/hizmetler/evde-fizyoterapi' },
  ],
  hastaliklar: [
    { name: 'Bel Ağrısı', href: '/hastaliklar/bel-agrisi' },
    { name: 'Boyun Ağrısı', href: '/hastaliklar/boyun-agrisi' },
    { name: 'Diz Ağrısı', href: '/hastaliklar/diz-agrisi' },
    { name: 'Omuz Ağrısı', href: '/hastaliklar/omuz-agrisi' },
    { name: 'Kireçlenme', href: '/hastaliklar/kireclenme' },
    { name: 'Skolyoz', href: '/hastaliklar/skolyoz' },
  ],
  diger: [
    { name: 'Hakkında', href: '/#hakkinda' },
    { name: 'Fiyatlar', href: '/fiyatlar' },
    { name: 'Yazılar', href: '/blog' },
    { name: 'SSS', href: '/#sss' },
    { name: 'İletişim', href: '/iletisim' },
  ],
};

const socialIcons: Record<string, React.ComponentType<LucideProps>> = {
  Facebook,
  Instagram,
  Twitter,
  LinkedIn: Linkedin,
  Linkedin,
};

function SocialIcon({ name }: { name: string }) {
  if (name === 'WhatsApp') {
    return <WhatsAppIcon brandColor className="h-5 w-5" aria-hidden="true" />;
  }
  const Icon = socialIcons[name];
  return Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : null;
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const showContact = isContactPublishable(clinic.location.verified);

  return (
    <footer className="surface-deep-forest border-t border-white/10 pb-safe-area-inset-bottom" role="contentinfo">
      <div className="container-custom py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-6">
          {/* Clinic Info - wider */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-block">
              <span className="font-display font-semibold text-xl lg:text-2xl text-ivory leading-none">
                {clinic.therapist.name}
              </span>
              <span className="block text-[0.625rem] uppercase tracking-[0.22em] text-sage-light font-medium mt-1">
                Fizyoterapi
              </span>
            </Link>

            <p className="max-w-xs leading-relaxed text-ivory/80">
              {clinic.therapist.title} {clinic.therapist.name} yönetiminde, modern rehabilitasyon yaklaşımlarıyla hastalarımıza bireysel tedavi planları sunuyoruz.
            </p>

            <address className="not-italic space-y-2.5">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5 text-champagne" aria-hidden="true" />
                {showContact ? (
                  <span className="text-wrap-balance text-ivory/80">{clinic.location.full}</span>
                ) : (
                  <span className="text-wrap-balance text-sage-light">Adres doğrulanıyor — yakında yayınlanacak</span>
                )}
              </div>
              <a
                href={clinic.contact.phoneLink}
                className="flex items-center gap-3 text-champagne hover:text-ivory transition-colors"
              >
                <Phone className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                <span className="nowrap">{showContact ? clinic.contact.phone : 'Telefon doğrulanıyor'}</span>
              </a>
              {showContact && clinic.contact.email && (
                <a
                  href={`mailto:${clinic.contact.email}`}
                  className="flex items-center gap-3 text-champagne hover:text-ivory transition-colors"
                >
                  <Mail className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  <span className="text-xs md:text-sm break-all overflow-hidden text-ivory/80 max-w-full">{clinic.contact.email}</span>
                </a>
              )}
              {!showContact && (
                <p className="text-sage-light text-sm bg-white/5 px-3 py-2 rounded-lg border border-white/10">
                  İletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.
                </p>
              )}
            </address>

            {/* Social Links - only verified */}
            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              {verifiedSocialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="p-2 rounded-lg text-sage-light hover:text-champagne hover:bg-white/5 transition-colors"
                >
                  <SocialIcon name={social.name} />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <nav aria-label="Hizmetlerimiz">
            <h3 className="font-display font-semibold text-h4 mb-3 text-ivory">Hizmetler</h3>
            <ul className="space-y-2.5">
              {footerNavigation.hizmetler.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-champagne transition-colors text-sm text-ivory/80"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Conditions */}
          <nav aria-label="Hastalıklar">
            <h3 className="font-display font-semibold text-h4 mb-3 text-ivory">Hastalıklar</h3>
            <ul className="space-y-2.5">
              {footerNavigation.hastaliklar.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-champagne transition-colors text-sm text-ivory/80"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Other Links */}
          <nav aria-label="Diğer Sayfalar">
            <h3 className="font-display font-semibold text-h4 mb-3 text-ivory">Diğer</h3>
            <ul className="space-y-2.5">
              {footerNavigation.diger.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="hover:text-champagne transition-colors text-sm text-ivory/80"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Appointment CTA */}
          <div className="lg:col-span-1">
            <h3 className="font-display font-semibold text-h4 text-ivory mb-3">Randevu</h3>
            <p className="text-sage-light mb-5 text-sm">
              Değerlendirme randevusu için bize ulaşın.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/randevu"
                className="inline-flex items-center justify-center w-full sm:flex-1 px-3 py-3 bg-champagne text-deep-forest text-xs font-semibold uppercase tracking-[0.1em] min-h-[48px] hover:bg-transparent hover:border-2 hover:border-champagne hover:text-champagne transition-all duration-300 ease-out whitespace-nowrap max-w-full overflow-hidden"
              >
                Randevu Al
              </Link>
              <Link
                href="/iletisim"
                className="inline-flex items-center justify-center w-full sm:flex-1 px-3 py-3 border-2 border-white/20 text-ivory text-xs font-semibold uppercase tracking-[0.1em] min-h-[48px] hover:bg-white/10 hover:border-champagne hover:text-champagne transition-all duration-300 ease-out whitespace-nowrap max-w-full overflow-hidden"
              >
                İletişime Geçin
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-white/10">
          <div className="flex flex-row flex-wrap items-center justify-between gap-4">
            <p className="text-sage-light text-sm">
              © {currentYear} {clinic.clinicName}. Tüm hakları saklıdır.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <Link href="/kvkk" className="text-ivory/70 hover:text-champagne transition-colors text-sm whitespace-nowrap">
                KVKK / Gizlilik
              </Link>
              <Link href="/cerez-politikasi" className="text-ivory/70 hover:text-champagne transition-colors text-sm whitespace-nowrap">
                Çerez Politikası
              </Link>
              <Link
                href="https://www.linkedin.com/company/plentytech/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/70 hover:text-champagne transition-colors text-sm whitespace-nowrap flex items-center gap-1"
                aria-label="PlentyTech - Web geliştirme"
              >
                <span className="font-semibold text-champagne">PlentyTech</span>
                tarafından geliştirildi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}