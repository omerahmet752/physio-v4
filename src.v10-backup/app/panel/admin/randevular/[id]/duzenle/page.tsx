import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Calendar, User, Clock, ChevronLeft, Save, HeartPulse, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Randevu Düzenle - Yönetim Paneli',
};

async function getAppointment(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      therapist: { include: { user: { select: { id: true, name: true } } } },
    },
  });
}

async function getTherapists() {
  return prisma.therapist.findMany({
    where: { isActive: true },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { user: { name: 'asc' } },
  });
}

const APPOINTMENT_TYPES = [
  'DEGERLENDIRME', 'ORTOPEDIK', 'NOROLOJIK', 'SPOR', 'MANUEL', 'GERIATRIK', 'EVDE'
];

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Beklemede' },
  { value: 'CONFIRMED', label: 'Onaylandı' },
  { value: 'CANCELLED', label: 'İptal' },
  { value: 'COMPLETED', label: 'Tamamlandı' },
  { value: 'NO_SHOW', label: 'Gelmemiş' },
];

export default async function AppointmentEditPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  const { id } = await params;
  const [appointment, therapists] = await Promise.all([getAppointment(id), getTherapists()]);

  if (!appointment) {
    redirect('/panel/admin/randevular');
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href={`/panel/admin/randevular/${id}`}
        className="inline-flex items-center gap-2 text-text-muted hover:text-forest transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Geri Dön
      </Link>

      <div className="surface-white border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display font-semibold text-h2 text-deep-forest"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Randevu Düzenle
            </h1>
            <p className="text-text-muted mt-1">#{id.slice(0, 8)} — {appointment.user.name || 'İsimsiz Hasta'}</p>
          </div>
        </div>

        <form action={`/panel/admin/randevular/${id}/duzenle`} method="POST" className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-text-muted mb-1.5">
                Tarih
              </label>
              <input
                type="date"
                id="date"
                name="date"
                defaultValue={formatDate(appointment.date).split(' ').reverse().join('-')}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>

            <div>
              <label htmlFor="appointmentType" className="block text-sm font-medium text-text-muted mb-1.5">
                Randevu Türü
              </label>
              <select
                id="appointmentType"
                name="appointmentType"
                defaultValue={appointment.appointmentType}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              >
                {APPOINTMENT_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="startTime" className="block text-sm font-medium text-text-muted mb-1.5">
                Başlangıç Saati
              </label>
              <input
                type="time"
                id="startTime"
                name="startTime"
                defaultValue={appointment.startTime}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>

            <div>
              <label htmlFor="endTime" className="block text-sm font-medium text-text-muted mb-1.5">
                Bitiş Saati
              </label>
              <input
                type="time"
                id="endTime"
                name="endTime"
                defaultValue={appointment.endTime}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="therapistId" className="block text-sm font-medium text-text-muted mb-1.5">
              Fizyoterapist
            </label>
            <select
              id="therapistId"
              name="therapistId"
              defaultValue={appointment.therapistId || ''}
              className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">Atanmamış</option>
              {therapists.map((t) => (
                <option key={t.id} value={t.id}>{t.user.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-text-muted mb-1.5">
              Durum
            </label>
            <select
              id="status"
              name="status"
              defaultValue={appointment.status}
              className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-text-muted mb-1.5">
              Notlar
            </label>
            <textarea
              id="notes"
              name="notes"
              defaultValue={appointment.notes || ''}
              rows={4}
              className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Randevu notları..."
            />
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-border">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"
            >
              <Save className="h-4 w-4" />
              Kaydet
            </button>
            <Link
              href={`/panel/admin/randevular/${id}`}
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors"
            >
              İptal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
