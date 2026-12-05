import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatDate, formatTime } from '@/lib/utils';
import Link from 'next/link';
import { Calendar, Clock, CheckCircle, XCircle, Clock as ClockIcon, ArrowRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui';
import { CancelAppointmentButton } from './CancelAppointmentButton';

const statusConfig = {
  PENDING: { label: 'Beklemede', color: 'bg-warning/10 text-warning border-warning/20', icon: ClockIcon },
  CONFIRMED: { label: 'Onaylandı', color: 'bg-success/10 text-success border-success/20', icon: CheckCircle },
  CANCELLED: { label: 'İptal Edildi', color: 'bg-danger/10 text-danger border-danger/20', icon: XCircle },
  COMPLETED: { label: 'Tamamlandı', color: 'bg-primary/10 text-primary border-primary/20', icon: CheckCircle },
  NO_SHOW: { label: 'Gelmedi', color: 'bg-border/50 text-text-subtle border-border/50', icon: XCircle },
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

export default async function AppointmentsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/randevularim');
  }

  const appointments = await prisma.appointment.findMany({
    where: { userId: session.user.id },
    orderBy: { date: 'desc' },
  });

  const upcoming = appointments.filter(
    (a) => a.status === 'PENDING' || a.status === 'CONFIRMED'
  );
  const past = appointments.filter(
    (a) => a.status === 'COMPLETED' || a.status === 'CANCELLED' || a.status === 'NO_SHOW'
  );

  return (
    <div className="space-y-10 lg:space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-h2 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Randevularım
          </h1>
          <p className="text-text-muted mt-2">Geçmiş ve gelecek randevularınızı görüntüleyin ve yönetin</p>
        </div>
        <Link href="/randevu">
          <Button icon={<Plus className="h-5 w-5" />}>
            Yeni Randevu Al
          </Button>
        </Link>
      </div>

      {/* Upcoming Appointments */}
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="font-display font-semibold text-h4 text-deep-forest mb-6"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Yaklaşan Randevular <span className="text-text-muted font-normal">({upcoming.length})</span>
        </h2>

        {upcoming.length === 0 ? (
          <div className="text-center py-16 border border-border-hairline rounded-2xl bg-surface-muted">
            <Calendar className="h-14 w-14 text-text-subtle mx-auto mb-4" aria-hidden="true" />
            <h3 className="font-semibold text-text mb-2">Yaklaşan randevunuz yok</h3>
            <p className="text-text-muted mb-6">İlk randevunuzu almak için aşağıdaki butona tıklayın</p>
            <Link href="/randevu">
              <Button icon={<Plus className="h-4 w-4" />}>
                Randevu Al
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {upcoming.map((appointment) => {
              const config = statusConfig[appointment.status];
              const StatusIcon = config.icon;

              return (
                <article
                  key={appointment.id}
                  className="p-6 lg:p-7 rounded-2xl border border-border bg-white hover:border-champagne/40 hover:shadow-soft transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0" aria-hidden="true">
                        <Calendar className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-text">{typeLabels[appointment.appointmentType]}</h3>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-text-muted">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" aria-hidden="true" />
                            {formatDate(appointment.date.toISOString())}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" aria-hidden="true" />
                            {formatTime(appointment.startTime)}
                          </span>
                        </div>
                        {appointment.notes && (
                          <p className="mt-2 text-sm text-text-muted line-clamp-2">{appointment.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:ml-auto">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${config.color}`}>
                        <StatusIcon className="h-4 w-4" aria-hidden="true" />
                        {config.label}
                      </span>

                      {appointment.status === 'PENDING' || appointment.status === 'CONFIRMED' ? (
                        <div className="flex gap-2">
                          <CancelAppointmentButton appointmentId={appointment.id} />
                          <Link href={`/panel/randevularim/${appointment.id}`}>
                            <Button size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                              Detay
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <Link href={`/panel/randevularim/${appointment.id}`}>
                          <Button variant="outline" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                            Detay
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Appointments */}
      {past.length > 0 && (
        <section aria-labelledby="past-heading">
          <h2 id="past-heading" className="font-display font-semibold text-h4 text-deep-forest mb-6"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Geçmiş Randevular <span className="text-text-muted font-normal">({past.length})</span>
          </h2>
          <div className="space-y-3">
            {past.map((appointment) => {
              const config = statusConfig[appointment.status];
              const StatusIcon = config.icon;

              return (
                <article
                  key={appointment.id}
                  className="p-4 lg:p-5 rounded-xl border border-border-hairline bg-white/50 hover:border-border transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-border/30 flex items-center justify-center text-text-subtle flex-shrink-0" aria-hidden="true">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-text">{typeLabels[appointment.appointmentType]}</p>
                        <p className="text-sm text-text-muted flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatDate(appointment.date.toISOString())}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatTime(appointment.startTime)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${config.color}`}>
                      <StatusIcon className="h-4 w-4" aria-hidden="true" />
                      {config.label}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}