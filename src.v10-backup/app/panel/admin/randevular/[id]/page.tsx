import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Calendar, User, Mail, Phone, Clock, MapPin, CheckCircle, XCircle, AlertCircle, Eye, Edit, ArrowLeft, HeartPulse, FileText, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Randevu Detayı - Yönetim Paneli',
};

async function getAppointment(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          dateOfBirth: true,
          address: true,
          role: true,
          createdAt: true,
        },
      },
      therapist: {
        include: {
          user: { select: { name: true, email: true, phone: true } },
        },
      },
      reminders: {
        orderBy: { scheduledFor: 'asc' },
      },
    },
  });
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
    CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
    NO_SHOW: 'bg-gray-100 text-gray-800 border-gray-200',
  };
  const labels: Record<string, string> = {
    PENDING: 'Beklemede',
    CONFIRMED: 'Onaylandı',
    CANCELLED: 'İptal',
    COMPLETED: 'Tamamlandı',
    NO_SHOW: 'Gelmemiş',
  };
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    PENDING: Clock,
    CONFIRMED: CheckCircle,
    CANCELLED: XCircle,
    COMPLETED: CheckCircle,
    NO_SHOW: AlertCircle,
  };
  const Icon = icons[status] || Clock;
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border', styles[status] || 'bg-gray-100 text-gray-800 border-gray-200')}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {labels[status] || status}
    </span>
  );
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-5 w-5 text-champagne flex-shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="text-xs font-medium text-text-muted">{label}</p>
        <p className="text-text">{value || '—'}</p>
      </div>
    </div>
  );
}

export default async function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  const { id } = await params;
  const appointment = await getAppointment(id);

  if (!appointment) {
    redirect('/panel/admin/randevular');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/panel/admin/randevular"
          className="inline-flex items-center gap-2 text-text-muted hover:text-forest transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Randevulara Dön
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href={`/panel/admin/randevular/${id}/duzenle`}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors"
          >
            <Edit className="h-4 w-4" />
            Düzenle
          </Link>
        </div>
      </div>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border bg-surface-muted/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-semibold text-h2 text-deep-forest"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Randevu #{id.slice(0, 8)}
            </h1>
            <p className="text-text-muted mt-1">{appointment.user.name || 'İsimsiz Hasta'} — {formatDate(appointment.date)}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <StatusBadge status={appointment.status} />
            <span className="text-sm text-text-muted">{appointment.source} kaynağı</span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <InfoRow label="Tarih" value={formatDate(appointment.date)} icon={Calendar} />
            <InfoRow label="Saat" value={`${formatTime(appointment.startTime)} - ${formatTime(appointment.endTime)}`} icon={Clock} />
            <InfoRow label="Randevu Türü" value={appointment.appointmentType} icon={HeartPulse} />
            <InfoRow label="Kaynak" value={appointment.source} icon={FileText} />
          </div>

          <div className="border-t border-border pt-6 space-y-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Hasta Bilgileri
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <InfoRow label="Ad Soyad" value={appointment.user.name || '—'} icon={User} />
              <InfoRow label="E-posta" value={appointment.user.email || '—'} icon={Mail} />
              <InfoRow label="Telefon" value={appointment.user.phone || '—'} icon={Phone} />
              <InfoRow label="Doğum Tarihi" value={appointment.user.dateOfBirth ? formatDate(appointment.user.dateOfBirth) : '—'} icon={Calendar} />
              <InfoRow label="Adres" value={appointment.user.address || '—'} icon={MapPin} />
              <InfoRow label="Kayıt Tarihi" value={formatDate(appointment.user.createdAt)} icon={Calendar} />
              <InfoRow label="Rol" value={appointment.user.role} icon={User} />
            </div>
          </div>

          {appointment.therapist && (
            <div className="border-t border-border pt-6 space-y-6">
              <h2 className="font-display font-semibold text-h4 text-deep-forest"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Fizyoterapist
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <InfoRow label="Ad Soyad" value={appointment.therapist.user.name || '—'} icon={User} />
                <InfoRow label="E-posta" value={appointment.therapist.user.email || '—'} icon={Mail} />
                <InfoRow label="Telefon" value={appointment.therapist.user.phone || '—'} icon={Phone} />
              </div>
            </div>
          )}

          {appointment.notes && (
            <div className="border-t border-border pt-6 space-y-6">
              <h2 className="font-display font-semibold text-h4 text-deep-forest"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Notlar
              </h2>
              <div className="surface-muted p-4 rounded-xl">
                <p className="text-text whitespace-pre-wrap">{appointment.notes}</p>
              </div>
            </div>
          )}

          {appointment.reminders && appointment.reminders.length > 0 && (
            <div className="border-t border-border pt-6 space-y-6">
              <h2 className="font-display font-semibold text-h4 text-deep-forest"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Hatırlatmalar
              </h2>
              <div className="space-y-3">
                {appointment.reminders.map((reminder) => (
                  <div key={reminder.id} className="flex items-center justify-between p-4 surface-muted rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {reminder.type}
                      </span>
                      <span className="text-text">{reminder.channel}</span>
                      <span className="text-text-muted">{formatDate(reminder.scheduledFor)} - {formatTime(reminder.scheduledFor.toString())}</span>
                    </div>
                    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium',
                      reminder.status === 'SENT' ? 'bg-emerald-100 text-emerald-800' :
                      reminder.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                      'bg-amber-100 text-amber-800'
                    )}>
                      {reminder.status === 'SENT' && <CheckCircle className="h-3 w-3 mr-1" />}
                      {reminder.status === 'FAILED' && <XCircle className="h-3 w-3 mr-1" />}
                      {reminder.status === 'PENDING' && <Clock className="h-3 w-3 mr-1" />}
                      {reminder.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
