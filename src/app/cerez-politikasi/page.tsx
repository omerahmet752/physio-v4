import { LegalPage, LegalNotice, LegalLinks } from '@/components/layout/LegalPage';
import { clinic, isContactPublishable } from '@/lib/clinic';

export const metadata = {
  title: 'Çerez Politikası',
  description: 'Web sitemizde kullanılan çerezler ve benzer teknolojiler hakkında bilgi.',
};

export default function CerezPolitikasiPage() {
  const lastUpdated = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });

  // Check if contact info is publishable
  const showContact = isContactPublishable(clinic.location.verified);

  return (
    <LegalPage
      title="Çerez Politikası"
      description="Web sitemizde kullanılan çerezler ve benzer teknolojiler hakkında bilgi."
      lastUpdated={lastUpdated}
      variant="dark"
    >
      <section>
        <h2>1. Çerez Nedir?</h2>
        <p>
          Çerezler (cookie), web siteleri tarafından kullanıcının cihazına (bilgisayar, telefon, tablet) kaydedilen
          küçük metin dosyalarıdır. Siteyi tekrar ziyaret ettiğinizde tarayıcınız bu dosyaları sunucuya gönderir,
          böylece site sizi tanır, tercihlerinizi hatırlar veya oturumunuzu açık tutar.
        </p>
      </section>

      <section>
        <h2>2. Hangi Çerezleri Kullanıyoruz?</h2>
        <p>Sitemizde aşağıdaki çerez kategorileri kullanılmaktadır:</p>

        <h3>a) Zorunlu / Oturum Çerezleri</h3>
        <p>Sitenin çalışması için gereklidir. Kullanıcı girişi, güvenlik, CSRF koruması, dil/tercih ayarları.</p>
        <ul>
          <li><code>next-auth.callback-url</code> — Kimlik doğrulama akışı</li>
          <li><code>next-auth.csrf-token</code> — CSRF koruması</li>
          <li><code>__session</code> / <code>__secure-session</code> — Oturum yönetimi</li>
          <li><code>theme</code> — Tema tercihi (açık/koyu/sistem)</li>
        </ul>

        <h3>b) Analitik / Performans Çerezleri</h3>
        <p>Site trafiğini, sayfa görüntülemelerini ve kullanıcı davranışlarını anonim olarak ölçmek için kullanılır.</p>
        <ul>
          <li><code>_ga</code>, <code>_ga_*</code> — Google Analytics (IP anonimleştirme aktif)</li>
          <li>Vercel Analytics / Speed Insights çerezleri (anonim)</li>
        </ul>

        <h3>c) İşlevsellik Çerezleri</h3>
        <p>Kullanıcı deneyimini iyileştirmek için (ör. randevu formu otomatik tamamlama, bildirim tercihleri).</p>

        <h3>d) Pazarlama / Hedefleme Çerezleri</h3>
        <p>Şu anda sitemizde üçüncü taraf pazarlama çerezi (Facebook Pixel, Google Ads vb.) kullanılmamaktadır.</p>
      </section>

      <section>
        <h2>3. Çerezleri Nasıl Yönetebilirsiniz?</h2>
        <p>Tarayıcı ayarlarından çerezleri görüntüleyebilir, silebilir veya engelleyebilirsiniz:</p>
        <ul>
          <li><strong>Chrome:</strong> Ayarlar → Gizlilik ve güvenlik → Çerezler ve diğer site verileri</li>
          <li><strong>Firefox:</strong> Ayarlar → Gizlilik ve Güvenlik → Çerezler ve Site Verileri</li>
          <li><strong>Safari:</strong> Tercihler → Gizlilik → Web Sitesi Verilerini Yönet</li>
          <li><strong>Edge:</strong> Ayarlar → Çerezler ve site izinleri → Çerezleri ve site verilerini yönet</li>
        </ul>
        <p>
          Zorunlu çerezleri engellerseniz site işlevleri (giriş, randevu, tema) çalışmayabilir.
        </p>
      </section>

      <section>
        <h2>4. Üçüncü Taraf Hizmetler</h2>
        <p>Aşağıdaki üçüncü taraf servisler çerez bırakabilir:</p>
        <ul>
          <li><strong>Google Analytics:</strong> Anonim kullanım analitiği (IP anonimleştirme aktif)</li>
          <li><strong>Vercel:</strong> Barındırma, analitiği, performans izleme</li>
          <li><strong>NextAuth.js:</strong> Kimlik doğrulama ve oturum yönetimi</li>
        </ul>
        <p>Bu servislerin kendi gizlilik politikaları geçerlidir.</p>
      </section>

      <section>
        <h2>5. Çerez Onayı ve Tercihleriniz</h2>
        <p>
          Siteye ilk girişinizde çerez banner'ı (varsa) üzerinden analitik çerezler için onayınız istenebilir.
          Onayınızı dilediğiniz zaman tarayıcı ayarlarından veya <a href="/kvkk" className="text-primary hover:underline">KVKK Aydınlatma Metni</a>
          sayfasındaki iletişim kanallarından geri çekebilirsiniz.
        </p>
      </section>

      <section>
        <h2>6. İletişim</h2>
        <p>Çerez politikası hakkında sorularınız için:</p>
        <ul>
          {showContact && (
            <li><strong>E-posta:</strong> <a href={`mailto:${clinic.contact.email}`} className="text-primary hover:underline">{clinic.contact.email}</a></li>
          )}
          {showContact && (
            <li><strong>Adres:</strong> {clinic.location.full}</li>
          )}
          {!showContact && (
            <li><em>İletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.</em></li>
          )}
        </ul>
      </section>

      <LegalNotice>
        Bu politika, KVKK kapsamında hazırlanmıştır.
      </LegalNotice>

      <LegalLinks
        links={[
          { href: '/iletisim', label: 'İletişime Geçin' },
          { href: '/kvkk', label: 'KVKK Aydınlatma Metni' },
        ]}
      />
    </LegalPage>
  );
}