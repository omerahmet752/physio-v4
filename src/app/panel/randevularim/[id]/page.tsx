import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatDate, formatTime } from '@/lib/utils';
import Link from 'next/link';
import { Calendar, Clock, CheckCircle, XCircle, Clock as ClockIcon, ArrowLeft, HeartPulse, MapPin, User, Mail, Phone, FileText, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui';
import { CancelAppointmentButton } from '../CancelAppointmentButton';

export const metadata: Metadata = {
  title: 'Randevu Detayı - Hasta Paneli',
};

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

async function getAppointment(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      therapist: {
        include: {
          user: { select: { name: true, email: true, phone: true } },
        },
      },
    },
  });
}

export default async function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/giris?callbackUrl=/panel/randevularim');
  }

  const { id } = await params;
  const appointment = await getAppointment(id);

  if (!appointment || appointment.userId !== session.user.id) {
    redirect('/panel/randevularim');
  }

  const config = statusConfig[appointment.status];
  const StatusIcon = config.icon;

  return (
    <div className="max-w-3xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/panel/randevularim"
            className="inline-flex items-center gap-2 text-text-muted hover:text-forest transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="font-display font-semibold text-h2 text-deep-forest"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Randevu Detayı
            </h1>
            <p className="text-text-muted mt-1">#{id.slice(0, 8)}</p>
          </div>
        </div>
      </div>

      {/* Appointment Card */}
      <article className="surface-white border border-border rounded-2xl overflow-hidden">
        {/* Status Header */}
        <div className="p-6 lg:p-7 border-b border-border bg-surface-muted/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0" aria-hidden="true">
                <HeartPulse className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-semibold text-text">{typeLabels[appointment.appointmentType]}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-text-muted">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {formatDate(appointment.date.toISOString())}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                  </span>
                </div>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${config.color}`}>
              <StatusIcon className="h-4 w-4" aria-hidden="true" />
              {config.label}
            </span>
          </div>
        </div>

        <div className="p-6 lg:p-7 space-y-6">
          {/* Therapist Info */}
          {appointment.therapist && (
            <section className="border-t border-border pt-6 space-y-4">
              <h3 className="font-display font-semibold text-h4 text-deep-forest flex items-center gap-2"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                <User className="h-5 w-5 text-primary" aria-hidden="true" />
                Fizyoterapist
              </h3>
              <div className="grid sm:grid-cols-2 gap-4 surface-muted rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-champagne" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-text-muted">Ad Soyad</p>
                    <p className="font-medium text-text">{appointment.therapist.user.name || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-champagne" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-text-muted">E-posta</p>
                    <a href={`mailto:${appointment.therapist.user.email}`} className="text-text hover:underline">{appointment.therapist.user.email || '—'}</a>
                  </div>
                </div>
                {appointment.therapist.user.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-champagne" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-text-muted">Telefon</p>
                      <a href={`tel:${appointment.therapist.user.phone}`} className="text-text hover:underline">{appointment.therapist.user.phone}</a>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Notes */}
          {appointment.notes && (
            <section className="border-t border-border pt-6 space-y-4">
              <h3 className="font-display font-semibold text-h4 text-deep-forest flex items-center gap-2"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
                Notlar
              </h3>
              <div className="surface-muted p-4 rounded-xl">
                <p className="text-text whitespace-pre-wrap">{appointment.notes}</p>
              </div>
            </section>
          )}

          {/* Appointment Meta */}
          <section className="border-t border-border pt-6 space-y-4">
            <h3 className="font-display font-semibold text-h4 text-deep-forest flex items-center gap-2"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
              Randevu Bilgileri
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 surface-muted rounded-xl p-4">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-champagne" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-text-muted">Kaynak</p>
                  <p className="font-medium text-text capitalize">{appointment.source.toLowerCase()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-champagne" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-text-muted">Oluşturulma</p>
                  <p className="font-medium text-text">{formatDate(appointment.createdAt)}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Actions */}
          {(appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') && (
            <div className="border-t border-border pt-6 flex flex-col sm:flex-row gap-3">
              <CancelAppointmentButton appointmentId={appointment.id} />
              <Link href="/panel/randevularim" className="inline-flex items-center justify-center px-6 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
                Listeye Dön
              </Link>
            </div>
          )}

          {(appointment.status === 'COMPLETED' || appointment.status === 'CANCELLED' || appointment.status === 'NO_SHOW') && (
            <div className="border-t border-border pt-6">
              <Link href="/panel/randevularim" className="inline-flex items-center justify-center px-6 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
                Listeye Dön
              </Link>
            </div>
          )}
        </div>
      </article>

      {/* Quick CTA */}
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
            Yeni Randevu Almak İster misiniz?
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