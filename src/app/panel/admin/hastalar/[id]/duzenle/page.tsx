import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Hasta Düzenle - Yönetim Paneli',
  description: 'Hasta bilgilerini düzenle',
};

interface Props {
  params: Promise<{ id: string }>;
}

async function getPatient(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      medicalInfo: true,
      appointments: {
        orderBy: { date: 'desc' },
        take: 5,
        select: { id: true, date: true, startTime: true, endTime: true, status: true, appointmentType: true },
      },
    },
  });
}

export default async function EditPatientPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  const { id } = await params;
  const patient = await getPatient(id);

  if (!patient) {
    redirect('/panel/admin/hastalar');
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/panel/admin/hastalar/${patient.id}`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Hasta Düzenle</h1>
          <p className="text-text-muted mt-1">{patient.name || 'İsimsiz'}</p>
        </div>
        <Link href={`/panel/admin/hastalar/${patient.id}`} className="ml-auto inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
          <Eye className="h-4 w-4" /> Detay
        </Link>
      </div>

      <form action="/api/panel/admin/hastalar/[id]" method="POST" className="surface-white border border-border rounded-2xl p-6 space-y-6">
        <input type="hidden" name="id" value={patient.id} />

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="name" className="text-sm font-medium text-text-muted">Ad Soyad *</label>
          <input type="text" id="name" name="name" required defaultValue={patient.name || ''} className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="email" className="text-sm font-medium text-text-muted">E-posta *</label>
          <input type="email" id="email" name="email" required defaultValue={patient.email} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="phone" className="text-sm font-medium text-text-muted">Telefon</label>
          <input type="tel" id="phone" name="phone" defaultValue={patient.phone || ''} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="0 (5XX) XXX XX XX" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="dateOfBirth" className="text-sm font-medium text-text-muted">Doğum Tarihi</label>
          <input type="date" id="dateOfBirth" name="dateOfBirth" defaultValue={patient.dateOfBirth ? patient.dateOfBirth.toISOString().split('T')[0] : ''} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="address" className="text-sm font-medium text-text-muted">Adres</label>
          <textarea id="address" name="address" rows={3} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" defaultValue={patient.address || ''} />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
          <label htmlFor="conditions" className="text-sm font-medium text-text-muted">Mevcut Hastalıklar / Şikayetler</label>
          <textarea id="conditions" name="conditions" rows={4} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" defaultValue={patient.medicalInfo?.conditions.join(', ') || ''} placeholder="Hasta şikayetleri, hastalıklar (virgülle ayırın)" />
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <Link href={`/panel/admin/hastalar/${patient.id}`} className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
            İptal
          </Link>
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Değişiklikleri Kaydet
          </button>
        </div>
      </form>
    </div>
  );
}