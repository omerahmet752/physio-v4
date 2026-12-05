import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Users, FileText, Settings, HeartPulse, Plus, Eye, Edit, Clock, CheckCircle, XCircle, User } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDate, formatTime } from '@/lib/utils';
import { Button } from '@/components/ui';

export default async function PanelDashboard() {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel');
  }

  // Role-based redirect
  if (session.user.role === 'ADMIN') {
    redirect('/panel/admin');
  }

  // For THERAPIST (secretary) and PATIENT, show appropriate dashboard
  const isSecretary = session.user.role === 'THERAPIST';

  // Fetch data based on role
  let appointments: any[] = [];
  let patients: any[] = [];

  if (isSecretary) {
    // Secretary sees all appointments and patients
    const [allAppointments, allPatients] = await Promise.all([
      prisma.appointment.findMany({
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          therapist: { include: { user: { select: { name: true } } } },
        },
        orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
        take: 20,
      }),
      prisma.user.findMany({
        where: { role: 'PATIENT' },
        select: { id: true, name: true, email: true, phone: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);
    appointments = allAppointments;
    patients = allPatients;
  } else {
    // Patient sees only their appointments
    appointments = await prisma.appointment.findMany({
      where: { userId: session.user.id },
      include: {
        therapist: { include: { user: { select: { name: true } } } },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      take: 10,
    });
  }

  const statusConfig = {
    PENDING: { label: 'Beklemede', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Calendar },
    CONFIRMED: { label: 'Onaylandı', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
    CANCELLED: { label: 'İptal', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
    COMPLETED: { label: 'Tamamlandı', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CheckCircle },
    NO_SHOW: { label: 'Gelmemiş', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: XCircle },
  } as const;

  const typeLabels = {
    DEGERLENDIRME: 'İlk Değerlendirme',
    ORTOPEDIK: 'Ortopedik Rehabilitasyon',
    NOROLOJIK: 'Nörolojik Rehabilitasyon',
    SPOR: 'Spor Fizyoterapisi',
    MANUEL: 'Manuel Terapi',
    GERIATRIK: 'Geriatrik Rehabilitasyon',
    EVDE: 'Evde Fizyoterapi',
  } as const;

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-h2 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            {isSecretary ? 'Sekreter Paneli' : 'Hasta Paneli'}
          </h1>
          <p className="text-text-muted mt-2">
            {isSecretary
              ? 'Randevuları, hastaları ve klinik operasyonlarını yönetin'
              : 'Randevularınızı ve profilinizi yönetin'}
          </p>
        </div>
        <div className="flex gap-3">
          {isSecretary && (
            <Link href="/panel/admin/randevular/yeni">
              <Button icon={<Plus className="h-5 w-5" />}>
                Yeni Randevu
              </Button>
            </Link>
          )}
          <Link href="/randevu">
            <Button variant="outline" icon={<Calendar className="h-5 w-5" />}>
              Randevu Al
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards for Secretary */}
      {isSecretary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Bugünkü Randevular"
            value={appointments.filter(a => {
              const today = new Date();
              today.setHours(0,0,0,0);
              const aptDate = new Date(a.date);
              aptDate.setHours(0,0,0,0);
              return aptDate.getTime() === today.getTime();
            }).length}
            icon={Calendar}
            href="/panel/admin/randevular"
          />
          <StatCard
            title="Bekleyen Onay"
            value={appointments.filter(a => a.status === 'PENDING').length}
            icon={Clock}
            href="/panel/admin/randevular?status=PENDING"
          />
          <StatCard
            title="Toplam Hasta"
            value={patients.length}
            icon={Users}
            href="/panel/admin/hastalar"
          />
          <StatCard
            title="Bu Ay Randevu"
            value={appointments.filter(a => {
              const now = new Date();
              const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
              const aptDate = new Date(a.date);
              return aptDate >= startOfMonth;
            }).length}
            icon={FileText}
            href="/panel/admin/randevular"
          />
        </div>
      )}

      {/* Recent Appointments */}
      <section aria-labelledby="appointments-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="appointments-heading" className="font-display font-semibold text-h3 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            {isSecretary ? 'Son Randevular' : 'Randevularım'}
          </h2>
          {isSecretary && (
            <Link
              href="/panel/admin/randevular"
              className="text-sm font-medium text-forest hover:text-champagne transition-colors"
            >
              Tümünü gör →
            </Link>
          )}
        </div>

        <div className="surface-white border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead>
                <tr className="border-b border-border bg-surface-muted">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                    {isSecretary ? 'Hasta' : 'Hizmet'}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                    Tarih / Saat
                  </th>
                  {isSecretary && (
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Fizyoterapist
                    </th>
                  )}
                  <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                    Durum
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={isSecretary ? 5 : 4} className="px-4 py-12 text-center text-text-muted">
                      <Calendar className="h-12 w-12 mx-auto mb-4 text-text-muted/50" aria-hidden="true" />
                      <p>{isSecretary ? 'Henüz randevu yok' : 'Randevunuz bulunmuyor'}</p>
                      {!isSecretary && (
                        <Link href="/randevu" className="mt-4 inline-block">
                          <Button icon={<Plus className="h-4 w-4" />}>
                            İlk Randevumu Al
                          </Button>
                        </Link>
                      )}
                    </td>
                  </tr>
                ) : (
                  appointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-surface-muted/50 transition-colors">
                      <td className="px-4 py-4">
                        <div>
                          {isSecretary ? (
                            <>
                              <p className="font-medium text-text">{apt.user.name || 'İsimsiz'}</p>
                              <p className="text-sm text-text-muted">{apt.user.email}</p>
                            </>
                          ) : (
                            <p className="font-medium text-text">
                              {typeLabels[apt.appointmentType as keyof typeof typeLabels] || apt.appointmentType}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-text">{formatDate(new Date(apt.date).toISOString())}</p>
                          <p className="text-sm text-text-muted">{formatTime(apt.startTime)} - {formatTime(apt.endTime)}</p>
                        </div>
                      </td>
                      {isSecretary && (
                        <td className="px-4 py-4">
                          <p className="text-text">{apt.therapist?.user?.name || 'Atanmamış'}</p>
                        </td>
                      )}
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig[apt.status as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                          {statusConfig[apt.status as keyof typeof statusConfig]?.label || apt.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          {isSecretary ? (
                            <>
                              <Link
                                href={`/panel/admin/randevular/${apt.id}`}
                                className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors"
                                title="Detay"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <Link
                                href={`/panel/admin/randevular/${apt.id}/duzenle`}
                                className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors"
                                title="Düzenle"
                              >
                                <Edit className="h-4 w-4" />
                              </Link>
                            </>
                          ) : (
                            <Link
                              href={`/panel/randevularim/${apt.id}`}
                              className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors"
                              title="Detay"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Quick Links for Patients */}
      {!isSecretary && (
        <section aria-labelledby="quick-links-heading">
          <h2 id="quick-links-heading" className="font-display font-semibold text-h3 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Hızlı Erişim
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/panel/randevularim">
              <QuickLinkCard icon={Calendar} title="Randevularım" description="Geçmiş ve gelecek randevular" />
            </Link>
            <Link href="/panel/profil">
              <QuickLinkCard icon={User} title="Profil" description="Kişisel bilgiler ve ayarlar" />
            </Link>
            <Link href="/panel/bilgilerim">
              <QuickLinkCard icon={FileText} title="Sağlık Bilgileri" description="Hastalık, ilaç, alerji kayıtları" />
            </Link>
            <Link href="/panel/ayarlar">
              <QuickLinkCard icon={Settings} title="Ayarlar" description="Bildirim ve gizlilik ayarları" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, href }: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block surface-white border border-border rounded-2xl p-5 hover:border-primary/50 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-muted mb-1">{title}</p>
          <p className="font-display font-semibold text-3xl text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            {value}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}

function QuickLinkCard({ icon: Icon, title, description }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="surface-white border border-border rounded-2xl p-5 hover:border-primary/50 hover:shadow-soft transition-all">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-semibold text-deep-forest mb-1">{title}</h3>
      <p className="text-sm text-text-muted">{description}</p>
    </div>
  );
}