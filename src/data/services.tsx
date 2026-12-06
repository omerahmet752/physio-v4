import { CheckCircle, Dumbbell, Brain, HeartPulse, Users, Stethoscope, Sparkles, Zap, Shield, Home, Baby, Flower2, House } from 'lucide-react';

/**
 * Kategori etiketleri — tek merkezden yönetilir.
 * Hizmet listesi, detay sayfası, randevu formu ve diğer yerler buradan alır.
 */
export const categoryLabels: Record<string, string> = {
  degerlendirme: 'İlk Değerlendirme',
  ortopedik: 'Ortopedik Rehabilitasyon',
  norolojik: 'Nörolojik Rehabilitasyon',
  spor: 'Spor Fizyoterapisi',
  manuel: 'Manuel Terapi',
  geriatrik: 'Geriatrik Rehabilitasyon',
};

/**
 * Randevu formu için hizmet türü seçenekleri — tek merkezden yönetilir.
 * shortDescription kullanılır, getServiceBySlug ile tutarlı kalır.
 */
export const appointmentTypes = [
  { value: 'degerlendirme', label: 'İlk Değerlendirme (45 dk)' },
  { value: 'ortopedik', label: 'Ortopedik Rehabilitasyon' },
  { value: 'norolojik', label: 'Nörolojik Rehabilitasyon' },
  { value: 'spor', label: 'Spor Fizyoterapisi' },
  { value: 'manuel', label: 'Manuel Terapi' },
  { value: 'geriatrik', label: 'Geriatrik Rehabilitasyon' },
];

export interface Service {
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: 'degerlendirme' | 'ortopedik' | 'norolojik' | 'spor' | 'manuel' | 'geriatrik';
  icon: React.ReactNode;
  conditions: string[];
  benefits: string[];
  duration: string;
  image: string;
  isActive: boolean; // Hizmet şu an sunuluyor mu?
}

export const services: Service[] = [
  {
    slug: 'ilk-degerlendirme',
    title: 'İlk Değerlendirme',
    shortDescription: 'Kapsamlı fizyoterapi değerlendirmesi ve kişiselleştirilmiş tedavi planı.',
    fullDescription: `
      <p>İlk değerlendirme, fizyoterapi sürecinin en önemli aşamasıdır. Bu seansınızda;</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>Detaylı anamnez (hastalık öyküsü) alınır</li>
        <li>Fiziksel muayene ve fonksiyonel testler yapılır</li>
        <li>Hareket aralığı, kas kuvveti ve denge değerlendirilir</li>
        <li>Postür analizi gerçekleştirilir</li>
        <li>Kişiselleştirilmiş tedavi planı oluşturulur</li>
      </ul>
      <p>Değerlendirme sonucunda size en uygun tedavi protokolü belirlenir ve süreç hakkında detaylı bilgi verilir.</p>
    `,
    category: 'degerlendirme',
    icon: <Stethoscope className="h-5 w-5" />,
    conditions: [
      'Bel, boyun ve omuz ağrıları',
      'Eklem sertliği ve hareket kısıtlılığı',
      'Kas çekilmesi ve gerilmesi',
      'Postür bozuklukları',
      'Cerrahi sonrası rehabilitasyon',
    ],
    benefits: [
      'Doğru tanı ve kök neden analizi',
      'Kişiselleştirilmiş tedavi planı',
      'Süreç yönetimi ve beklenen sonuçlar',
      'Ev programı ve ergonomi önerileri',
    ],
    duration: '45 dakika',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80',
    isActive: true,
  },
  {
    slug: 'ortopedik-rehabilitasyon',
    title: 'Ortopedik Rehabilitasyon',
    shortDescription: 'Eklem, kas ve bağ yaralanmalarının cerrahi sonrası ve konservatif rehabilitasyonu.',
    fullDescription: `
      <p>Ortopedik rehabilitasyon; eklem, kas, tendon ve bağ yaralanmalarının cerrahi sonrası ve konservatif rehabilitasyonunu kapsar.</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>Kırık sonrası mobilizasyon ve güçlendirme</li>
        <li>Bağ ve tendon yaralanmaları (ACL, menisküs, rotator manset)</li>
        <li>Eklem protez sonrası rehabilitasyon</li>
        <li>Osteoartrit (kireçlenme) yönetimi</li>
        <li>Postür bozuklukları ve omurgaslanma</li>
      </ul>
      <p>Hastaya özel egzersiz progamı, manuel terapi ve fizyoterapi ajanı kombinasyonu ile fonksiyonel kazanç hedeflenir.</p>
    `,
    category: 'ortopedik',
    icon: <Dumbbell className="h-5 w-5" />,
    conditions: [
      'Menisküs yırtığı ve çapraz bağ yaralanmaları',
      'Omurga cerrahisi sonrası rehabilitasyon',
      'Eklem protez (diz, kalça, omuz)',
      'Kireçlenme (osteoartrit) ağrı yönetimi',
      'Tendinopatiler (tenis dirseği, golf dirseği)',
    ],
    benefits: [
      'Hareket aralığı ve kas kuvveti kazancı',
      'Ağrı azaltma ve fonksiyon iyileştirme',
      'Cerrahi sonrası hızlı dönüş',
      'Kronik hastalıkların progresyon kontrolü',
    ],
    duration: '45-60 dakika',
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80',
    isActive: true,
  },
  {
    slug: 'norolojik-rehabilitasyon',
    title: 'Nörolojik Rehabilitasyon',
    shortDescription: 'İnme, MS, Parkinson ve sinir yaralanmalarında fonksiyonel kazandırma.',
    fullDescription: `
      <p>Nörolojik rehabilitasyon; merkezi ve periferik sinir sistemi hastalıklarında kaybedilen fonksiyonların kazandırılması veya en üst düzeye çıkarılması sürecidir.</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>İnme (felç) sonrası hemiplegi rehabilitasyonu</li>
        <li>Multiple Skleroz (MS) ve Parkinson hastalığı yönetimi</li>
        <li>Periferik sinir yaralanmaları ve nöropatiler</li>
        <li>Yürüme analizi ve ortotik destekleme</li>
        <li>Nörofizyoterapi yaklaşımları (Bobath, PNF, NDT)</li>
      </ul>
      <p>Multidisipliner yaklaşımla günlük yaşam aktivitelerinde bağımsızlık hedeflenir.</p>
    `,
    category: 'norolojik',
    icon: <Brain className="h-5 w-5" />,
    conditions: [
      'İnme sonrası felç ve yürüme bozukluğu',
      'Multiple Skleroz (MS) atak yönetimi',
      'Parkinson hastalığı hareket bozuklukları',
      'Gillen-Barre sendromu rehabilitasyonu',
      'Periferik sinir yaralanmaları',
    ],
    benefits: [
      'Motor kontrol ve koordinasyon kazancı',
      'Yürüme hızı ve kalitesi iyileştirme',
      'Denge ve düşme riski azaltma',
      'Günlük yaşam bağımsızlığı',
    ],
    duration: '45-60 dakika',
    image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=1200&q=80',
    isActive: true,
  },
  {
    slug: 'spor-fizyoterapisi',
    title: 'Spor Fizyoterapisi',
    shortDescription: 'Sporcu yaralanmalarında rehabilitasyon, performans optimizasyonu ve yaralanma önleme.',
    fullDescription: `
      <p>Spor fizyoterapisi; amatör ve profesyonel sporcuların yaralanma sonrası rehabilitasyonu, performans artışı ve yaralanma önleme programlarını kapsar.</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>Spor spesifik yaralanma rehabilitasyonu</li>
        <li>Yürüyüş/koşu analizi ve biyomekanik optimizasyon</li>
        <li>Kademeli spor yükü ve dönüş programları</li>
        <li>Kinesio teyping ve fonksiyonel bandaj</li>
        <li>Proprioseptif ve reaktif antrenman</li>
      </ul>
      <p>Spor branşına özel testlerle başlangıç seviyesi belirlenir, hedeflere yönelik program hazırlanır.</p>
    `,
    category: 'spor',
    icon: <HeartPulse className="h-5 w-5" />,
    conditions: [
      'Koşu yaralanmaları (diz, ayak bileği, kalça)',
      'Omuz ve dirsek yaralanmaları (tenis, yüzme)',
      'Kas yaralanmaları (strain, contusion)',
      'Aşırı kullanım sendromları',
      'Cerrahi sonrası spora dönüş',
    ],
    benefits: [
      'Güvenli ve hızlı spora dönüş',
      'Performans artışı ve verimlilik',
      'Yaralanma riski azaltma',
      'Sporcu eğitimi ve öz-yönetim',
    ],
    duration: '45-60 dakika',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80',
    isActive: true,
  },
  {
    slug: 'manuel-terapi',
    title: 'Manuel Terapi',
    shortDescription: 'Eklem ve yumuşak doku mobilizasyonu, manipülasyon ve özel el teknikleri.',
    fullDescription: `
      <p>Manuel terapi; klinik akıl yürütme süreciyle belirlenen eklem, kas ve sinir dokularına uygulanan özel el teknikleridir.</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>Eklem mobilizasyonu (Maitland, Kaltenborn, Mulligan)</li>
        <li>Yumuşak doku mobilizasyonu ve miyofascial release</li>
        <li>Sinir mobilizasyonu (nörodinamik teknikler)</li>
        <li>Kas enerji teknikleri (MET) ve trigger point tedavisi</li>
        <li>Kinesio teyping ve fonksiyonel teyp</li>
      </ul>
      <p>Acute ve kronik muskuloskeletal ağrılarda etkili, evidans tabanlı yaklaşım.</p>
    `,
    category: 'manuel',
    icon: <Users className="h-5 w-5" />,
    conditions: [
      'Akut ve kronik bel/boyun ağrısı',
      'Eklem sertliği ve kilitlenme',
      'Miyofascial ağrı sendromu',
      'Baş ağrısı (servikojenik)',
      'Skapular diskinzi ve omuz impingmanı',
    ],
    benefits: [
      'Anında hareket aralığı artışı',
      'Ağrı modülasyonu ve gevşeme',
      'Fonksiyonel hareket kalitesi',
      'Egzersiz toleransının artması',
    ],
    duration: '45 dakika',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=80',
    isActive: true,
  },
  {
    slug: 'geriatrik-rehabilitasyon',
    title: 'Geriatrik Rehabilitasyon',
    shortDescription: 'Yaşlı bireylerde düşme riski azaltma, mobilite koruma ve yaşam kalitesi.',
    fullDescription: `
      <p>Geriatrik rehabilitasyon; yaşlı bireylerde fonksiyonel kapasiteyi koruma, düşme riskini azaltma ve bağımsızlığı desteklemeyi hedefler.</p>
      <ul className="list-disc pl-6 my-4 space-y-2">
        <li>Düşme riski değerlendirmesi ve önleme programları</li>
        <li>Denge ve koordinasyon antrenmanı</li>
        <li>Sarkopeni (kas kaybı) yönetimi ve direnç antrenmanı</li>
        <li>Kronik hastalık yönetimi ve polifarmasi desteği</li>
        <li>Ev güvenliği ve uyarlama önerileri</li>
      </ul>
      <p>Kişiye özel, güvenli ve kademeli programlara dayalı yaklaşım.</p>
    `,
    category: 'geriatrik',
    icon: <Shield className="h-5 w-5" />,
    conditions: [
      'Yaşla bağlı denge bozukluğu ve düşme riski',
      'Sarkopeni ve kas gücü kaybı',
      'Osteoartrit ve eklem ağrıları',
      'Cerrahi sonrası (kalça kırığı vb.) rehabilitasyon',
      'Nörolojik hastalıklar (Parkinson, inme)',
    ],
    benefits: [
      'Düşme riski ve kırık oranında azalma',
      'Bağımsız yürüme ve günlük aktiviteler',
      'Kas kütlesi ve kuvvet koruma',
      'Yaşam kalitesi ve sosyal katılım',
    ],
    duration: '45 dakika',
    image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=1200&q=80',
    isActive: true,
  },
];

/** Aktif hizmetleri getir */
export const activeServices = services.filter(s => s.isActive);

/** Slug'a göre hizmet getir */
export function getServiceBySlug(slug: string): Service | undefined {
  return services.find(s => s.slug === slug);
}

/** Kategoriye göre hizmetleri getir */
export function getServicesByCategory(category: Service['category']): Service[] {
  return activeServices.filter(s => s.category === category);
}

/** Tüm kategorileri getir */
export function getAllCategories(): Array<{ key: string; label: string }> {
  return Object.entries(categoryLabels).map(([key, label]) => ({ key, label }));
}
