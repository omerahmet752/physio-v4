import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { User, Mail, Phone, Calendar, MapPin, HeartPulse, ArrowLeft, Edit, FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Hasta Detayi - Yonetim Paneli',
};

async function getPatient(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      appointments: {
        orderBy: { date: 'desc' },
        include: { therapist: { include: { user: { select: { name: true } } } } },
      },
      medicalInfo: true,
    },
  });
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
  COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
  NO_SHOW: 'bg-gray-100 text-gray-800 border-gray-200',
};

function formatPhone(phone: string | null): string {
  if (!phone) return '—';
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('90')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return phone;
  return `0 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') { redirect('/panel'); }

  const { id } = await params;
  const patient = await getPatient(id);
  if (!patient) { redirect('/panel/admin/hastalar'); }

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/panel/admin/hastalar" className="inline-flex items-center gap-2 text-text-muted hover:text-forest transition-colors">
        <ArrowLeft className="h-4 w-4" /> Hastalara Don
      </Link>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border bg-surface-muted/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-semibold text-h2 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              {patient.name || 'Isimsiz Hasta'}
            </h1>
            <p className="text-text-muted mt-1">{patient.email} - Kayit: {formatDate(patient.createdAt)}</p>
          </div>
          <Link href={`/panel/admin/hastalar/${id}/duzenle`} className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <Edit className="h-4 w-4" /> Duzenle
          </Link>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3"><Mail className="h-5 w-5 text-champagne flex-shrink-0 mt-0.5" /><div><p className="text-xs font-medium text-text-muted">E-posta</p><p className="font-medium text-text">{patient.email}</p></div></div>
            <div className="flex items-start gap-3"><Phone className="h-5 w-5 text-champagne flex-shrink-0 mt-0.5" /><div><p className="text-xs font-medium text-text-muted">Telefon</p><p className="font-medium text-text">{formatPhone(patient.phone)}</p></div></div>
            <div className="flex items-start gap-3"><Calendar className="h-5 w-5 text-champagne flex-shrink-0 mt-0.5" /><div><p className="text-xs font-medium text-text-muted">Dogum Tarihi</p><p className="font-medium text-text">{patient.dateOfBirth ? formatDate(patient.dateOfBirth) : '—'}</p></div></div>
            <div className="flex items-start gap-3"><MapPin className="h-5 w-5 text-champagne flex-shrink-0 mt-0.5" /><div><p className="text-xs font-medium text-text-muted">Adres</p><p className="font-medium text-text">{patient.address || '—'}</p></div></div>
          </div>

          {patient.medicalInfo && (
            <div className="border-t border-border pt-6 space-y-4">
              <h2 className="font-display font-semibold text-h4 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Tibbi Bilgiler</h2>
              <div className="grid sm:grid-cols-2 gap-4 surface-muted rounded-xl p-4">
                <div><p className="text-xs font-medium text-text-muted">Mevcut Hastaliklar</p><p className="text-text mt-1">{patient.medicalInfo.conditions.length > 0 ? patient.medicalInfo.conditions.join(', ') : 'Yok'}</p></div>
                <div><p className="text-xs font-medium text-text-muted">Kullanilan Ilaclar</p><p className="text-text mt-1">{patient.medicalInfo.medications.length > 0 ? patient.medicalInfo.medications.join(', ') : 'Yok'}</p></div>
                <div><p className="text-xs font-medium text-text-muted">Alerjiler</p><p className="text-text mt-1">{patient.medicalInfo.allergies.length > 0 ? patient.medicalInfo.allergies.join(', ') : 'Yok'}</p></div>
                <div><p className="text-xs font-medium text-text-muted">Ameliyatlar</p><p className="text-text mt-1">{patient.medicalInfo.surgeries.length > 0 ? patient.medicalInfo.surgeries.join(', ') : 'Yok'}</p></div>
              </div>
              {patient.medicalInfo.emergencyContact && (
                <div className="flex items-center gap-3 surface-muted rounded-xl p-4">
                  <User className="h-5 w-5 text-champagne" />
                  <div><p className="text-xs font-medium text-text-muted">Acil Durum Kisi</p><p className="font-medium text-text">{patient.medicalInfo.emergencyContact} - {patient.medicalInfo.emergencyPhone || 'Telefon yok'}</p></div>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-border pt-6">
            <h2 className="font-display font-semibold text-h4 text-deep-forest mb-4" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Randevu Gecmisi ({patient.appointments.length})
            </h2>
            <div className="space-y-2">
              {patient.appointments.length === 0 ? (
                <p className="text-text-muted text-center py-8">Henuz randevu yok</p>
              ) : (
                patient.appointments.map((apt) => (
                  <Link key={apt.id} href={`/panel/admin/randevular/${apt.id}`} className="block p-4 surface-muted rounded-xl hover:bg-border transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><HeartPulse className="h-5 w-5" /></div>
                        <div><p className="font-medium text-text">{formatDate(apt.date)} - {formatTime(apt.startTime)}-{formatTime(apt.endTime)}</p><p className="text-sm text-text-muted">{apt.appointmentType} - {apt.therapist?.user?.name || 'Atanmamis'}</p></div>
                      </div>
                      <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', STATUS_STYLES[apt.status] || 'bg-gray-100 text-gray-800 border-gray-200')}>{apt.status}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
