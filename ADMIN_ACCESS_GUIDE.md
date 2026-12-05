# Yönetim Paneli Erişim Rehberi

## 🌐 Panel Adresleri

| Panel | Adres |
|-------|-------|
| **Yönetici Paneli** | `https://physio-v2.vercel.app/panel/admin` |
| **Sekreter Paneli** | `https://physio-v2.vercel.app/panel` |
| **Giriş Sayfası** | `https://physio-v2.vercel.app/giris` |

> **Not:** Production ortamı Vercel Authentication (`vercel_authentication`) ile korunmaktadır. İlk erişimde Vercel'in temel auth ekranı gelecektir. Bu, ekstra bir güvenlik katmanıdır.

---

## 🔐 Yönetici Hesabı Oluşturma

### 1. Otomatik Oluşturma (Önerilen)

Terminal'de şu komutu çalıştırın:

```bash
# Production veritabanı için (DATABASE_URL .env.production'da olmalı)
DATABASE_URL="postgresql://..." npx tsx scripts/create-admin.ts
```

**Çıktı örneği:**
```
╔════════════════════════════════════════════════════════════════╗
║  ADMIN USER CREATION                                           ║
╠════════════════════════════════════════════════════════════════╣
║  Email: admin@eminesevdecelenk.com                             ║
║  Password: K7x9mP2qR4vW8zY1nM3b                               ║
╠════════════════════════════════════════════════════════════════╣
║  IMPORTANT: Save this password NOW. It will NOT be shown again. ║
╚════════════════════════════════════════════════════════════════╝
```

### 2. Manuel Oluşturma (Alternatif)

Prisma Studio ile:
```bash
npx prisma studio
```
1. `User` tablosunu açın
2. "Add record" → email: `admin@eminesevdecelenk.com`, role: `ADMIN`, password: (bcrypt hash)

---

## 🔑 İlk Giriş ve Şifre Değiştirme

1. **Giriş yapın:** `https://physio-v2.vercel.app/giris`
2. **Profil sayfasına gidin:** `https://physio-v2.vercel.app/panel/bilgilerim`
3. **"Şifre Değiştir" butonuna tıklayın**
4. **Yeni güçlü bir şifre belirleyin** (en az 12 karakter, büyük/küçük harf, rakam, sembol)
5. **Orijinal rastgele şifreyi silin**

> ⚠️ **GÜVENLİK:** Rastgele üretilen şifre sadece bir kere gösterilir. Hemen kaydedin ve ilk girişten sonra değiştirin.

---

## 👥 Sekreter Hesabı Oluşturma

### Yöntem 1: Yönetici Paneli Üzerinden (Önerilen)

1. Admin panelinde **Kullanıcılar** sekmesine gidin
2. "Yeni Kullanıcı" butonuna tıklayın
3. Bilgileri doldurun:
   - **Rol:** `THERAPIST` (sekreter için)
   - **E-posta:** sekreter e-postası
   - **İsim:** Sekreter adı
4. Oluşturduktan sonra sekretere giriş linkini ve geçici şifreyi güvenli kanalle gönderin

### Yöntem 2: Script ile

```bash
SECRETARY_EMAIL=sekreter@eminesevdecelenk.com \
SECRETARY_NAME="Ayşe Sekreter" \
DATABASE_URL="postgresql://..." \
npx tsx scripts/create-secretary.ts
```

---

## 🔄 Şifre Sıfırlama

### Kullanıcı Kendi Şifresini Unuttuysa

1. Giriş sayfasında "Şifremi Unuttum" linki (henüz implement edilmedi - gelecek sürümde)
2. Şimdilik: Admin paneli → Kullanıcılar → ilgili kullanıcı → "Şifre Sıfırla"

### Admin Şifre Sıfırlama (Kullanıcı Adına)

```bash
# Prisma Studio ile
npx prisma studio
# User tablosunda password alanını yeni bcrypt hash ile güncelle
```

---

## 📋 Yönetim Paneli İşlemleri

### Randevu Yönetimi
- **Adres:** `/panel/admin/randevular`
- **İşlemler:** Listeleme, filtreleme, onaylama (`PENDING` → `CONFIRMED`), iptal etme, yeniden planlama, manuel oluşturma

### Randevu Onaylama
1. Randevular listesinde `PENDING` statülü randevuları bulun
2. Satırdaki menüden "Onayla" seçin
3. Onay tarihi otomatik doldurulur, hasta bilgilendirilir

### Manuel Randevu Oluşturma
1. "Yeni Randevu" butonu
2. Hasta seçin (veya yeni hasta ekleyin)
3. Hizmet tipi, tarih, saat seçin
4. Kaydet → otomatik `CONFIRMED` olur

### Takvim ve Çalışma Saatleri
- **Adres:** `/panel/admin/takvim`
- Haftalık program, tatil günleri, müşteri takvimleri
- **Çalışma Saatleri:** `/panel/admin/ayarlar` → "Çalışma Saatleri" sekmesi

### Site Metinlerini Değiştirme (CMS)
- **Adres:** `/panel/admin/cms`
- Hero, Hakkında, Hizmetler, SSS, İletişim, Footer içerikleri
- "Düzenle" → WYSIWYG editör → "Yayınla"

### Fotoğraf Yükleme ve Değiştirme
- **Adres:** `/panel/admin/medya`
- Sürükle-bırak yükleme, alt etiket, etiketleme
- CMS içeriklerinde kullanım

### Blog Yazısı Yayımlama
- **Adres:** `/panel/admin/cms` → "Blog Yazısı" tipi
- Taslak → Yayınla akışı
- SEO alanları (meta title, description, OG image)

### İletişim Bilgilerini Güncelleme
- **Adres:** `/panel/admin/ayarlar` → "İletişim" sekmesi
- Veya CMS: `/panel/admin/cms` → "CONTACT_INFO" tipi
- Değişiklikler anında sitede yansır (verified flag kontrolü)

### NVIDIA API Ayarlarını Yönetme
- **Adres:** `/panel/admin/ai-assistant`
- **Ayarlar:** Model, Base URL, Rate limit, System prompt (güvenlik kuralları DEĞİŞTİRİLEMEZ)
- **Test:** "Bağlantıyı Test Et" butonu → gecikme, model doğrulama
- **İstatistikler:** Son 30 gün istekler, hata oranları, token kullanımı, randevu dönüşüm hunisi

### WhatsApp Entegrasyonu
- **Adres:** `/panel/admin/integrasyonlar` → WhatsApp kartı
- Business Account ID, Phone Number ID, Access Token
- Template yönetimi, webhook test

### E-posta Entegrasyonu (Resend/SendGrid)
- **Adres:** `/panel/admin/integrasyonlar` → E-posta kartı
- API Key, Gönderen adresi, şablon test

---

## ✅ Doğrulama Kontrol Listesi

Yönetim paneline erişimden sonra şunları doğrulayın:

- [ ] Admin paneli açılıyor (`/panel/admin`)
- [ ] Randevular listeleniyor ve filtrelenebiliyor
- [ ] Randevu onaylama/reddetme çalışıyor
- [ ] Manuel randevu oluşturulabiliyor
- [ ] Takvim görünüyor
- [ ] CMS içerikleri düzenlenebiliyor
- [ ] Medya yüklenebiliyor
- [ ] Blog yazısı taslak→yayınlanıyor
- [ ] İletişim bilgileri güncellenebiliyor
- [ ] NVIDIA AI test başarılı (CONNECTED)
- [ ] AI istatistikler görünüyor
- [ ] Sekreter hesabı oluşturulabiliyor
- [ ] Şifre değiştirme çalışıyor

---

## 🛡️ Güvenlik Notları

1. **Vercel Authentication** production'da aktif - sadece yetkili e-postalar erişebilir
2. **NextAuth v5** JWT tabanlı session, httpOnly cookie
3. **Roller:** `ADMIN` (tam yetki), `THERAPIST` (sekreter - randevu/hasta yönetimi), `PATIENT` (hasta - kendi randevuları)
4. **Audit Log:** Tüm yönetici işlemleri `/panel/admin/ai-assistant` hata kayıtları ve genel audit log'ta
5. **Rate Limit:** Admin API'lerinde IP bazlı koruma
6. **NVIDIA API Key:** Sadece sunucu tarafta, `.env` içinde, asla frontend'e sızmaz

---

## 📞 Destek

Sorun yaşarsanız:
1. Vercel deployment loglarını kontrol edin
2. `DATABASE_URL` production'da doğru mu?
3. `NEXTAUTH_SECRET` production'da tanımlı mı?
4. Prisma migrate çalıştırıldı mı? (`npx prisma migrate deploy`)