export interface Condition {
  slug: string;
  title: string;
  shortDescription: string;
  symptoms: string[];
  causes: string[];
  treatmentApproach: string[];
  relatedServiceSlug: string;
  featured: boolean;
}

export const conditions: Condition[] = [
  {
    slug: 'bel-agrisi',
    title: 'Bel Ağrısı',
    shortDescription: 'Bel bölgesinde ağrı, zorlanma ve hareket kısıtlılığının fizyoterapik tedavisi.',
    symptoms: [
      'Bel bölgesinde ağrı ve gerginlik',
      'Oturma ve kalkmada zorlanma',
      'Öne eğilme veya dönmede ağrı',
      'Uykuda ağrı nedeniyle uyanma',
      'Bacakta ağrı veya uyuşma',
    ],
    causes: [
      'Mekanik bel ağrısı (kötü postür, uzun süreli oturma)',
      'Disk herniasyonu / fıtık',
      'Bel kanalı daralması (spinal stenoz)',
      'Sakroiliak eklem disfonksiyonu',
      'Kas zorlanması veya spazmı',
    ],
    treatmentApproach: [
      'Manuel terapi ve spinal mobilizasyon',
      'Kronik ağrı yönetimi (ağrı eğitimi)',
      'Postural düzeltme ve core stabilizasyon',
      'Nörodinamik mobilizasyon',
      'Kademeli aktivasyon ve fonksiyonel egzersiz',
    ],
    relatedServiceSlug: 'manuel-terapi',
    featured: true,
  },
  {
    slug: 'boyun-agrisi',
    title: 'Boyun Ağrısı',
    shortDescription: 'Servikal bölge ağrıları, baş ağrısı ve omuz gerginliğinin tedavisi.',
    symptoms: [
      'Boyun ve omuz bölgesinde ağrı',
      'Başa giden ağrı veya baş ağrısı',
      'Kollar veya parmaklarda uyuşma',
      'Boyun hareketlerinde kısıtlılık',
      'Omuzlarda gerginlik hissi',
    ],
    causes: [
      'Servikal disk herniasyonu',
      'Servikal spondiloza (kireçlenme)',
      'Kas-uzun bağ gerginliği',
      'Kötü postür ve "text neck" sendromu',
      'Travma sonrası boyun ağrısı (whiplash)',
    ],
    treatmentApproach: [
      'Servikal manuel terapi',
      'Nörodinamik mobilizasyon (median, ulnar sinir)',
      'Kinesio teyping',
      'Boyun ve skapular stabilizasyon egzersizleri',
      'Ergonomi ve postür eğitimi',
    ],
    relatedServiceSlug: 'manuel-terapi',
    featured: true,
  },
  {
    slug: 'diz-agrisi',
    title: 'Diz Ağrısı',
    shortDescription: 'Diz eklemi ağrılarında menisküs, kireçlenme ve bağ yaralanmalarının rehabilitasyonu.',
    symptoms: [
      'Diz iç veya dış ağrısı',
      'Merdiven inip-çıkarken zorlanma',
      'Dizde şişlik ve ısı artışı',
      'Diz kilitlenmesi veya takılması',
      'Spor aktivitelerinde ağrı',
    ],
    causes: [
      'Menisküs yırtığı',
      'Ön çapraz bağ (ACL) yaralanması',
      'Patellofemoral sendrom (koşucu dizi)',
      'Diz osteoartriti (kireçlenmesi)',
      'Baker kisti',
    ],
    treatmentApproach: [
      'Diz mobilizasyonu ve manuel terapi',
      'Quadriceps ve hamstring güçlendirme',
      'Propriyoseptif ve denge egzersizleri',
      'Kinesio teyping ve patella desteği',
      'Yürüyüş ve koşu analizi',
    ],
    relatedServiceSlug: 'ortopedik-rehabilitasyon',
    featured: true,
  },
  {
    slug: 'omuz-agrisi',
    title: 'Omuz Ağrısı',
    shortDescription: 'Omuz dondurma, impingman ve rotator manşet yaralanmalarının tedavisi.',
    symptoms: [
      'Omuz hareketinde ağrı ve kısıtlılık',
      'Kolun yukarı kaldırılmasında zorlanma',
      'Gece ağrısı (yatarken)',
      'Omuzda güç kaybı',
      'İnme sonrası omuz ağrısı',
    ],
    causes: [
      'Rotator manşet tendinopatisi',
      'Subakromital impingman (sıkışma)',
      'Adesiv kapsülit (frozen shoulder)',
      'Omuz çıkığı (instabilite)',
      'İnme sonrası subluksasyon',
    ],
    treatmentApproach: [
      'Omuz eklem mobilizasyonu',
      'Rotator manşet ve skapular stabilizasyon',
      'Kinesio teyping',
      'Kademeli kapsül germe egzersizleri',
      'Ağrı yönetimi ve aktivite modifikasyonu',
    ],
    relatedServiceSlug: 'ortopedik-rehabilitasyon',
    featured: true,
  },
  {
    slug: 'kireclenme',
    title: 'Kireçlenme (Osteoartrit)',
    shortDescription: 'Eklem kireçlenmesinde ağrı yönetimi ve mobiliteyi koruma programı.',
    symptoms: [
      'Aktivite sonrası eklem ağrısı',
      'Sabah sertliği (30 dakikadan kısa)',
      'Eklem hareketlerinde kısıtlılık',
      'Kemik üzerinde hassasiyet',
      'Sabah ağrısı ve şişlik',
    ],
    causes: [
      'Yaşa bağlı kıkırdak dejenerasyonu',
      'Eklem yükünün artması (obezite, aktivite)',
      'Geçirilmiş eklem yaralanmaları',
      'Genetik yatkınlık',
      'Kas dengesizlikleri',
    ],
    treatmentApproach: [
      'Eklem mobilizasyonu ve manuel terapi',
      'Kıkırdak koruyucu egzersizler',
      'Kas güçlendirme ve propriyoseptif çalışma',
      'Kilo yönetimi desteği',
      'Eklem içi destekleme (brace, ortez) önerileri',
    ],
    relatedServiceSlug: 'ortopedik-rehabilitasyon',
    featured: false,
  },
  {
    slug: 'skolyoz',
    title: 'Skolyoz',
    shortDescription: 'Omurga eğriliklerinde postüral düzeltme ve kas dengesizliği tedavisi.',
    symptoms: [
      'Omuz ve kalça seviyesinde asimetri',
      'Bel bölgesinde tek taraflı ağrı',
      'Uzun süreli oturma sonrası sırt ağrısı',
      'Nefes alma güçlüğü (şiddetli durumlarda)',
      'Görsel duruş bozukluğu',
    ],
    causes: [
      'İdiyopatik (yapısal) skolyoz',
      'Kötü postür ve kronik kompresyon',
      'Fonksiyonel skolyoz (asimetrik kas çalışması)',
      'Nöromusküler hastalıklar',
      'Travma sonrası skolyoz',
    ],
    treatmentApproach: [
      'Postüral düzeltme egzersizleri (Schroth temelli)',
      'Simetrik güçlendirme çalışmaları',
      'CORE stabilizasyon',
      'Günlük yaşam aktiviteleri düzenleme',
      'Gelişim döneminde takip ve ilerleme izlemi',
    ],
    relatedServiceSlug: 'ortopedik-rehabilitasyon',
    featured: false,
  },
  {
    slug: 'inme-rehabilitasyonu',
    title: 'İnme (Felç) Rehabilitasyonu',
    shortDescription: 'İnme sonrası fonksiyonel kazanım, yürüme ve üst ekstremite rehabilitasyonu.',
    symptoms: [
      'Vücut kontrolü kaybı',
      'Yüz ve kol felci',
      'Yürüyüş bozukluğu (hemiplegik yürüyüş)',
      'Kol ve el fonksiyon kaybı',
      'Konuşma ve yutma güçlüğü',
    ],
    causes: [
      'Beyin iskemik veya hemorajik inme',
      'Geçirilmiş beyin anevrizması',
      'Kafa travması',
      'Doğuştan nörolojik hastalıklar',
    ],
    treatmentApproach: [
      'Bobath / NDT yaklaşımı',
      'PNF (Proprioseptif Nöromüsküler Fasilitasyon)',
      'Fonksiyonel elektrostimülasyon (FES)',
      'Yürüme eğitimi ve yürüme analizi',
      'Kol ve el fonksiyon kazandırma çalışmaları',
    ],
    relatedServiceSlug: 'norolojik-rehabilitasyon',
    featured: true,
  },
  {
    slug: 'fibromiyalji',
    title: 'Fibromiyalji',
    shortDescription: 'Yaygın ağrı, yorgunluk ve uyku sorunlarında multidisipliner fizyoterapi.',
    symptoms: [
      'Yaygın kas ağrısı ve hassasiyeti',
      'Sabah dinlenmemiş uyanma',
      'Yorgunluk ve enerji düşüklüğü',
      'Uyku bozuklukları',
      'Kognitif sorunlar ("beyin sisi")',
    ],
    causes: [
      'Merkezi sinir sistemi sensitizasyonu',
      'Genetik yatkınlık',
      'Travma ve stres öyküsü',
      'Hormonal değişimler',
      'İnflamatuvar süreçler',
    ],
    treatmentApproach: [
      'Kademeli aerobik aktivasyon',
      'Hidroterapi (sıcak su egzersizi)',
      'Nefes ve relaksasyon teknikleri',
      'Uyku hijyeni eğitimi',
      'Ağrı yönetimi ve öz-yönetim stratejileri',
    ],
    relatedServiceSlug: 'manuel-terapi',
    featured: false,
  },
  {
    slug: 'bilek-el-yaralanmalari',
    title: 'Bilek ve El Yaralanmaları',
    shortDescription: 'Kırık, tendinit ve karpal tünel sendromunda el rehabilitasyonu.',
    symptoms: [
      'Bilekte veya elde ağrı',
      'Güç kaybı (tutuş, kavrama)',
      'Bilekte uyuşma (karpal tünel)',
      'Şişlik ve hareket kısıtlılığı',
      'İşe dönüş güçlüğü',
    ],
    causes: [
      'Karpal tünel sendromu',
      'De Quervain tendiniti',
      'Tenosynovitler',
      'Kırıklar ve çıkıklar',
      'Tendon yaralanmaları',
    ],
    treatmentApproach: [
      'Splint/ortez uygulaması',
      'Tendon yüklenme egzersizleri (eccentric)',
      'Mobilizasyon ve kaydırma teknikleri',
      'Duyusal yeniden eğitim',
      'Ergonomi ve işe dönüş planlaması',
    ],
    relatedServiceSlug: 'manuel-terapi',
    featured: false,
  },
];

export const getConditionBySlug = (slug: string): Condition | undefined => {
  const normalizedSlug = slug.normalize('NFC');
  return conditions.find((c) => c.slug.normalize('NFC') === normalizedSlug);
};

export const featuredConditions = conditions.filter((c) => c.featured);
