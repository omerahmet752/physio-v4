# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: detailed-feature-check.spec.ts >> Detailed Feature Verification >> Notification bell - verify dropdown content and localStorage
- Location: e2e/detailed-feature-check.spec.ts:87:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Ana içeriğe atla" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - navigation "Ana navigasyon" [ref=e5]:
      - generic [ref=e6]:
        - link "Emine Sevde Çelenk" [ref=e7] [cursor=pointer]:
          - /url: /
        - generic [ref=e10]:
          - link "Hizmetler" [ref=e11] [cursor=pointer]:
            - /url: /hizmetler
          - link "Hastalıklar" [ref=e12] [cursor=pointer]:
            - /url: /hastaliklar
          - link "Yaklaşım" [ref=e13] [cursor=pointer]:
            - /url: /#yaklasim
          - link "Blog" [ref=e14] [cursor=pointer]:
            - /url: /blog
          - link "İletişim" [ref=e15] [cursor=pointer]:
            - /url: /iletisim
        - generic [ref=e16]:
          - button "Bildirimler" [ref=e17] [cursor=pointer]
          - link "Randevu" [ref=e21] [cursor=pointer]:
            - /url: /randevu
  - main [ref=e22]:
    - region "Hareketinize Değer Katın." [ref=e23]:
      - generic [ref=e29]:
        - generic [ref=e30]: Fizyoterapi · Maltepe, İstanbul
        - heading "Hareketinize Değer Katın." [level=1] [ref=e31]:
          - generic [ref=e32]: Hareketinize Değer
          - generic [ref=e33]: Katın.
        - paragraph [ref=e34]: Bireysel değerlendirme ve kişiye özel fizyoterapi yaklaşımı.
        - generic [ref=e35]:
          - link "Randevu Al" [ref=e36] [cursor=pointer]:
            - /url: /randevu
          - link "Çalışma Alanları" [ref=e37] [cursor=pointer]:
            - /url: "#hizmetler"
        - paragraph [ref=e38]: Kanıta Dayalı Protokoller · Hasta Odaklı
      - generic [ref=e40]: Keşfet
    - region "Fizyoterapist Emine Sevde Çelenk" [ref=e43]:
      - generic [ref=e45]:
        - img "Fizyoterapist Emine Sevde Çelenk" [ref=e51]
        - generic [ref=e52]:
          - generic [ref=e53]: Hakkında
          - heading "Fizyoterapist Emine Sevde Çelenk" [level=2] [ref=e55]: FizyoterapistEmine Sevde Çelenk
          - generic [ref=e56]:
            - paragraph [ref=e57]:
              - generic [ref=e58]: Fizyoterapist olarak ortopedik ve nörolojik rehabilitasyonda kapsamlı klinik deneyime sahibim.
              - generic [ref=e59]: Edindiğim kanıta dayalı protokolleri, her hasta için bireyselleştirilmiş tedavi planlarına dönüştürüyorum.
            - paragraph [ref=e60]:
              - generic [ref=e61]: Yaklaşımım; sorunun kaynağını tespit etmeye, hastayı sürecin merkezine koymaya ve sadece semptom değil, fonksiyonu hedeflemeye dayanır.
              - generic [ref=e62]: Manuel terapi, nörodinamik mobilizasyon ve kademeli egzersiz protokollerini birleştirerek, hastalarımın günlük yaşamlarına güvenli ve hedeflenen süreçte dönüşlerini sağlıyorum.
    - region "Çalışma Alanlarım" [ref=e63]:
      - generic [ref=e64]:
        - generic [ref=e65]:
          - generic [ref=e66]:
            - separator [aria-hidden] [ref=e67]
            - generic [ref=e68]: Çalışma Alanları
          - heading "Çalışma Alanlarım" [level=2] [ref=e69]: ÇalışmaAlanlarım
        - generic [ref=e70]:
          - article [ref=e71]:
            - generic [ref=e72]:
              - link "İlk Değerlendirme sayfasına git" [ref=e74] [cursor=pointer]:
                - /url: /hizmetler/ilk-degerlendirme
              - generic [aria-hidden] [ref=e75]: "01"
            - generic [ref=e76]:
              - heading "İlk Değerlendirme" [level=3] [ref=e77]
              - paragraph [ref=e78]: Kapsamlı fizyoterapi değerlendirmesi ve kişiselleştirilmiş tedavi planı.
              - link "Detaylı bilgi" [ref=e79] [cursor=pointer]:
                - /url: /hizmetler/ilk-degerlendirme
            - separator [aria-hidden] [ref=e82]
          - article [ref=e83]:
            - generic [ref=e84]:
              - link "Ortopedik Rehabilitasyon sayfasına git" [ref=e86] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
              - generic [aria-hidden] [ref=e87]: "02"
            - generic [ref=e88]:
              - heading "Ortopedik Rehabilitasyon" [level=3] [ref=e89]
              - paragraph [ref=e90]: Eklem, kas ve bağ yaralanmalarının cerrahi sonrası ve konservatif rehabilitasyonu.
              - link "Detaylı bilgi" [ref=e91] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
            - separator [aria-hidden] [ref=e94]
          - article [ref=e95]:
            - generic [ref=e96]:
              - link "Nörolojik Rehabilitasyon sayfasına git" [ref=e98] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
              - generic [aria-hidden] [ref=e99]: "03"
            - generic [ref=e100]:
              - heading "Nörolojik Rehabilitasyon" [level=3] [ref=e101]
              - paragraph [ref=e102]: İnme, MS, Parkinson ve sinir yaralanmalarında fonksiyonel kazandırma.
              - link "Detaylı bilgi" [ref=e103] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
            - separator [aria-hidden] [ref=e106]
          - article [ref=e107]:
            - generic [ref=e108]:
              - link "Spor Fizyoterapisi sayfasına git" [ref=e110] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapisi
              - generic [aria-hidden] [ref=e111]: "04"
            - generic [ref=e112]:
              - heading "Spor Fizyoterapisi" [level=3] [ref=e113]
              - paragraph [ref=e114]: Sporcu yaralanmalarında rehabilitasyon, performans optimizasyonu ve yaralanma önleme.
              - link "Detaylı bilgi" [ref=e115] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapisi
        - link "Tüm Hizmetleri Görüntüle" [ref=e119] [cursor=pointer]:
          - /url: /hizmetler
    - region "Fizyoterapi Sürecim" [ref=e120]:
      - generic [ref=e122]:
        - generic [ref=e123]:
          - progressbar [aria-hidden] [ref=e130]
          - generic [aria-hidden] [ref=e131]: "01"
        - generic [ref=e132]:
          - generic [ref=e133]:
            - generic [ref=e134]:
              - separator [aria-hidden] [ref=e135]
              - generic [ref=e136]: Süreç
            - heading "Fizyoterapi Sürecim" [level=2] [ref=e137]: FizyoterapiSürecim
          - generic [ref=e138]:
            - generic [aria-hidden] [ref=e139]: "01"
            - generic [ref=e140]: İlk adım
            - heading "Kapsamlı Değerlendirme" [level=3] [ref=e141]
            - generic [ref=e142]:
              - paragraph [ref=e143]: Öykü alma (anamnez), fiziksel muayene, hareket analizi, fonksiyonel testler ve hedef belirleme. Bu aşama süresince sorunun kaynağını tespit ederiz.
              - list [ref=e144]:
                - listitem [ref=e145]:
                  - generic [ref=e147]: Ayrıntılı hasta öyküsü
                - listitem [ref=e148]:
                  - generic [ref=e150]: Fiziksel muayene ve hareket analizi
                - listitem [ref=e151]:
                  - generic [ref=e153]: Fonksiyonel testler ve ölçümler
                - listitem [ref=e154]:
                  - generic [ref=e156]: Hedef belirleme ve protokol tasarımı
            - separator [aria-hidden] [ref=e157]
          - generic [ref=e158]:
            - generic [aria-hidden] [ref=e159]: "02"
            - generic [ref=e160]: Sizin için
            - heading "Bireysel Protokol ve Planlama" [level=3] [ref=e161]
            - generic [ref=e162]:
              - paragraph [ref=e163]: Kanıta dayalı, hastaya özel tedavi planı. Manuel terapi, kademeli egzersiz, motor kontrol, propriyosepsiyon ve ağrı eğitimi entegre edilir.
              - list [ref=e164]:
                - listitem [ref=e165]:
                  - generic [ref=e167]: Manuel terapi ve mobilizasyon teknikleri
                - listitem [ref=e168]:
                  - generic [ref=e170]: Kademeli egzersiz ve motor kontrol
                - listitem [ref=e171]:
                  - generic [ref=e173]: Propriyosepsiyon ve nörodinamik mobilizasyon
                - listitem [ref=e174]:
                  - generic [ref=e176]: Ağrı yönetimi ve hastaya eğitim
            - separator [aria-hidden] [ref=e177]
          - generic [ref=e178]:
            - generic [aria-hidden] [ref=e179]: "03"
            - generic [ref=e180]: Uygulama
            - heading "Fonksiyonel Rehabilitasyon" [level=3] [ref=e181]
            - generic [ref=e182]:
              - paragraph [ref=e183]: Fonksiyonel antrenman, spora özgü hareket eğitimi, yük toleransı geliştirme ve öz-yönetim becerileri kazandırma.
              - list [ref=e184]:
                - listitem [ref=e185]:
                  - generic [ref=e187]: Fonksiyonel antrenman ve hareket kalitesi
                - listitem [ref=e188]:
                  - generic [ref=e190]: Spora özgü hareket eğitimi
                - listitem [ref=e191]:
                  - generic [ref=e193]: Yük toleransı ve dayanıklılık geliştirme
                - listitem [ref=e194]:
                  - generic [ref=e196]: Öz-yönetim ve ev egzersizlerini bağımsız uygulama
            - separator [aria-hidden] [ref=e197]
          - generic [ref=e198]:
            - generic [aria-hidden] [ref=e199]: "04"
            - generic [ref=e200]: Süreklilik
            - heading "Günlük Yaşama Dönüş ve Uzun Vadeli Takip" [level=3] [ref=e201]
            - generic [ref=e202]:
              - paragraph [ref=e203]: Günlük yaşama ve spora güvenli dönüş, ev egzersiz programı güncellemesi, dönemsel kontrol seansları ve yeniden yaralanma önleme.
              - list [ref=e204]:
                - listitem [ref=e205]:
                  - generic [ref=e207]: Günlük yaşama ve spora güvenli dönüş
                - listitem [ref=e208]:
                  - generic [ref=e210]: Ev egzersiz programı güncellemesi
                - listitem [ref=e211]:
                  - generic [ref=e213]: Dönemsel kontrol seansları
                - listitem [ref=e214]:
                  - generic [ref=e216]: Yeniden yaralanma önleme stratejileri
          - paragraph [ref=e217]:
            - strong [ref=e218]: "Önemli:"
            - text: Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
    - region "Seçilmiş Yazılar" [ref=e219]:
      - generic [ref=e220]:
        - generic [ref=e221]:
          - generic [ref=e222]:
            - generic [ref=e223]:
              - separator [aria-hidden] [ref=e224]
              - generic [ref=e225]: Bilgilendirme
            - heading "Seçilmiş Yazılar" [level=2] [ref=e226]: SeçilmişYazılar
          - link "Tüm yazılar" [ref=e227] [cursor=pointer]:
            - /url: /blog
        - generic [ref=e230]:
          - article [ref=e231]:
            - link [ref=e234] [cursor=pointer]:
              - /url: /blog/spor-yaralanmalari
              - 'img "Yazı görseli: Spor Yaralanmalarında Fizyoterapi: Kriter Tabanlı Spora Dönüş" [ref=e235]'
            - generic [ref=e236]:
              - generic [ref=e237]:
                - generic [ref=e238]: Spor Fizyoterapisi
                - time [ref=e239]: 10 Ocak 2025
              - link [ref=e242] [cursor=pointer]:
                - /url: /blog/spor-yaralanmalari
                - 'heading "Spor Yaralanmalarında Fizyoterapi: Kriter Tabanlı Spora Dönüş" [level=3] [ref=e243]'
              - paragraph [ref=e244]: Sporcularda yaygın yaralanmaların tedavi protokolleri, kriter tabanlı spora dönüş süreci ve önleme stratejileri.
              - link "Devamını oku" [ref=e245] [cursor=pointer]:
                - /url: /blog/spor-yaralanmalari
          - separator [aria-hidden] [ref=e248]
          - generic [ref=e249]:
            - article [ref=e250]:
              - link [ref=e253] [cursor=pointer]:
                - /url: /blog/bel-agrisi-onleme
                - 'img "Yazı görseli: Bel Ağrısını Önlemek İçin 7 Altın Kural" [ref=e254]'
              - generic [ref=e255]:
                - generic [ref=e256]:
                  - generic [ref=e257]: Önleme
                  - time [ref=e258]: 20 Aralık 2024
                - link [ref=e261] [cursor=pointer]:
                  - /url: /blog/bel-agrisi-onleme
                  - heading "Bel Ağrısını Önlemek İçin 7 Altın Kural" [level=3] [ref=e262]
                - paragraph [ref=e263]: Günlük yaşantınızda bel ağrısını önlemeye ve koruyucu egzersizlere yönelik bilimsel temelli pratik öneriler.
                - link "Devamını oku" [ref=e264] [cursor=pointer]:
                  - /url: /blog/bel-agrisi-onleme
            - article [ref=e267]:
              - link [ref=e270] [cursor=pointer]:
                - /url: /blog/fizyoterapi-nedir
                - 'img "Yazı görseli: Fizyoterapi Nedir? Kapsamlı Rehber" [ref=e271]'
              - generic [ref=e272]:
                - generic [ref=e273]:
                  - generic [ref=e274]: Genel
                  - time [ref=e275]: 15 Aralık 2024
                - link [ref=e278] [cursor=pointer]:
                  - /url: /blog/fizyoterapi-nedir
                  - heading "Fizyoterapi Nedir? Kapsamlı Rehber" [level=3] [ref=e279]
                - paragraph [ref=e280]: Fizyoterapinin tanımı, uygulama alanları, faydaları ve tedavi süreci hakkında bilmeniz gereken her şey.
                - link "Devamını oku" [ref=e281] [cursor=pointer]:
                  - /url: /blog/fizyoterapi-nedir
    - region "Sık Sorulan Sorular" [ref=e284]:
      - generic [ref=e285]:
        - generic [ref=e286]:
          - generic [ref=e287]:
            - separator [aria-hidden] [ref=e288]
            - generic [ref=e289]: Sık Sorulanlar
          - heading "Sık Sorulan Sorular" [level=2] [ref=e290]: Sık SorulanSorular
        - generic [ref=e291]:
          - generic [ref=e292]:
            - heading [level=3] [ref=e295]:
              - button "İlk randevuda ne olur? Ne getirmeliyim?" [ref=e296] [cursor=pointer]
            - heading [level=3] [ref=e302]:
              - button "Tedavi süreci nasıl işler? Kaç seans gerekir?" [ref=e303] [cursor=pointer]
            - heading [level=3] [ref=e309]:
              - button "Sosyal Güvenlik Kurumu (SGK) ve özel sigorta kapsamında mı?" [ref=e310] [cursor=pointer]
            - heading [level=3] [ref=e316]:
              - button "Randevumu nasıl iptal / erteleyebilirim?" [ref=e317] [cursor=pointer]
            - heading [level=3] [ref=e323]:
              - button "Ev egzersiz programı verilir mi?" [ref=e324] [cursor=pointer]
            - heading [level=3] [ref=e330]:
              - button "Acil durum / ani ağrı şikayetinde ne yapmalıyım?" [ref=e331] [cursor=pointer]
            - heading [level=3] [ref=e337]:
              - button "Online / video konsültasyon (tele-rehabilitasyon) yapıyor musunuz?" [ref=e338] [cursor=pointer]
            - heading [level=3] [ref=e344]:
              - button "Klinik nerede? Park yeri var mı?" [ref=e345] [cursor=pointer]
          - generic [ref=e349]:
            - heading "Sorunuz Cevaplanmadı mı?" [level=3] [ref=e350]
            - paragraph [ref=e351]: WhatsApp, telefon veya e-posta ile bize ulaşın. En kısa sürede size dönelim.
            - generic [ref=e352]:
              - link "İletişim Sayfası" [ref=e353] [cursor=pointer]:
                - /url: /iletisim
              - link "Randevu Al" [ref=e354] [cursor=pointer]:
                - /url: /randevu
    - region "İletişime Geçin" [ref=e355]:
      - generic [ref=e359]:
        - generic [ref=e360]:
          - separator [aria-hidden] [ref=e361]
          - generic [ref=e362]: İletişim
          - heading "İletişime Geçin" [level=2] [ref=e363]: İletişimeGeçin
        - generic [ref=e365]:
          - generic [ref=e371]:
            - heading "Adres" [level=3] [ref=e372]
            - generic [ref=e373]: Tınaztepe Sk. No:24 D:1, Cevizli, 34854 Maltepe/İstanbul
          - link [ref=e374] [cursor=pointer]:
            - /url: tel:+905356842381
            - generic [ref=e378]:
              - heading "Telefon" [level=3] [ref=e379]
              - paragraph [ref=e380]: +90 535 684 23 81
          - link [ref=e381] [cursor=pointer]:
            - /url: mailto:merhaba@eminesevdecelenk.com
            - generic [ref=e386]:
              - heading "E-posta" [level=3] [ref=e387]
              - paragraph [ref=e388]: merhaba@eminesevdecelenk.com
          - generic [ref=e389]:
            - heading "Çalışma Saatleri" [level=3] [ref=e390]
            - generic [ref=e391]:
              - generic [ref=e392]:
                - term [ref=e393]: Pazartesi – Cuma
                - definition [ref=e394]: 09:00 – 18:00
              - generic [ref=e398]:
                - term [ref=e399]: Cumartesi
                - definition [ref=e400]: 09:00 – 14:00
              - generic [ref=e404]:
                - term [ref=e405]: Pazar
                - definition [ref=e406]: Kapalı
        - generic [ref=e411]:
          - heading "Randevu Alın" [level=3] [ref=e412]
          - paragraph [ref=e413]: Değerlendirme randevunuz için formu doldurun, bize telefon edin ya da WhatsApp'tan yazın. Size en uygun zamanı birlikte belirleyelim.
          - generic [ref=e414]:
            - link "Online Randevu Sistemi" [ref=e415] [cursor=pointer]:
              - /url: /randevu
            - 'link "Şimdi Ara: +90 535 684 23 81" [ref=e416] [cursor=pointer]':
              - /url: tel:+905356842381
            - link "WhatsApp ile Yaz" [ref=e419] [cursor=pointer]:
              - /url: https://wa.me/905356842381
  - contentinfo [ref=e422]:
    - generic [ref=e423]:
      - generic [ref=e424]:
        - generic [ref=e425]:
          - link "Emine Sevde Çelenk Fizyoterapi" [ref=e426] [cursor=pointer]:
            - /url: /
            - text: Emine Sevde Çelenk
            - generic [ref=e427]: Fizyoterapi
          - paragraph [ref=e428]: Fizyoterapist Emine Sevde Çelenk yönetiminde, modern rehabilitasyon yaklaşımlarıyla hastalarımıza bireysel tedavi planları sunuyoruz.
          - generic [ref=e429]:
            - generic [ref=e430]: Tınaztepe Sk. No:24 D:1, Cevizli, 34854 Maltepe/İstanbul
            - link "+90 535 684 23 81" [ref=e435] [cursor=pointer]:
              - /url: tel:+905356842381
            - link "merhaba@eminesevdecelenk.com" [ref=e439] [cursor=pointer]:
              - /url: mailto:merhaba@eminesevdecelenk.com
          - generic [ref=e444]:
            - link "Instagram" [ref=e445] [cursor=pointer]:
              - /url: https://instagram.com/eminesevdecelenk
            - link "LinkedIn" [ref=e449] [cursor=pointer]:
              - /url: https://linkedin.com/in/eminesevdecelenk
            - link "WhatsApp" [ref=e450] [cursor=pointer]:
              - /url: https://wa.me/905356842381
        - navigation "Hizmetlerimiz" [ref=e453]:
          - heading "Hizmetler" [level=3] [ref=e454]
          - list [ref=e455]:
            - listitem [ref=e456]:
              - link "Ortopedik Rehabilitasyon" [ref=e457] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
            - listitem [ref=e458]:
              - link "Nörolojik Rehabilitasyon" [ref=e459] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
            - listitem [ref=e460]:
              - link "Spor Fizyoterapisi" [ref=e461] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapi
            - listitem [ref=e462]:
              - link "Manuel Terapi" [ref=e463] [cursor=pointer]:
                - /url: /hizmetler/manuel-terapi
            - listitem [ref=e464]:
              - link "Geriatrik Rehabilitasyon" [ref=e465] [cursor=pointer]:
                - /url: /hizmetler/geriatrik-rehabilitasyon
            - listitem [ref=e466]:
              - link "Evde Fizyoterapi" [ref=e467] [cursor=pointer]:
                - /url: /hizmetler/evde-fizyoterapi
        - navigation "Hastalıklar" [ref=e468]:
          - heading "Hastalıklar" [level=3] [ref=e469]
          - list [ref=e470]:
            - listitem [ref=e471]:
              - link "Bel Ağrısı" [ref=e472] [cursor=pointer]:
                - /url: /hastaliklar/bel-agrisi
            - listitem [ref=e473]:
              - link "Boyun Ağrısı" [ref=e474] [cursor=pointer]:
                - /url: /hastaliklar/boyun-agrisi
            - listitem [ref=e475]:
              - link "Diz Ağrısı" [ref=e476] [cursor=pointer]:
                - /url: /hastaliklar/diz-agrisi
            - listitem [ref=e477]:
              - link "Omuz Ağrısı" [ref=e478] [cursor=pointer]:
                - /url: /hastaliklar/omuz-agrisi
            - listitem [ref=e479]:
              - link "Kireçlenme" [ref=e480] [cursor=pointer]:
                - /url: /hastaliklar/kireclenme
            - listitem [ref=e481]:
              - link "Skolyoz" [ref=e482] [cursor=pointer]:
                - /url: /hastaliklar/skolyoz
        - navigation "Diğer Sayfalar" [ref=e483]:
          - heading "Diğer" [level=3] [ref=e484]
          - list [ref=e485]:
            - listitem [ref=e486]:
              - link "Hakkında" [ref=e487] [cursor=pointer]:
                - /url: /#hakkinda
            - listitem [ref=e488]:
              - link "Fiyatlar" [ref=e489] [cursor=pointer]:
                - /url: /fiyatlar
            - listitem [ref=e490]:
              - link "Yazılar" [ref=e491] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e492]:
              - link "SSS" [ref=e493] [cursor=pointer]:
                - /url: /#sss
            - listitem [ref=e494]:
              - link "İletişim" [ref=e495] [cursor=pointer]:
                - /url: /iletisim
        - generic [ref=e496]:
          - heading "Randevu" [level=3] [ref=e497]
          - paragraph [ref=e498]: Değerlendirme randevusu için bize ulaşın.
          - generic [ref=e499]:
            - link "Randevu Al" [ref=e500] [cursor=pointer]:
              - /url: /randevu
            - link "İletişime Geçin" [ref=e501] [cursor=pointer]:
              - /url: /iletisim
      - generic [ref=e503]:
        - paragraph [ref=e504]: © 2026 Emine Sevde Çelenk Fizyoterapi. Tüm hakları saklıdır.
        - generic [ref=e505]:
          - link "KVKK / Gizlilik" [ref=e506] [cursor=pointer]:
            - /url: /kvkk
          - link "Çerez Politikası" [ref=e507] [cursor=pointer]:
            - /url: /cerez-politikasi
  - button "Asistanı aç - Sorularınız mı var? Size en uygun randevuyu birlikte oluşturalım" [ref=e508] [cursor=pointer]
  - alert [ref=e511]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | const BASE_URL = 'https://physio-v2-preview.vercel.app';
  4   | 
  5   | test.describe('Detailed Feature Verification', () => {
  6   |   let consoleErrors: string[] = [];
  7   | 
  8   |   test.beforeEach(async ({ page }) => {
  9   |     consoleErrors = [];
  10  |     page.on('console', msg => {
  11  |       if (msg.type() === 'error' && !msg.text().includes('favicon') && !msg.text().includes('manifest')) {
  12  |         consoleErrors.push(msg.text());
  13  |       }
  14  |     });
  15  |     page.on('pageerror', error => {
  16  |       consoleErrors.push(`Page Error: ${error.message}`);
  17  |     });
  18  |   });
  19  | 
  20  |   test.afterEach(() => {
  21  |     if (consoleErrors.length > 0) {
  22  |       console.log('\n=== CONSOLE ERRORS ===');
  23  |       consoleErrors.forEach(e => console.log('ERROR:', e));
  24  |     }
  25  |   });
  26  | 
  27  |   test('Booking flow - complete Type → Date → Time → Details → Confirm', async ({ page }) => {
  28  |     await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  29  |     await page.waitForTimeout(2000);
  30  | 
  31  |     // Open assistant
  32  |     const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
  33  |     await expect(assistantBubble).toBeVisible();
  34  |     await assistantBubble.click();
  35  |     await page.waitForTimeout(1000);
  36  | 
  37  |     // Click Randevu Al
  38  |     const randevuBtn = page.locator('button:has-text("Randevu Al"), button:has-text("Randevu al"), button:has-text("RANDEVU AL")').first();
  39  |     await expect(randevuBtn).toBeVisible();
  40  |     await randevuBtn.click();
  41  |     await page.waitForTimeout(2000);
  42  | 
  43  |     // Step 1: Type selection - should see service types
  44  |     let content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
  45  |     console.log('Step 1 - Type selection:', content?.substring(0, 300));
  46  | 
  47  |     // Click a service type (e.g., "Fizyoterapi" or first available)
  48  |     const serviceTypeBtn = page.locator('button:has-text("Fizyoterapi"), button:has-text("Manuel Terapi"), button:has-text("Egze"), [role="button"]').first();
  49  |     if (await serviceTypeBtn.count() > 0) {
  50  |       await serviceTypeBtn.click();
  51  |       await page.waitForTimeout(1500);
  52  |     }
  53  | 
  54  |     // Step 2: Date selection
  55  |     content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
  56  |     console.log('Step 2 - Date selection:', content?.substring(0, 300));
  57  | 
  58  |     // Click a date (first available)
  59  |     const dateBtn = page.locator('button[role="gridcell"]:not([aria-disabled="true"]), button:has-text("1"), button:has-text("2"), button:has-text("3")').first();
  60  |     if (await dateBtn.count() > 0) {
  61  |       await dateBtn.click();
  62  |       await page.waitForTimeout(1500);
  63  |     }
  64  | 
  65  |     // Step 3: Time selection
  66  |     content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
  67  |     console.log('Step 3 - Time selection:', content?.substring(0, 300));
  68  | 
  69  |     // Click a time slot
  70  |     const timeBtn = page.locator('button:has-text(":"), button[class*="time"]').first();
  71  |     if (await timeBtn.count() > 0) {
  72  |       await timeBtn.click();
  73  |       await page.waitForTimeout(1500);
  74  |     }
  75  | 
  76  |     // Step 4: Details
  77  |     content = await page.locator('[class*="assistant"], [role="dialog"]').first().textContent();
  78  |     console.log('Step 4 - Details:', content?.substring(0, 300));
  79  | 
  80  |     // Step 5: Confirm
  81  |     const confirmBtn = page.locator('button:has-text("Onayla"), button:has-text("Confirm"), button:has-text("Tamamla")').first();
  82  |     if (await confirmBtn.count() > 0) {
  83  |       console.log('Confirm button found');
  84  |     }
  85  |   });
  86  | 
  87  |   test('Notification bell - verify dropdown content and localStorage', async ({ page }) => {
  88  |     await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  89  |     await page.waitForTimeout(2000);
  90  | 
  91  |     const notificationBell = page.locator('button[aria-label*="Bildirim"], button[aria-label*="Notification"], [class*="notification-bell"], [class*="NotificationBell"]').first();
  92  | 
  93  |     if (await notificationBell.count() > 0) {
  94  |       // Check for badge before adding
  95  |       const badgeBefore = await notificationBell.locator('[class*="badge"], [class*="count"], [data-count]').textContent().catch(() => 'none');
  96  |       console.log('Badge before:', badgeBefore);
  97  | 
  98  |       // Click to open dropdown
> 99  |       await notificationBell.click();
      |                              ^ Error: locator.click: Target page, context or browser has been closed
  100 |       await page.waitForTimeout(1000);
  101 | 
  102 |       const dropdown = page.locator('[role="menu"], [class*="dropdown"], [class*="notification-dropdown"], [data-testid="notification-dropdown"]').first();
  103 |       if (await dropdown.isVisible()) {
  104 |         const dropdownContent = await dropdown.textContent();
  105 |         console.log('Dropdown content:', dropdownContent?.substring(0, 500));
  106 | 
  107 |         // Check for "Tümünü okundu olarak işaretle" or similar
  108 |         const markAllRead = dropdown.locator('button:has-text("Tümünü"), button:has-text("Mark all")').first();
  109 |         console.log('Mark all read button exists:', await markAllRead.count() > 0);
  110 |       }
  111 | 
  112 |       // Close dropdown
  113 |       await page.keyboard.press('Escape');
  114 |       await page.waitForTimeout(500);
  115 | 
  116 |       // Add notification via console
  117 |       await page.evaluate(() => {
  118 |         if (typeof window.__addVisitorNotification === 'function') {
  119 |           window.__addVisitorNotification({type: 'info', title: 'Test', message: 'Test mesajı'});
  120 |         }
  121 |       });
  122 |       await page.waitForTimeout(1000);
  123 | 
  124 |       // Check badge after
  125 |       const badgeAfter = await notificationBell.locator('[class*="badge"], [class*="count"], [data-count]').textContent().catch(() => 'none');
  126 |       console.log('Badge after:', badgeAfter);
  127 | 
  128 |       // Open dropdown again to see new notification
  129 |       await notificationBell.click();
  130 |       await page.waitForTimeout(500);
  131 | 
  132 |       const dropdown2 = page.locator('[role="menu"], [class*="dropdown"], [class*="notification-dropdown"], [data-testid="notification-dropdown"]').first();
  133 |       if (await dropdown2.isVisible()) {
  134 |         const dropdownContent2 = await dropdown2.textContent();
  135 |         console.log('Dropdown content after add:', dropdownContent2?.substring(0, 500));
  136 |       }
  137 |     }
  138 |   });
  139 | 
  140 |   test('Hero section - detailed visual check', async ({ page }) => {
  141 |     await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  142 |     await page.waitForTimeout(2000);
  143 | 
  144 |     // Get hero section details
  145 |     const heroImg = page.locator('img[alt*="Fizyoterapi"], img[src*="hero-physio"]').first();
  146 | 
  147 |     // Check image properties
  148 |     const imgProps = await heroImg.evaluate((img: HTMLImageElement) => ({
  149 |       src: img.src,
  150 |       alt: img.alt,
  151 |       naturalWidth: img.naturalWidth,
  152 |       naturalHeight: img.naturalHeight,
  153 |       complete: img.complete,
  154 |       currentSrc: img.currentSrc
  155 |     }));
  156 |     console.log('Hero image props:', imgProps);
  157 | 
  158 |     // Check for gradient overlay
  159 |     const heroSection = page.locator('section').filter({ has: heroImg }).first();
  160 |     const overlays = await heroSection.locator('[style*="gradient"], [class*="gradient"], [class*="overlay"], [class*="bg-gradient"]').all();
  161 |     console.log(`Gradient overlay elements: ${overlays.length}`);
  162 | 
  163 |     for (const overlay of overlays) {
  164 |       const style = await overlay.getAttribute('style');
  165 |       const className = await overlay.getAttribute('class');
  166 |       console.log('  Overlay:', { style, className });
  167 |     }
  168 | 
  169 |     // Check for animation classes
  170 |     const animated = await heroSection.locator('[class*="animate"], [class*="transition"], [style*="animation"], [class*="fade"], [class*="slide"]').all();
  171 |     console.log(`Animated elements: ${animated.length}`);
  172 |   });
  173 | 
  174 |   test('Assistant - Verify no text input, only quick replies', async ({ page }) => {
  175 |     await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
  176 |     await page.waitForTimeout(2000);
  177 | 
  178 |     const assistantBubble = page.locator('[data-testid="assistant-bubble"], button[aria-label*="Asistan"], button[aria-label*="Assistant"], .assistant-bubble, [class*="assistant-bubble"]').first();
  179 |     await assistantBubble.click();
  180 |     await page.waitForTimeout(1000);
  181 | 
  182 |     const panel = page.locator('[class*="assistant-panel"], [role="dialog"]').first();
  183 | 
  184 |     // Check for text inputs
  185 |     const textInputs = await panel.locator('input[type="text"], textarea, input:not([type="hidden"]):not([type="button"]):not([type="submit"])').all();
  186 |     console.log(`Text inputs found: ${textInputs.length}`);
  187 | 
  188 |     // Check for quick reply buttons
  189 |     const quickReplies = await panel.locator('button[role="button"], button:not([type="submit"])').all();
  190 |     console.log(`Quick reply buttons found: ${quickReplies.length}`);
  191 | 
  192 |     for (const btn of quickReplies) {
  193 |       const text = await btn.textContent();
  194 |       console.log('  Button:', text?.trim());
  195 |     }
  196 |   });
  197 | 
  198 |   test('Header - verify NotificationBell position relative to Randevu button', async ({ page }) => {
  199 |     await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 60000 });
```