# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual-qa-v11.spec.ts >> Visual QA mobile-320 — /hastaliklar >> Hero: image is LOCAL and properly loaded
- Location: e2e/visual-qa-v11.spec.ts:340:7

# Error details

```
Error: expect(received).toMatch(expected)

Expected pattern: /\/images\/hero-/
Received string:  "/_next/image?url=%2Fimages%2Fhero-physio.jpg&w=3840&q=75"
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
        - button "Menüyü aç" [ref=e10] [cursor=pointer]
  - main [ref=e12]:
    - region "Hareketinize Değer Katın." [ref=e13]:
      - generic [ref=e19]:
        - generic [ref=e20]: Fizyoterapi · Maltepe, İstanbul
        - heading "Hareketinize Değer Katın." [level=1] [ref=e21]:
          - generic [ref=e22]: Hareketinize Değer
          - generic [ref=e23]: Katın.
        - paragraph [ref=e24]: Bireysel değerlendirme ve kişiye özel fizyoterapi yaklaşımı.
        - generic [ref=e25]:
          - link "Randevu Al" [ref=e26] [cursor=pointer]:
            - /url: /randevu
          - link "Çalışma Alanları" [ref=e27] [cursor=pointer]:
            - /url: "#hizmetler"
        - paragraph [ref=e28]: Kanıta Dayalı Protokoller · Hasta Odaklı
      - generic [ref=e30]: Keşfet
    - region "Fizyoterapist Emine Sevde Çelenk" [ref=e33]:
      - generic [ref=e35]:
        - img "Fizyoterapist Emine Sevde Çelenk" [ref=e41]
        - generic [ref=e42]:
          - generic [ref=e43]:
            - separator [aria-hidden] [ref=e44]
            - generic [ref=e45]: Hakkında
          - heading "Fizyoterapist Emine Sevde Çelenk" [level=2] [ref=e46]: FizyoterapistEmine Sevde Çelenk
          - generic [ref=e47]:
            - paragraph [ref=e48]:
              - generic [ref=e49]: Fizyoterapist olarak ortopedik ve nörolojik rehabilitasyonda kapsamlı klinik deneyime sahibim.
              - generic [ref=e50]: Edindiğim kanıta dayalı protokolleri, her hasta için bireyselleştirilmiş tedavi planlarına dönüştürüyorum.
            - paragraph [ref=e51]:
              - generic [ref=e52]: Yaklaşımım; sorunun kaynağını tespit etmeye, hastayı sürecin merkezine koymaya ve sadece semptom değil, fonksiyonu hedeflemeye dayanır.
              - generic [ref=e53]: Manuel terapi, nörodinamik mobilizasyon ve kademeli egzersiz protokollerini birleştirerek, hastalarımın günlük yaşamlarına güvenli ve hedeflenen süreçte dönüşlerini sağlıyorum.
    - region "Çalışma Alanlarım" [ref=e54]:
      - generic [ref=e55]:
        - generic [ref=e56]:
          - generic [ref=e57]:
            - separator [aria-hidden] [ref=e58]
            - generic [ref=e59]: Çalışma Alanları
          - heading "Çalışma Alanlarım" [level=2] [ref=e60]: ÇalışmaAlanlarım
        - generic [ref=e61]:
          - article [ref=e62]:
            - generic [ref=e63]:
              - link "İlk Değerlendirme sayfasına git" [ref=e65] [cursor=pointer]:
                - /url: /hizmetler/ilk-degerlendirme
              - generic [aria-hidden] [ref=e66]: "01"
            - generic [ref=e67]:
              - heading "İlk Değerlendirme" [level=3] [ref=e68]
              - paragraph [ref=e69]: Kapsamlı fizyoterapi değerlendirmesi ve kişiselleştirilmiş tedavi planı.
              - link "Detaylı bilgi" [ref=e70] [cursor=pointer]:
                - /url: /hizmetler/ilk-degerlendirme
            - separator [aria-hidden] [ref=e73]
          - article [ref=e74]:
            - generic [ref=e75]:
              - link "Ortopedik Rehabilitasyon sayfasına git" [ref=e77] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
              - generic [aria-hidden] [ref=e78]: "02"
            - generic [ref=e79]:
              - heading "Ortopedik Rehabilitasyon" [level=3] [ref=e80]
              - paragraph [ref=e81]: Eklem, kas ve bağ yaralanmalarının cerrahi sonrası ve konservatif rehabilitasyonu.
              - link "Detaylı bilgi" [ref=e82] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
            - separator [aria-hidden] [ref=e85]
          - article [ref=e86]:
            - generic [ref=e87]:
              - link "Nörolojik Rehabilitasyon sayfasına git" [ref=e89] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
              - generic [aria-hidden] [ref=e90]: "03"
            - generic [ref=e91]:
              - heading "Nörolojik Rehabilitasyon" [level=3] [ref=e92]
              - paragraph [ref=e93]: İnme, MS, Parkinson ve sinir yaralanmalarında fonksiyonel kazandırma.
              - link "Detaylı bilgi" [ref=e94] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
            - separator [aria-hidden] [ref=e97]
          - article [ref=e98]:
            - generic [ref=e99]:
              - link "Spor Fizyoterapisi sayfasına git" [ref=e101] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapisi
              - generic [aria-hidden] [ref=e102]: "04"
            - generic [ref=e103]:
              - heading "Spor Fizyoterapisi" [level=3] [ref=e104]
              - paragraph [ref=e105]: Sporcu yaralanmalarında rehabilitasyon, performans optimizasyonu ve yaralanma önleme.
              - link "Detaylı bilgi" [ref=e106] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapisi
        - link "Tüm Hizmetleri Görüntüle" [ref=e110] [cursor=pointer]:
          - /url: /hizmetler
    - region "Fizyoterapi Sürecim" [ref=e111]:
      - generic [ref=e112]:
        - generic [ref=e113]:
          - generic [ref=e114]:
            - separator [aria-hidden] [ref=e115]
            - generic [ref=e116]: Süreç
          - heading "Fizyoterapi Sürecim" [level=2] [ref=e117]: FizyoterapiSürecim
        - generic [ref=e118]:
          - article [ref=e119]:
            - generic [aria-hidden] [ref=e122]: "01"
            - generic [ref=e123]:
              - generic [ref=e124]: İlk adım
              - heading "Kapsamlı Değerlendirme" [level=3] [ref=e127]
              - paragraph [ref=e128]: Öykü alma (anamnez), fiziksel muayene, hareket analizi, fonksiyonel testler ve hedef belirleme. Bu aşama süresince sorunun kaynağını tespit ederiz.
              - list [ref=e129]:
                - listitem [ref=e130]:
                  - generic [ref=e132]: Ayrıntılı hasta öyküsü
                - listitem [ref=e133]:
                  - generic [ref=e135]: Fiziksel muayene ve hareket analizi
                - listitem [ref=e136]:
                  - generic [ref=e138]: Fonksiyonel testler ve ölçümler
                - listitem [ref=e139]:
                  - generic [ref=e141]: Hedef belirleme ve protokol tasarımı
            - separator [aria-hidden] [ref=e142]
          - article [ref=e143]:
            - generic [aria-hidden] [ref=e146]: "02"
            - generic [ref=e147]:
              - generic [ref=e148]: Sizin için
              - heading "Bireysel Protokol ve Planlama" [level=3] [ref=e151]
              - paragraph [ref=e152]: Kanıta dayalı, hastaya özel tedavi planı. Manuel terapi, kademeli egzersiz, motor kontrol, propriyosepsiyon ve ağrı eğitimi entegre edilir.
              - list [ref=e153]:
                - listitem [ref=e154]:
                  - generic [ref=e156]: Manuel terapi ve mobilizasyon teknikleri
                - listitem [ref=e157]:
                  - generic [ref=e159]: Kademeli egzersiz ve motor kontrol
                - listitem [ref=e160]:
                  - generic [ref=e162]: Propriyosepsiyon ve nörodinamik mobilizasyon
                - listitem [ref=e163]:
                  - generic [ref=e165]: Ağrı yönetimi ve hastaya eğitim
            - separator [aria-hidden] [ref=e166]
          - article [ref=e167]:
            - generic [aria-hidden] [ref=e170]: "03"
            - generic [ref=e171]:
              - generic [ref=e172]: Uygulama
              - heading "Fonksiyonel Rehabilitasyon" [level=3] [ref=e175]
              - paragraph [ref=e176]: Fonksiyonel antrenman, spora özgü hareket eğitimi, yük toleransı geliştirme ve öz-yönetim becerileri kazandırma.
              - list [ref=e177]:
                - listitem [ref=e178]:
                  - generic [ref=e180]: Fonksiyonel antrenman ve hareket kalitesi
                - listitem [ref=e181]:
                  - generic [ref=e183]: Spora özgü hareket eğitimi
                - listitem [ref=e184]:
                  - generic [ref=e186]: Yük toleransı ve dayanıklılık geliştirme
                - listitem [ref=e187]:
                  - generic [ref=e189]: Öz-yönetim ve ev egzersizlerini bağımsız uygulama
            - separator [aria-hidden] [ref=e190]
          - article [ref=e191]:
            - generic [aria-hidden] [ref=e194]: "04"
            - generic [ref=e195]:
              - generic [ref=e196]: Süreklilik
              - heading "Günlük Yaşama Dönüş ve Uzun Vadeli Takip" [level=3] [ref=e199]
              - paragraph [ref=e200]: Günlük yaşama ve spora güvenli dönüş, ev egzersiz programı güncellemesi, dönemsel kontrol seansları ve yeniden yaralanma önleme.
              - list [ref=e201]:
                - listitem [ref=e202]:
                  - generic [ref=e204]: Günlük yaşama ve spora güvenli dönüş
                - listitem [ref=e205]:
                  - generic [ref=e207]: Ev egzersiz programı güncellemesi
                - listitem [ref=e208]:
                  - generic [ref=e210]: Dönemsel kontrol seansları
                - listitem [ref=e211]:
                  - generic [ref=e213]: Yeniden yaralanma önleme stratejileri
        - paragraph [ref=e214]:
          - strong [ref=e215]: "Önemli:"
          - text: Seans sayısı ve süreç; tanınıza, şikayet süresine, hedeflerinize ve klinik bulgulara göre bireysel olarak planlanır. Sabit seans aralığı her hasta için geçerli değildir. Değerlendirme sonrası size özel protokol paylaşılır.
    - region "Seçilmiş Yazılar" [ref=e216]:
      - generic [ref=e217]:
        - generic [ref=e218]:
          - generic [ref=e219]:
            - generic [ref=e220]:
              - separator [aria-hidden] [ref=e221]
              - generic [ref=e222]: Bilgilendirme
            - heading "Seçilmiş Yazılar" [level=2] [ref=e223]: SeçilmişYazılar
          - link "Tüm yazılar" [ref=e224] [cursor=pointer]:
            - /url: /blog
        - generic [ref=e227]:
          - article [ref=e228]:
            - link [ref=e231] [cursor=pointer]:
              - /url: /blog/spor-yaralanmalari
              - 'img "Yazı görseli: Spor Yaralanmalarında Fizyoterapi: Kriter Tabanlı Spora Dönüş" [ref=e232]'
            - generic [ref=e233]:
              - generic [ref=e234]:
                - generic [ref=e235]: Spor Fizyoterapisi
                - time [ref=e236]: 10 Ocak 2025
              - link [ref=e239] [cursor=pointer]:
                - /url: /blog/spor-yaralanmalari
                - 'heading "Spor Yaralanmalarında Fizyoterapi: Kriter Tabanlı Spora Dönüş" [level=3] [ref=e240]'
              - paragraph [ref=e241]: Sporcularda yaygın yaralanmaların tedavi protokolleri, kriter tabanlı spora dönüş süreci ve önleme stratejileri.
              - link "Devamını oku" [ref=e242] [cursor=pointer]:
                - /url: /blog/spor-yaralanmalari
          - separator [aria-hidden] [ref=e245]
          - generic [ref=e246]:
            - article [ref=e247]:
              - link [ref=e250] [cursor=pointer]:
                - /url: /blog/bel-agrisi-onleme
                - 'img "Yazı görseli: Bel Ağrısını Önlemek İçin 7 Altın Kural" [ref=e251]'
              - generic [ref=e252]:
                - generic [ref=e253]:
                  - generic [ref=e254]: Önleme
                  - time [ref=e255]: 20 Aralık 2024
                - link [ref=e258] [cursor=pointer]:
                  - /url: /blog/bel-agrisi-onleme
                  - heading "Bel Ağrısını Önlemek İçin 7 Altın Kural" [level=3] [ref=e259]
                - paragraph [ref=e260]: Günlük yaşantınızda bel ağrısını önlemeye ve koruyucu egzersizlere yönelik bilimsel temelli pratik öneriler.
                - link "Devamını oku" [ref=e261] [cursor=pointer]:
                  - /url: /blog/bel-agrisi-onleme
            - article [ref=e264]:
              - link [ref=e267] [cursor=pointer]:
                - /url: /blog/fizyoterapi-nedir
                - 'img "Yazı görseli: Fizyoterapi Nedir? Kapsamlı Rehber" [ref=e268]'
              - generic [ref=e269]:
                - generic [ref=e270]:
                  - generic [ref=e271]: Genel
                  - time [ref=e272]: 15 Aralık 2024
                - link [ref=e275] [cursor=pointer]:
                  - /url: /blog/fizyoterapi-nedir
                  - heading "Fizyoterapi Nedir? Kapsamlı Rehber" [level=3] [ref=e276]
                - paragraph [ref=e277]: Fizyoterapinin tanımı, uygulama alanları, faydaları ve tedavi süreci hakkında bilmeniz gereken her şey.
                - link "Devamını oku" [ref=e278] [cursor=pointer]:
                  - /url: /blog/fizyoterapi-nedir
    - region "Sık Sorulan Sorular" [ref=e281]:
      - generic [ref=e282]:
        - generic [ref=e283]:
          - generic [ref=e284]:
            - separator [aria-hidden] [ref=e285]
            - generic [ref=e286]: Sık Sorulanlar
          - heading "Sık Sorulan Sorular" [level=2] [ref=e287]: Sık SorulanSorular
        - generic [ref=e288]:
          - generic [ref=e289]:
            - heading [level=3] [ref=e292]:
              - button "İlk randevuda ne olur? Ne getirmeliyim?" [ref=e293] [cursor=pointer]
            - heading [level=3] [ref=e299]:
              - button "Tedavi süreci nasıl işler? Kaç seans gerekir?" [ref=e300] [cursor=pointer]
            - heading [level=3] [ref=e306]:
              - button "Sosyal Güvenlik Kurumu (SGK) ve özel sigorta kapsamında mı?" [ref=e307] [cursor=pointer]
            - heading [level=3] [ref=e313]:
              - button "Randevumu nasıl iptal / erteleyebilirim?" [ref=e314] [cursor=pointer]
            - heading [level=3] [ref=e320]:
              - button "Ev egzersiz programı verilir mi?" [ref=e321] [cursor=pointer]
            - heading [level=3] [ref=e327]:
              - button "Acil durum / ani ağrı şikayetinde ne yapmalıyım?" [ref=e328] [cursor=pointer]
            - heading [level=3] [ref=e334]:
              - button "Online / video konsültasyon (tele-rehabilitasyon) yapıyor musunuz?" [ref=e335] [cursor=pointer]
            - heading [level=3] [ref=e341]:
              - button "Klinik nerede? Park yeri var mı?" [ref=e342] [cursor=pointer]
          - generic [ref=e346]:
            - heading "Sorunuz Cevaplanmadı mı?" [level=3] [ref=e347]
            - paragraph [ref=e348]: WhatsApp, telefon veya e-posta ile bize ulaşın. En kısa sürede size dönelim.
            - generic [ref=e349]:
              - link "İletişim Sayfası" [ref=e350] [cursor=pointer]:
                - /url: /iletisim
              - link "Randevu Al" [ref=e351] [cursor=pointer]:
                - /url: /randevu
    - region "İletişime Geçin" [ref=e352]:
      - generic [ref=e356]:
        - generic [ref=e357]:
          - separator [aria-hidden] [ref=e358]
          - generic [ref=e359]: İletişim
          - heading "İletişime Geçin" [level=2] [ref=e360]: İletişimeGeçin
        - generic [ref=e362]:
          - generic [ref=e368]:
            - heading "Adres" [level=3] [ref=e369]
            - generic [ref=e370]: Tınaztepe Sk. No:24 D:1, Cevizli, 34854 Maltepe/İstanbul
          - link [ref=e371] [cursor=pointer]:
            - /url: tel:+905356842381
            - generic [ref=e375]:
              - heading "Telefon" [level=3] [ref=e376]
              - paragraph [ref=e377]: +90 535 684 23 81
          - link [ref=e378] [cursor=pointer]:
            - /url: mailto:merhaba@eminesevdecelenk.com
            - generic [ref=e383]:
              - heading "E-posta" [level=3] [ref=e384]
              - paragraph [ref=e385]: merhaba@eminesevdecelenk.com
          - generic [ref=e386]:
            - heading "Çalışma Saatleri" [level=3] [ref=e387]
            - generic [ref=e388]:
              - generic [ref=e389]:
                - term [ref=e390]: Pazartesi – Cuma
                - definition [ref=e391]: 09:00 – 18:00
              - generic [ref=e395]:
                - term [ref=e396]: Cumartesi
                - definition [ref=e397]: 09:00 – 14:00
              - generic [ref=e401]:
                - term [ref=e402]: Pazar
                - definition [ref=e403]: Kapalı
        - generic [ref=e408]:
          - heading "Randevu Alın" [level=3] [ref=e409]
          - paragraph [ref=e410]: Değerlendirme randevunuz için formu doldurun, bize telefon edin ya da WhatsApp'tan yazın. Size en uygun zamanı birlikte belirleyelim.
          - generic [ref=e411]:
            - link "Online Randevu Sistemi" [ref=e412] [cursor=pointer]:
              - /url: /randevu
            - 'link "Şimdi Ara: +90 535 684 23 81" [ref=e413] [cursor=pointer]':
              - /url: tel:+905356842381
            - link "WhatsApp ile Yaz" [ref=e416] [cursor=pointer]:
              - /url: https://wa.me/905356842381
  - contentinfo [ref=e419]:
    - generic [ref=e420]:
      - generic [ref=e421]:
        - generic [ref=e422]:
          - link "Emine Sevde Çelenk Fizyoterapi" [ref=e423] [cursor=pointer]:
            - /url: /
            - text: Emine Sevde Çelenk
            - generic [ref=e424]: Fizyoterapi
          - paragraph [ref=e425]: Fizyoterapist Emine Sevde Çelenk yönetiminde, modern rehabilitasyon yaklaşımlarıyla hastalarımıza bireysel tedavi planları sunuyoruz.
          - generic [ref=e426]:
            - generic [ref=e427]: Tınaztepe Sk. No:24 D:1, Cevizli, 34854 Maltepe/İstanbul
            - link "+90 535 684 23 81" [ref=e432] [cursor=pointer]:
              - /url: tel:+905356842381
            - link "merhaba@eminesevdecelenk.com" [ref=e436] [cursor=pointer]:
              - /url: mailto:merhaba@eminesevdecelenk.com
          - generic [ref=e441]:
            - link "Instagram" [ref=e442] [cursor=pointer]:
              - /url: https://instagram.com/eminesevdecelenk
            - link "LinkedIn" [ref=e446] [cursor=pointer]:
              - /url: https://linkedin.com/in/eminesevdecelenk
            - link "WhatsApp" [ref=e447] [cursor=pointer]:
              - /url: https://wa.me/905356842381
        - navigation "Hizmetlerimiz" [ref=e450]:
          - heading "Hizmetler" [level=3] [ref=e451]
          - list [ref=e452]:
            - listitem [ref=e453]:
              - link "Ortopedik Rehabilitasyon" [ref=e454] [cursor=pointer]:
                - /url: /hizmetler/ortopedik-rehabilitasyon
            - listitem [ref=e455]:
              - link "Nörolojik Rehabilitasyon" [ref=e456] [cursor=pointer]:
                - /url: /hizmetler/norolojik-rehabilitasyon
            - listitem [ref=e457]:
              - link "Spor Fizyoterapisi" [ref=e458] [cursor=pointer]:
                - /url: /hizmetler/spor-fizyoterapi
            - listitem [ref=e459]:
              - link "Manuel Terapi" [ref=e460] [cursor=pointer]:
                - /url: /hizmetler/manuel-terapi
            - listitem [ref=e461]:
              - link "Geriatrik Rehabilitasyon" [ref=e462] [cursor=pointer]:
                - /url: /hizmetler/geriatrik-rehabilitasyon
            - listitem [ref=e463]:
              - link "Evde Fizyoterapi" [ref=e464] [cursor=pointer]:
                - /url: /hizmetler/evde-fizyoterapi
        - navigation "Hastalıklar" [ref=e465]:
          - heading "Hastalıklar" [level=3] [ref=e466]
          - list [ref=e467]:
            - listitem [ref=e468]:
              - link "Bel Ağrısı" [ref=e469] [cursor=pointer]:
                - /url: /hastaliklar/bel-agrisi
            - listitem [ref=e470]:
              - link "Boyun Ağrısı" [ref=e471] [cursor=pointer]:
                - /url: /hastaliklar/boyun-agrisi
            - listitem [ref=e472]:
              - link "Diz Ağrısı" [ref=e473] [cursor=pointer]:
                - /url: /hastaliklar/diz-agrisi
            - listitem [ref=e474]:
              - link "Omuz Ağrısı" [ref=e475] [cursor=pointer]:
                - /url: /hastaliklar/omuz-agrisi
            - listitem [ref=e476]:
              - link "Kireçlenme" [ref=e477] [cursor=pointer]:
                - /url: /hastaliklar/kireclenme
            - listitem [ref=e478]:
              - link "Skolyoz" [ref=e479] [cursor=pointer]:
                - /url: /hastaliklar/skolyoz
        - navigation "Diğer Sayfalar" [ref=e480]:
          - heading "Diğer" [level=3] [ref=e481]
          - list [ref=e482]:
            - listitem [ref=e483]:
              - link "Hakkında" [ref=e484] [cursor=pointer]:
                - /url: /#hakkinda
            - listitem [ref=e485]:
              - link "Fiyatlar" [ref=e486] [cursor=pointer]:
                - /url: /fiyatlar
            - listitem [ref=e487]:
              - link "Yazılar" [ref=e488] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e489]:
              - link "SSS" [ref=e490] [cursor=pointer]:
                - /url: /#sss
            - listitem [ref=e491]:
              - link "İletişim" [ref=e492] [cursor=pointer]:
                - /url: /iletisim
        - generic [ref=e493]:
          - heading "Randevu" [level=3] [ref=e494]
          - paragraph [ref=e495]: Değerlendirme randevusu için bize ulaşın.
          - generic [ref=e496]:
            - link "Randevu Al" [ref=e497] [cursor=pointer]:
              - /url: /randevu
            - link "İletişime Geçin" [ref=e498] [cursor=pointer]:
              - /url: /iletisim
      - generic [ref=e500]:
        - paragraph [ref=e501]: © 2026 Emine Sevde Çelenk Fizyoterapi. Tüm hakları saklıdır.
        - generic [ref=e502]:
          - link "KVKK / Gizlilik" [ref=e503] [cursor=pointer]:
            - /url: /kvkk
          - link "Çerez Politikası" [ref=e504] [cursor=pointer]:
            - /url: /cerez-politikasi
  - button "Asistanı aç - Sorularınız mı var? Size en uygun randevuyu birlikte oluşturalım" [ref=e505] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=e513] [cursor=pointer]
  - alert [ref=e517]
```

# Test source

```ts
  246 |       test('FAQ: answers are VISIBLE when accordion is open', async ({ page }) => {
  247 |         await page.goto('/', { waitUntil: 'networkidle' });
  248 |         await page.waitForTimeout(1000);
  249 | 
  250 |         const faqQuestions = page.locator('#sss button[aria-expanded="false"]');
  251 |         const count = await faqQuestions.count();
  252 |         if (count > 0) {
  253 |           // Open first FAQ
  254 |           await faqQuestions.first().click();
  255 |           await page.waitForTimeout(400);
  256 | 
  257 |           const answer = page.locator('#sss [role="region"]').first();
  258 |           await expect(answer).toBeVisible();
  259 | 
  260 |           const opacity = await answer.evaluate((el) => getComputedStyle(el).opacity);
  261 |           expect(parseFloat(opacity)).toBeGreaterThanOrEqual(0.9);
  262 | 
  263 |           // Answer text should be present
  264 |           const text = await answer.textContent();
  265 |           expect(text).toBeTruthy();
  266 |           expect(text!.trim().length).toBeGreaterThan(20);
  267 |         }
  268 |       });
  269 | 
  270 |       // ============================================================
  271 |       // V11 §10 — CONTACT INFO: Always visible, no empty cards
  272 |       // ============================================================
  273 |       test('Contact: phone number NOT wrapping awkwardly on mobile', async ({ page }) => {
  274 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  275 |         const phoneLink = page.locator('a[href^="tel:"]').first();
  276 |         await expect(phoneLink).toBeVisible();
  277 | 
  278 |         const box = await phoneLink.boundingBox();
  279 |         expect(box).not.toBeNull();
  280 |         if (box) {
  281 |           // Should fit in viewport with some margin
  282 |           expect(box.width).toBeLessThanOrEqual(viewport.width - 32);
  283 |         }
  284 |       });
  285 | 
  286 |       test('Contact: WhatsApp icon is CORRECT (not generic)', async ({ page }) => {
  287 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  288 |         const waLink = page.locator('a[href*="wa.me"]').first();
  289 |         if (await waLink.isVisible()) {
  290 |           const svg = waLink.locator('svg').first();
  291 |           await expect(svg).toBeVisible();
  292 |           const viewBox = await svg.getAttribute('viewBox');
  293 |           expect(viewBox).toBeTruthy();
  294 |         }
  295 |       });
  296 | 
  297 |       test('Contact: email shows "yakında" if not verified (NOT empty)', async ({ page }) => {
  298 |         await page.goto('/iletisim', { waitUntil: 'networkidle' });
  299 |         const emailSection = page.locator('h3:has-text("E-posta")').first();
  300 |         if (await emailSection.isVisible()) {
  301 |           const parent = emailSection.locator('..');
  302 |           const text = await parent.textContent();
  303 |           expect(text).toMatch(/.+@.+|yakında|hazırlanıyor/i);
  304 |         }
  305 |       });
  306 | 
  307 |       // ============================================================
  308 |       // V11 §5 — SPACING: No giant gaps from hidden content
  309 |       // ============================================================
  310 |       test('Layout: no section has excessive vertical whitespace', async ({ page }) => {
  311 |         await page.goto('/', { waitUntil: 'networkidle' });
  312 |         await page.waitForTimeout(1000);
  313 | 
  314 |         const sections = page.locator('main section[id]');
  315 |         const count = await sections.count();
  316 |         for (let i = 0; i < count; i++) {
  317 |           const box = await sections.nth(i).boundingBox();
  318 |           if (box && box.height > 0) {
  319 |             // Get text content height
  320 |             const textHeight = await sections.nth(i).evaluate((el) => {
  321 |               const texts = Array.from(el.querySelectorAll('p, h1, h2, h3, h4, li, span'));
  322 |               let total = 0;
  323 |               for (const t of texts) {
  324 |                 const rect = t.getBoundingClientRect();
  325 |                 if (rect.height > 0 && rect.width > 0) total += rect.height;
  326 |               }
  327 |               return total;
  328 |             });
  329 |             // Section height shouldn't be 4x content height (indicates giant empty space)
  330 |             if (textHeight > 100) {
  331 |               expect(box.height).toBeLessThan(textHeight * 4);
  332 |             }
  333 |           }
  334 |         }
  335 |       });
  336 | 
  337 |       // ============================================================
  338 |       // V11 §6 — HERO IMAGE: Must be physiotherapy related
  339 |       // ============================================================
  340 |       test('Hero: image is LOCAL and properly loaded', async ({ page }) => {
  341 |         await page.goto('/', { waitUntil: 'networkidle' });
  342 |         const heroImg = page.locator('section:first-of-type img[alt=""]').first();
  343 |         await expect(heroImg).toBeVisible();
  344 | 
  345 |         const src = await heroImg.getAttribute('src');
> 346 |         expect(src).toMatch(/\/images\/hero-/);
      |                     ^ Error: expect(received).toMatch(expected)
  347 |         expect(src).not.toContain('unsplash');
  348 |         expect(src).not.toContain('images.unsplash.com');
  349 | 
  350 |         // Check natural dimensions loaded
  351 |         const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
  352 |         expect(naturalWidth).toBeGreaterThan(500);
  353 |       });
  354 | 
  355 |       // ============================================================
  356 |       // REDUCED MOTION — Animations disabled
  357 |       // ============================================================
  358 |       test('Reduced motion: animations are disabled', async ({ page }) => {
  359 |         await page.emulateMedia({ reducedMotion: 'reduce' });
  360 |         await page.goto('/', { waitUntil: 'networkidle' });
  361 | 
  362 |         // Hero image should NOT have transform animation
  363 |         const heroImg = page.locator('section:first-of-type [style*="scale"]').first();
  364 |         if (await heroImg.isVisible()) {
  365 |           const style = await heroImg.getAttribute('style');
  366 |           // In reduced motion, GSAP should not apply transform
  367 |           // This is a soft check — main thing is no errors
  368 |         }
  369 |       });
  370 | 
  371 |       // ============================================================
  372 |       // PERFORMANCE — Core Web Vitals targets
  373 |       // ============================================================
  374 |       test('Performance: LCP < 2.5s, CLS < 0.1, INP < 200ms (lab)', async ({ page }) => {
  375 |         await page.goto('/', { waitUntil: 'load' });
  376 | 
  377 |         const metrics = await page.evaluate(() => {
  378 |           return new Promise((resolve) => {
  379 |             new PerformanceObserver((list) => {
  380 |               const entries = list.getEntries();
  381 |               const lcp = entries.find(e => e.entryType === 'largest-contentful-paint');
  382 |               const cls = entries.filter(e => e.entryType === 'layout-shift' && !(e as any).hadRecentInput);
  383 |               const inp = entries.find(e => e.entryType === 'first-input' || e.entryType === 'event');
  384 | 
  385 |               resolve({
  386 |                 lcp: lcp ? (lcp as any).startTime : null,
  387 |                 cls: cls.reduce((sum, e) => sum + (e as any).value, 0),
  388 |                 inp: inp ? (inp as any).processingStart - (inp as any).startTime : null,
  389 |               });
  390 |             }).observe({ type: 'largest-contentful-paint', buffered: true });
  391 |             new PerformanceObserver((list) => {
  392 |               const entries = list.getEntries();
  393 |               const cls = entries.filter(e => e.entryType === 'layout-shift' && !(e as any).hadRecentInput);
  394 |               // CLS handled above
  395 |             }).observe({ type: 'layout-shift', buffered: true });
  396 |             new PerformanceObserver((list) => {
  397 |               const entries = list.getEntries();
  398 |               // INP handled above
  399 |             }).observe({ type: 'first-input', buffered: true });
  400 | 
  401 |             // Fallback timeout
  402 |             setTimeout(() => resolve({ lcp: null, cls: 0, inp: null }), 3000);
  403 |           });
  404 |         });
  405 | 
  406 |         if (metrics.lcp) expect(metrics.lcp).toBeLessThan(2500);
  407 |         expect(metrics.cls).toBeLessThan(0.1);
  408 |         if (metrics.inp) expect(metrics.inp).toBeLessThan(200);
  409 |       });
  410 |     });
  411 |   }
  412 | }
  413 | 
  414 | // Cross-page visual consistency
  415 | test.describe('Cross-page visual consistency', () => {
  416 |   for (const viewport of viewports) {
  417 |     for (const route of routes) {
  418 |       test(`${viewport.name} - ${route} no horizontal overflow`, async ({ page }) => {
  419 |         await page.setViewportSize({ width: viewport.width, height: viewport.height });
  420 |         await page.goto(route, { waitUntil: 'networkidle' });
  421 |         const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  422 |         expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 2);
  423 |       });
  424 |     }
  425 |   }
  426 | });
```