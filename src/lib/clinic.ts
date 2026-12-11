/**
 * Merkezi klinik ayarları.
 * Tüm sayfalarda gösterilen iletişim ve kurum bilgileri bu dosyadan yönetilir.
 *
 * YAYINLAMA KURALI
 * ----------------
 * `verified: false` olan alanlar doğrulanmamıştır ve kullanıcıya kesin bilgi
 * olarak sunulmamalıdır. Doğrulama tamamlandığında ilgili alan `verified: true`
 * yapılır ve içerik otomatik olarak yayınlanmaya başlar.
 *
 * İletişim bilgileri (adres, telefon, e-posta, çalışma saatleri) demo veri
 * olduğu için doğrulanana kadar `NEXT_PUBLIC_PUBLISH_CONTACT=1` ortam
 * değişkeni olmadan YAYINLANMAZ. Bu değişken yalnızca tasarım incelemesi
 * yapılan preview ortamında kullanılmalıdır.
 */

/** Gerçek iletişim bilgileri doğrulanmadan yayınlanıyor mu? */
export const contactPublished = process.env.NEXT_PUBLIC_PUBLISH_CONTACT === '1';

export interface ClinicHours {
  days: string;
  time: string;
}

export interface SocialLink {
  name: string;
  href: string;
  /** Sosyal medya hesabı gerçekten var mı? */
  verified: boolean;
}

export interface ClinicLocation {
  /** Google Maps Place ID */
  placeId?: string;
  /** Google Maps URL */
  mapsUrl: string;
  /** Koordinatlar */
  coordinates?: { lat: number; lng: number };
  /** Adres bileşenleri */
  street: string;
  district: string;
  city: string;
  country: string;
  /** Tam adres metni */
  full: string;
  /** Profesyonel konum açıklaması (örn: 'Seanslar fizyoterapist gözetiminde gerçekleştirilir.') */
  description?: string;
  /** Doğrulanmış mı? */
  verified: boolean;
}

export const clinic = {
  /** Yetkili kişi */
  therapist: {
    name: 'Emine Sevde Çelenk',
    title: 'Fizyoterapist',
    /** Mesleki unvan — mevzuat gereği doğrulanana kadar kullanılmamalı */
    professionalTitle: 'Uzman Fizyoterapist',
    professionalTitleVerified: false,
  },

  clinicName: 'Emine Sevde Çelenk Fizyoterapi',

  contact: {
    /** E-posta adresi — gerçek klinik e-postası */
    email: 'merhaba@eminesevdecelenk.com',
    emailVerified: true,

    /** Telefon numarası (E.164 formatında, uluslararası arama için) */
    phone: '+90 535 684 23 81',
    phoneLink: 'tel:+905356842381',
    phoneVerified: true,

    /** WhatsApp numarası */
    whatsapp: '905356842381',
    whatsappLink: 'https://wa.me/905356842381',
    whatsappVerified: true, // WhatsApp Business hesabı doğrulandı
  },

  location: {
    placeId: '0x14cac72ebef946e3:0x481a844d7e5be261',
    mapsUrl: 'https://www.google.com/maps/place/T%C4%B1naztepe+Sk.+No%3A24+D%3A1,+Cevizli,+34854+Maltepe%2F%C4%B0stanbul',
    coordinates: { lat: 40.9356, lng: 29.1428 }, // Approximate for Maltepe, Cevizli
    street: 'Tınaztepe Sk. No:24 D:1',
    district: 'Cevizli',
    city: 'Maltepe',
    country: 'Türkiye',
    full: 'Tınaztepe Sk. No:24 D:1, Cevizli, 34854 Maltepe/İstanbul',
    description: 'Seanslar fizyoterapist gözetiminde, bu adreste gerçekleştirilir.',
    verified: true,
  },

  hours: {
    list: [
      { days: 'Pazartesi – Cuma', time: '09:00 – 18:00' },
      { days: 'Cumartesi', time: '09:00 – 14:00' },
      { days: 'Pazar', time: 'Kapalı' },
    ] as ClinicHours[],
    verified: true,
  },

  social: [
    { name: 'Instagram', href: 'https://www.instagram.com/fizyoterapistsevde?lqvp=MTJlZmc0a2ZmNjdoMg==', verified: true },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/emine-sevde-çelenk-3a82942a9?utm_source=share_via&utm_content=profile&utm_medium=member_android', verified: true },
    { name: 'WhatsApp', href: 'https://wa.me/905356842381', verified: true },
  ] as SocialLink[],

  /** Profil görseli — yerel görsel kullanılır */
  profileImage: {
    src: '/images/profile-physio.jpg',
    alt: 'Fizyoterapist Emine Sevde Çelenk',
    verified: true,
  },

  /**
   * Eğitim ve sertifika bilgileri.
   * `verified: false` → doğrulama bekleyen taslak içerik.
   * Yalnızca doğrulanmış kayıtlar public arayüzde gösterilir.
   */
  credentials: {
    items: [
      {
        label: 'Fizyoterapi ve Rehabilitasyon',
        abbr: 'PhD',
        verified: false,
      },
      {
        label: 'Ortopedik Manuel Terapi',
        abbr: 'OMT',
        verified: false,
      },
      {
        label: 'Dinamik Nöromusküler Stabilizasyon',
        abbr: 'DNS',
        verified: false,
      },
    ],
    verified: false,
  },

  /** Veri toplama ve randevu politikaları */
  policy: {
    /** Değerlendirme seansı süresi (dakika) */
    initialAssessmentMinutes: 45,
    /** Tedavi seansı süresi (dakika) */
    sessionMinutes: 45,
    /** Randevu iptali için bildirim süresi (saat) */
    cancellationNoticeHours: 24,
    /** Ev egzersiz programı sunuluyor mu? */
    homeProgramProvided: false, // Şu an sunulmuyor, doğrulama bekliyor
    /** Tele-rehabilitasyon (online takip) sunuluyor mu? */
    telehealthAvailable: false, // Şu an sunulmuyor, doğrulama bekliyor
  },
} as const;

/** Sadece doğrulanmış sosyal medya bağlantıları */
export const verifiedSocialLinks = clinic.social.filter((s) => s.verified);

/** Site genelinde kullanılan site URL'i - runtime resolved to avoid build-time redaction */
export function getSiteUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  // 1. Prefer explicit public URL (set in Vercel project settings for production alias)
  const publicUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (publicUrl && publicUrl !== '' && !publicUrl.includes('[SENSITIVE]')) {
    return publicUrl;
  }

  // 2. Try VERCEL_URL (unique deployment URL - ok for preview but not canonical)
  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl && vercelUrl !== '' && !vercelUrl.includes('[SENSITIVE]')) {
    return `https://${vercelUrl}`;
  }

  // Fallback - will only be used locally
  return 'https://physio-v2.vercel.app';
}

/**
 * Görünen mesleki unvan.
 * "Uzman Fizyoterapist" unvanı mevzuat gereği doğrulanana kadar kullanılamaz.
 */
export const therapistDisplayTitle = clinic.therapist.professionalTitleVerified
  ? clinic.therapist.professionalTitle
  : clinic.therapist.title;

/**
 * SEO başlık/description için kullanılan unvanlı tam ad.
 * Doğrulanmamış "Uzman" unvanını içermez.
 */
export const therapistFullTitle = `${therapistDisplayTitle} ${clinic.therapist.name}`;

/** Sayfa <title> ve OG başlığı için kısa form */
export const siteTitle = `${clinic.therapist.name} - ${therapistDisplayTitle} | Online Randevu`;

/** Sayfa <title> ve OG başlığı için kısa form (sosyal paylaşım) */
export const siteSocialTitle = `${clinic.therapist.name} - ${therapistDisplayTitle}`;

/** Site genelinde kullanılan meta açıklama */
export const siteDescription =
  `${therapistFullTitle} - Ortopedik, Nörolojik, Spor Fizyoterapisi. ` +
  'Online randevu sistemi, hasta odaklı rehabilitasyon. Maltepe/İstanbul.';

/** Telefonun görünen biçimi (tele linki ile birlikte) */
export const phoneDisplay = clinic.contact.phone;

/** WhatsApp görünen numarası */
export const whatsappDisplay = '+90 535 684 23 81';

/**
 * Yayınlanabilir iletişim bilgisi mi?
 * Doğrulanmış alanlar her zaman yayınlanır; doğrulanmamış alanlar için
 * `NEXT_PUBLIC_PUBLISH_CONTACT=1` gerekir.
 */
export function isContactPublishable(verified: boolean): boolean {
  return verified || contactPublished;
}
