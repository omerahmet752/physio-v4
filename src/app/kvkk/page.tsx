import { LegalPage, LegalNotice, LegalLinks } from '@/components/layout/LegalPage';
import { clinic, isContactPublishable } from '@/lib/clinic';

export const metadata = {
  title: 'KVKK Aydınlatma Metni',
  description: 'Kişisel Verilerin Korunması Kanunu kapsamında aydınlatma metni.',
};

export default function KVKKPage() {
  const lastUpdated = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });

  // Check if contact info is publishable (for legal document requirements)
  const showContact = isContactPublishable(clinic.location.verified);

  return (
    <LegalPage
      title="KVKK Aydınlatma Metni"
      description="6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca, kişisel verilerinizin işlenmesi hususunda sizi aydınlatmak amacıyla hazırlanmıştır."
      lastUpdated={lastUpdated}
      variant="dark"
    >
      <section>
        <h2>1. Veri Sorumlusu</h2>
        <p>
          Bu Aydınlatma Metni, <strong>{clinic.therapist.name}</strong>
          {showContact ? ` (${clinic.location.district}, ${clinic.location.city})` : ' (İstanbul)'}
          tarafından, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, kişisel verilerinizin
          işlenmesi hususunda sizi aydınlatmak amacıyla hazırlanmıştır.
        </p>
      </section>

      <section>
        <h2>2. İşlenen Kişisel Veriler Kategorileri</h2>
        <p>Randevu ve hizmet süreçlerinde aşağıdaki veri kategorileri işlenebilir:</p>
        <ul>
          <li><strong>Kimlik Bilgileri:</strong> Ad, soyad</li>
          <li><strong>İletişim Bilgileri:</strong> Telefon, e-posta, adres (isteğe bağlı)</li>
          <li><strong>Sağlık Verileri (Özel Nitelikli):</strong> Tıbbi öykü, tanılar, ilaçlar, alerjiler, ameliyat öyküsü, acil sağlık hattı (112) kişisi/bilgileri</li>
          <li><strong>İşlem Güvenliği Bilgileri:</strong> IP adresi, tarayıcı bilgileri, çerezler, site kullanım verileri</li>
        </ul>
      </section>

      <section>
        <h2>3. Verilerin İşlenme Amacı</h2>
        <p>Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
        <ul>
          <li>Randevu alma, planlama ve hatırlatma</li>
          <li>Fizyoterapi değerlendirme ve tedavi planlaması</li>
          <li>Hasta takibi ve süreç yönetimi</li>
          <li>Yasal yükümlülüklerin yerine getirilmesi (Sağlık Hizmetleri Temel Kanunu vb.)</li>
          <li>İletişim ve bilgilendirme (SMS, e-posta, WhatsApp/iMessage)</li>
        </ul>
      </section>

      <section>
        <h2>4. Verilerin Aktarılması</h2>
        <p>Kişisel verileriniz:</p>
        <ul>
          <li>Yasal zorunluluklar kapsamında (adli/idiari makamlar, SGK, Sağlık Bakanlığı vb.)</li>
          <li>Açık rızanızla (diğer sağlık kurumları, danışman hekimler vb.)</li>
          <li>Hizmet sağlayan üçüncü taraf işlemcilerle (barındırma, yazılım, iletişim servisleri — KVKK uyarınca sözleşmeli)</li>
        </ul>
        <p>aktarılabilir.</p>
      </section>

      <section>
        <h2>5. Veri Toplama Yöntemi ve Hukuki Sebep</h2>
        <p>Verileriniz; web sitesi formları, randevu sistemleri, e-posta/telefon/WhatsApp/iMessage yoluyla,
          KVKK madde 5/2-f (sağlık hizmetlerinin planlanması/yönetilmesi) ve madde 6/3 (sağlık verileri)
          sebebiyle toplanmaktadır.</p>
      </section>

      <section>
        <h2>6. Kişisel Verilerin Saklanması ve İmha Edilmesi</h2>
        <ul>
          <li>Sağlık verileri: Sağlık Hizmetleri Temel Kanunu uyarınca <strong>minimum 15 yıl</strong></li>
          <li>İletişim/kimlik verileri: İlişki sürdüğü sürece ve yasal süreler dolana kadar</li>
          <li>İmha ve talefi: KVKK madde 7 uyarınca, amaç ortadan kalktığında ex officio veya talep üzerine</li>
        </ul>
      </section>

      <section>
        <h2>7. Kişinin Hakları (KVKK Madde 11)</h2>
        <p>Kişisel verilerinizin işlenmesiyle ilgili olarak şu haklarınız vardır:</p>
        <ol>
          <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
          <li>İşlenmişse buna ilişkin bilgi talep etme</li>
          <li>İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
          <li>Yurt içinde/yurt dışında aktarılan üçüncü kişileri bilme</li>
          <li>Eksik/yanlış işlenmişse düzeltme talep etme</li>
          <li>İmha ve tali̇f talep etme</li>
          <li>Otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
          <li>Kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme</li>
        </ol>
      </section>

      <section>
        <h2>8. Haklarınızın Kullanılması</h2>
        <p>Haklarınızı kullanmak için aşağıdaki kanallardan başvurabilirsiniz:</p>
        <ul>
          {showContact && (
            <li><strong>E-posta:</strong> <a href={`mailto:${clinic.contact.email}`} className="text-primary hover:underline">{clinic.contact.email}</a></li>
          )}
          {showContact && (
            <li><strong>Adres:</strong> {clinic.location.full}</li>
          )}
          {showContact && (
            <li><strong>Telefon:</strong> <a href={clinic.contact.phoneLink} className="text-primary hover:underline">{clinic.contact.phone}</a></li>
          )}
          {!showContact && (
            <li><em>İletişim bilgileri doğrulama tamamlandığında yayınlanacaktır.</em></li>
          )}
        </ul>
        <p>Başvurularınız en geç 30 gün içinde değerlendirilerek sonuçlandırılır.</p>
      </section>

      <section>
        <h2>9. Çerezler ve Benzer Teknolojiler</h2>
        <p>Web sitemizde oturum yönetimi, güvenlik ve analitik amaçlı çerezler kullanılmaktadır.
          Tarayıcı ayarlarınızdan çerezleri yönetebilirsiniz. Detaylar için{' '}
          <a href="/cerez-politikasi" className="text-primary hover:underline">Çerez Politikası</a> sayfamızı inceleyebilirsiniz.</p>
      </section>

      <section>
        <h2>10. Güvenlik Önlemleri</h2>
        <p>Kişisel verilerinizin güvenliğini sağlamak için; teknik ve idari önlemler (şifreleme, erişim kontrolü,
          personel eğitimi, düzenli yedekleme, güvenlik duvarı, SSL/TLS) alınmaktadır.</p>
      </section>

      <LegalNotice>
        Bu metin, KVKK madde 10 uyarınca hazırlanmıştır. Güncellemeler web sitesi üzerinden duyurulur.
      </LegalNotice>

      <LegalLinks
        links={[
          { href: '/iletisim', label: 'İletişime Geçin' },
          { href: '/cerez-politikasi', label: 'Çerez Politikası' },
        ]}
      />
    </LegalPage>
  );
}