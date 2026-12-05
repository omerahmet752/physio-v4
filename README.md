# Emine Sevde Çelenk Fizyoterapi - Modern Web Sitesi

Next.js 15, React 18, TypeScript ve Tailwind CSS ile geliştirilmiş, hasta odaklı modern fizyoterapi web sitesi.

## 🚀 Özellikler

### Hasta Deneyimi
- **Online Randevu Sistemi**: 3 adımlı (Bilgiler → Tarih/Saat → Onay) akıllı form
- **Hizmet Kataloğu**: 6 ana kategori, detaylı hizmet sayfaları
- **Hastalık Rehberi**: 10+ yaygın hastalık, belirtiler ve tedavi yaklaşımları
- **Blog Sistemi**: MDX tabanlı, SEO optimize yazılar
- **Hasta Paneli**: Randevu geçmişi, profil yönetimi, sağlık bilgileri

### Teknik Mimarisi
- **Server Components First**: SEO ve performans için varsayılan Sunucu Bileşenleri
- **App Router**: Next.js 15 modern routing
- **TypeScript Strict Mode**: Tip güvenliği
- **Tailwind CSS v3 + CSS Variables**: Design token tabanlı tema sistemi
- **Framer Motion**: Seçici animasyonlar (layout primitives değil)
- **Radix UI Primitives**: Erişilebilir bileşen altyapısı
- **React Hook Form + Zod**: Form doğrulama
- **NextAuth v5 (Auth.js)**: Kimlik doğrulama
- **Prisma ORM**: Veritabanı yönetimi

### Erişilebilirlik (WCAG 2.1 AA)
- Semantik HTML yapısı
- Klavye navigasyonu
- ARIA etiketleri
- Renk kontrastı (4.5:1+)
- Reduced motion desteği
- High contrast modu desteği

### Güvenlik
- Content Security Policy (CSP)
- X-Frame-Options, X-Content-Type-Options
- Referrer Policy
- Permissions Policy
- Secure headers via next.config.js

## 📦 Kurulum

### Ön Koşullar
- Node.js 20+
- PostgreSQL 15+
- npm/yarn/pnpm

### Adımlar

```bash
# Repository'yi klonlayın
git clone <repo-url>
cd physio-v2

# Bağımlılıkları yükleyin
npm install

# Environment dosyasını oluşturun
cp .env.example .env
# .env dosyasını düzenleyin

# Veritabanını hazırlayın
npx prisma generate
npx prisma migrate dev --name init

# Geliştirme sunucusunu başlatın
npm run dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## 📁 Proje Yapısı

```
physio-v2/
├── prisma/
│   └── schema.prisma          # Veritabanı şeması
├── public/                    # Statik dosyalar
├── src/
│   ├── app/                   # Next.js App Router sayfaları
│   │   ├── api/               # API rotaları
│   │   ├── blog/              # Blog sayfaları
│   │   ├── hizmetler/         # Hizmet sayfaları
│   │   ├── hastaliklar/       # Hastalık sayfaları
│   │   ├── panel/             # Hasta paneli
│   │   ├── randevu/           # Randevu sayfası
│   │   ├── giris/             # Giriş sayfası
│   │   ├── kayit/             # Kayıt sayfası
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Ana sayfa
│   │   └── providers.tsx      # Context providers
│   ├── components/
│   │   ├── ui/                # Temel UI bileşenleri
│   │   ├── layout/            # Header, Footer
│   │   ├── sections/          # Ana sayfa bölümleri
│   │   ├── forms/             # Form bileşenleri
│   │   └── dashboard/         # Panel bileşenleri
│   ├── data/                  # Statik veri dosyaları
│   ├── content/
│   │   └── blog/              # MDX blog yazıları
│   ├── lib/
│   │   ├── auth.ts            # NextAuth konfigürasyonu
│   │   ├── prisma.ts          # Prisma client
│   │   ├── mdx.ts             # MDX işleyici
│   │   └── utils.ts           # Yardımcı fonksiyonlar
│   └── styles/
│       └── globals.css        # Global stiller + design tokens
├── e2e/                       # Playwright E2E testleri
├── .github/workflows/         # CI/CD pipeline
├── vitest.config.ts           # Vitest konfigürasyonu
├── playwright.config.ts       # Playwright konfigürasyonu
├── tailwind.config.ts         # Tailwind konfigürasyonu
└── next.config.js             # Next.js konfigürasyonu
```

## 🎨 Design System

### Renk Paleti (CSS Variables)
```css
:root {
  --color-primary: #0d9488;      /* Medical Teal */
  --color-primary-light: #14b8a6;
  --color-secondary: #475569;    /* Slate */
  --color-accent: #f97316;       /* Orange */
  --color-success: #16a34a;      /* Green */
  --color-warning: #f59e0b;      /* Amber */
  --color-danger: #dc2626;       /* Red */
}
```

### Tipografi
- **Display/Heading**: DM Sans (400-700)
- **Body/UI**: Inter (300-700)
- **Fluid Scale**: `clamp()` ile responsive boyutlar

### Spacing
- **Base Unit**: 8px (0.5rem)
- **Scale**: 1-24 (4px - 96px)

### Elevation
- **Level 1**: Hafif gölge (kartlar)
- **Level 2**: Orta gölge (dropdown, modal)
- **Level 3**: Derin gölge (overlay, toast)

## 🧪 Test

```bash
# Unit testler (Vitest)
npm run test

# Testleri watch modunda çalıştır
npm run test:watch

# Coverage raporu
npm run test:coverage

# E2E testler (Playwright)
npm run test:e2e

# E2E testleri UI modunda
npm run test:e2e:ui
```

## 🚀 Dağıtım

### Vercel (Önerilen)
1. Vercel hesabınıza projeyi import edin
2. Environment variables'ları ekleyin
3. Deploy edin

### Docker
```dockerfile
# Dockerfile örneği
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

### Environment Variables (Production)
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="https://yourdomain.com"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

## 📝 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📞 İletişim

- **Web**: https://eminesevdecelenk.com
- **E-posta**: info@eminesevdecelenk.com
- **Telefon**: 0 (555) 123 45 67
- **Adres**: Maltepe, İstanbul

---

**Not**: Bu proje uzman fizyoterapist Emine Sevde Çelenk için geliştirilmiştir. Tıbbi tavsiye için mutlaka uzman hekime danışın.