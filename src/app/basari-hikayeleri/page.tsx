import { LegalPage, LegalNotice, LegalLinks } from '@/components/layout/LegalPage';

export const metadata = {
  title: 'Hasta Deneyimleri',
  description: 'Fizyoterapi süreçlerinde hastalarımızın geri bildirimleri ve ortak çalışma deneyimleri.',
  robots: 'noindex, nofollow',
};

export default function BasariHikayeleriPage() {
  return (
    <LegalPage
      title="Hasta Deneyimleri"
      description="Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Yönetmeliği uyarınca hasta yorumları ve başarı verileri paylaşılamamaktadır."
      eyebrow="Mevzuat Bilgilendirmesi"
      variant="dark"
    >
      <section>
        <h2>Mevzuat Bilgilendirmesi</h2>
        <p>
          <strong>Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Yönetmeliği</strong> (Resmi Gazete, 12 Kasım 2025, Sayı: 32722)
          madde 7 ve madde 10 uyarınca; sağlık hizmeti sunucularının reklam, tanıtım ve bilgilendirme faaliyetlerinde;
        </p>
        <ul>
          <li>Hasta referansları, yorumları, teşekkür mektupları veya videoları</li>
          <li>Tedavi başarı oranları, iyileşme süreleri, seans sayıları ile ilgili sayısal veriler</li>
          <li>"Kesin çözüm", "garantili tedavi", "tam iyileşme" gibi vaatkar ifadeler</li>
          <li>Öncesi-sonrası fotoğraflar, videolar veya ölçüm verileri</li>
          <li>Hasta memnuniyet oranları (örn. "%98 memnuniyet")</li>
        </ul>
        <p>
          gibi içeriklerin kullanımı yasaktır. Bu sayfa bu nedenle hasta deneyimi/referans içeriği barındırmamaktadır.
        </p>
      </section>

      <section>
        <h2>Şeffaflık İlkesi</h2>
        <p>
          Klinigimiz olarak hastalarımızın gizliliğini, KVKK ve sağlık verileri gizliliği kapsamında korumaktayız.
          Tedavi süreçleri, hastalarımız ile fizyoterapistimiz arasında gizli kalmak üzere yürütülür.
        </p>
      </section>

      <section>
        <h2>Bilgilendirme Kanallarımız</h2>
        <p>
          Hizmetlerimiz, yöntemlerimiz ve çalışma alanlarımız hakkında doğru, güncel ve mevzuata uygun bilgi almak için:
        </p>
        <ul>
          <li><a href="/hizmetler" className="text-primary hover:underline">Hizmetlerimiz</a> sayfasını inceleyebilirsiniz</li>
          <li><a href="/hastaliklar" className="text-primary hover:underline">Hastalıklar</a> bölümünden tedavi yaklaşımlarımızı öğrenebilirsiniz</li>
          <li><a href="/blog" className="text-primary hover:underline">Blog</a> sayfamızdan fizyoterapi hakkında bilimsel içeriklere ulaşabilirsiniz</li>
          <li><a href="/randevu" className="text-primary hover:underline">Randevu</a> alarak bireysel değerlendirme talebinde bulunabilirsiniz</li>
        </ul>
      </section>

      <section>
        <h2>İletişim</h2>
        <p>
          Mevzuat, yöntemler veya süreçler hakkında sorularınız için <a href="/iletisim" className="text-primary hover:underline">iletişim sayfamız</a> üzerinden bize ulaşabilirsiniz.
        </p>
      </section>

      <LegalNotice>
        Bu sayfa Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Yönetmeliği'ne uygunluk amacıyla hazırlanmıştır.
      </LegalNotice>

      <LegalLinks
        links={[
          { href: '/iletisim', label: 'İletişime Geçin' },
          { href: '/hizmetler', label: 'Hizmetlerimiz' },
        ]}
      />
    </LegalPage>
  );
}