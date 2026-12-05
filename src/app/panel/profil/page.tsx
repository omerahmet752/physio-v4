import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { User, Mail, Phone, Calendar, Shield, Settings, Camera, FileText, Plus, LogOut, HeartPulse } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/profil');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { medicalInfo: true },
  });

  if (!user) {
    redirect('/giris');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="surface-ivory border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-5">
          <hr className="divider h-px bg-champagne flex-1" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">Profil</span>
        </div>
        <h1 className="font-display font-semibold text-h2 text-deep-forest mb-2"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Profilim
        </h1>
        <p className="text-text-muted">Kişisel bilgilerinizi ve hesap ayarlarınızı yönetin</p>
      </div>

      {/* Profile Header Card */}
      <div className="surface-white border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
              <User className="h-12 w-12" />
            </div>
            <Link
              href="/panel/profil/duzenle"
              className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary-light transition-colors"
              aria-label="Profil fotoğrafı değiştir"
            >
              <Camera className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-2"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              {user.name || 'Ad Soyad'}
            </h2>
            <p className="text-text-muted">{user.email}</p>
            <p className="text-sm text-text-muted mt-2 flex items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                <Shield className="h-3 w-3" aria-hidden="true" />
                {user.role === 'PATIENT' ? 'Hasta' : user.role === 'THERAPIST' ? 'Fizyoterapist' : 'Yönetici'}
              </span>
            </p>
            <p className="text-sm text-text-muted mt-2 flex items-center justify-center sm:justify-start gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Üye sejak {formatDate(user.createdAt.toISOString())}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Info Sections */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Contact Info */}
        <section className="surface-white border border-border rounded-2xl p-6">
          <h3 className="font-display font-semibold text-h4 text-deep-forest mb-5 flex items-center gap-2"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
            İletişim Bilgileri
          </h3>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-text-muted">E-posta</dt>
              <dd className="font-medium text-text mt-1">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-text-muted">Telefon</dt>
              <dd className="font-medium text-text mt-1">{user.phone || 'Belirtilmemiş'}</dd>
            </div>
            {user.dateOfBirth && (
              <div>
                <dt className="text-sm text-text-muted">Doğum Tarihi</dt>
                <dd className="font-medium text-text mt-1">{formatDate(user.dateOfBirth.toISOString())}</dd>
              </div>
            )}
            {user.address && (
              <div>
                <dt className="text-sm text-text-muted">Adres</dt>
                <dd className="font-medium text-text mt-1">{user.address}</dd>
              </div>
            )}
          </dl>
          <Link href="/panel/profil/duzenle" className="mt-6 inline-flex items-center gap-2 text-primary font-medium hover:underline">
            <Settings className="h-4 w-4" aria-hidden="true" />
            Bilgileri Düzenle
          </Link>
        </section>

        {/* Medical Info */}
        <section className="surface-white border border-border rounded-2xl p-6">
          <h3 className="font-display font-semibold text-h4 text-deep-forest mb-5 flex items-center gap-2"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
            Sağlık Bilgileri
          </h3>
          {user.medicalInfo ? (
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-text-muted">Mevcut Hastalıklar</dt>
                <dd className="mt-1">
                  {user.medicalInfo.conditions.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-text">
                      {user.medicalInfo.conditions.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-text-muted">Belirtilmemiş</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-text-muted">Kullanılan İlaçlar</dt>
                <dd className="mt-1">
                  {user.medicalInfo.medications.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-text">
                      {user.medicalInfo.medications.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-text-muted">Belirtilmemiş</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-text-muted">Alerjiler</dt>
                <dd className="mt-1">
                  {user.medicalInfo.allergies.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-text">
                      {user.medicalInfo.allergies.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-text-muted">Yok / Belirtilmemiş</span>
                  )}
                </dd>
              </div>
              {user.medicalInfo.emergencyContact && (
                <div>
                  <dt className="text-sm text-text-muted">Acil Durum Kişisi</dt>
                  <dd className="font-medium text-text mt-1">{user.medicalInfo.emergencyContact}</dd>
                </div>
              )}
              {user.medicalInfo.emergencyPhone && (
                <div>
                  <dt className="text-sm text-text-muted">Acil Durum Telefonu</dt>
                  <dd className="font-medium text-text mt-1">{user.medicalInfo.emergencyPhone}</dd>
                </div>
              )}
            </dl>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-text-muted mx-auto mb-4" aria-hidden="true" />
              <p className="text-text-muted mb-4">Henüz sağlık bilgilerinizi eklememişsiniz</p>
              <Link href="/panel/bilgilerim">
                <Button variant="outline" icon={<Plus className="h-4 w-4" />}>
                  Bilgileri Ekle
                </Button>
              </Link>
            </div>
          )}
          {user.medicalInfo && (
            <Link href="/panel/bilgilerim" className="mt-6 inline-flex items-center gap-2 text-primary font-medium hover:underline">
              <Settings className="h-4 w-4" aria-hidden="true" />
              Bilgileri Güncelle
            </Link>
          )}
        </section>
      </div>

      {/* Account Actions */}
      <section className="surface-white border border-border rounded-2xl p-6">
        <h3 className="font-display font-semibold text-h4 text-deep-forest mb-5"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Hesap İşlemleri
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link href="/panel/ayarlar">
            <Button variant="outline" className="w-full justify-start gap-3">
              <Settings className="h-5 w-5" aria-hidden="true" />
              <span>Ayarlar</span>
            </Button>
          </Link>
          <Link href="/panel/sifre-degistir">
            <Button variant="outline" className="w-full justify-start gap-3">
              <Shield className="h-5 w-5" aria-hidden="true" />
              <span>Şifre Değiştir</span>
            </Button>
          </Link>
          <Button variant="outline" className="w-full justify-start gap-3 text-danger hover:bg-danger/5 hover:border-danger/10">
            <LogOut className="h-5 w-5" aria-hidden="true" />
            <span>Çıkış Yap</span>
          </Button>
          <Button variant="outline" className="w-full justify-start gap-3 text-danger hover:bg-danger/5 hover:border-danger/10">
            <User className="h-5 w-5" aria-hidden="true" />
            <span>Hesabı Sil</span>
          </Button>
        </div>
      </section>

      {/* Quick Appointment CTA */}
      <section className="surface-forest rounded-2xl p-8 lg:p-12 text-on-forest text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-forest-light/20 to-forest/20" aria-hidden="true" />
        <div className="absolute inset-4 border border-white/10" aria-hidden="true" />
        <div className="absolute inset-8 border border-white/5" aria-hidden="true" />
        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-champagne/20 mb-4" aria-hidden="true">
            <HeartPulse className="h-8 w-8 text-champagne" />
          </div>
          <h3 className="font-display font-semibold text-h3 mb-3"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Randevu Almak İster misiniz?
          </h3>
          <p className="mb-8 max-w-md mx-auto text-on-forest/80">
            Fizyoterapi değerlendirmesi için uygun bir zaman ayarlayın.
          </p>
          <Link href="/randevu" className="inline-flex items-center justify-center px-7 py-4 bg-champagne text-warning-foreground font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[52px]">
            Randevu Alın
          </Link>
        </div>
      </section>
    </div>
  );
}