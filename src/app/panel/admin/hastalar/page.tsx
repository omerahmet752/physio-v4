import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Users, Search, Filter, ChevronDown, MoreVertical, Edit, Eye, Calendar, Mail, Phone, HeartPulse, Plus } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Hastalar - Yönetim Paneli',
  description: 'Hasta listesi ve yönetimi',
};

async function getPatients(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const search = params.search as string;

  const where: any = { role: 'PATIENT' };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [patients, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        appointments: {
          orderBy: { date: 'desc' },
          take: 1,
          select: { date: true, status: true },
        },
        medicalInfo: { select: { conditions: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { patients, total, page, totalPages: Math.ceil(total / limit) };
}

function formatPhone(phone: string | null): string {
  if (!phone) return '—';
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('90')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return phone;
  return `0 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

export default async function PatientsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const { patients, total, page, totalPages } = await getPatients(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Hastalar
          </h1>
          <p className="text-text-muted mt-1">{total} toplam hasta</p>
        </div>
        <Link
          href="/panel/admin/hastalar/yeni"
          className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          Hasta Ekle
        </Link>
      </div>

      {/* Search */}
      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" aria-hidden="true" />
            <input
              type="search"
              name="search"
              value={params.search as string || ''}
              placeholder="Hasta adı, e-posta, telefon ile ara..."
              className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            Ara
          </button>
          {(params.search) && (
            <a href="/panel/admin/hastalar" className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors">
              Temizle
            </a>
          )}
        </div>
      </form>

      {/* Patients Table */}
      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Hasta</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İletişim</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Doğum / Yaş</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Son Randevu</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Kayıt Tarihi</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text-muted">
                    <Users className="h-12 w-12 mx-auto mb-4 text-text-muted/50" aria-hidden="true" />
                    <p>Hasta bulunamadı</p>
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-surface-muted/50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <Users className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-text">{patient.name || 'İsimsiz'}</p>
                          <p className="text-xs text-text-muted">{patient.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <p className="text-text text-sm">{formatPhone(patient.phone)}</p>
                        {patient.address && <p className="text-text-muted text-xs truncate max-w-xs">{patient.address}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {patient.dateOfBirth ? (
                        <>
                          <p className="text-text">{formatDate(patient.dateOfBirth)}</p>
                          <p className="text-text-muted text-xs">
                            {Math.floor((Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} yaşında
                          </p>
                        </>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {patient.appointments[0] ? (
                        <>
                          <p className="text-text">{formatDate(patient.appointments[0].date)}</p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-muted text-text-muted">
                            {patient.appointments[0].status}
                          </span>
                        </>
                      ) : (
                        <span className="text-text-muted">Randevu yok</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-text-muted">
                      {formatDate(patient.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/panel/admin/hastalar/${patient.id}`}
                          className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors"
                          title="Detay"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/panel/admin/hastalar/${patient.id}/duzenle`}
                          className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors"
                          title="Düzenle"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="text-sm text-text-muted">Sayfa {page} / {totalPages} — Toplam {total} kayıt</p>
            <div className="flex items-center gap-2">
              {page > 1 && (
                <a href={`/panel/admin/hastalar?page=${page - 1}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Önceki</a>
              )}
              {page < totalPages && (
                <a href={`/panel/admin/hastalar?page=${page + 1}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Sonraki</a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
