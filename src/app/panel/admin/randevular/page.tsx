import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Calendar, Users, Search, Filter, ChevronDown, MoreVertical, Edit, Trash2, CheckCircle, XCircle, ArrowRight, Clock, Eye } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Randevular - Yönetim Paneli',
  description: 'Randevu yönetimi ve takibi',
};

async function getAppointments(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const status = params.status as string;
  const search = params.search as string;
  const dateFrom = params.dateFrom as string;
  const dateTo = params.dateTo as string;

  const where: any = {};
  if (status && status !== 'ALL') where.status = status;
  if (search) {
    where.OR = [
      { user: { name: { contains: search, mode: 'insensitive' } } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
      { user: { phone: { contains: search, mode: 'insensitive' } } },
      { notes: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (dateFrom || dateTo) {
    where.date = {};
    if (dateFrom) where.date.gte = new Date(dateFrom);
    if (dateTo) where.date.lte = new Date(dateTo);
  }

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        therapist: { include: { user: { select: { name: true } } } },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.appointment.count({ where }),
  ]);

  return { appointments, total, page, totalPages: Math.ceil(total / limit) };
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
  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', styles[status] || 'bg-gray-100 text-gray-800 border-gray-200')}>
      {labels[status] || status}
    </span>
  );
}

function StatusSelect({ appointmentId, currentStatus }: { appointmentId: string; currentStatus: string }) {
  const statuses = [
    { value: 'PENDING', label: 'Beklemede' },
    { value: 'CONFIRMED', label: 'Onaylandı' },
    { value: 'CANCELLED', label: 'İptal' },
    { value: 'COMPLETED', label: 'Tamamlandı' },
    { value: 'NO_SHOW', label: 'Gelmemiş' },
  ];

  return (
    <form action={`/panel/admin/randevular/${appointmentId}/status`} method="POST" className="inline">
      <select
        name="status"
        defaultValue={currentStatus}
        onChange={(e) => e.currentTarget.form?.submit()}
        className="text-sm border border-border rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
      >
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
    </form>
  );
}

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const { appointments, total, page, totalPages } = await getAppointments(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Randevular
          </h1>
          <p className="text-text-muted mt-1">{total} toplam randevu</p>
        </div>
      </div>

      {/* Filters */}
      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" aria-hidden="true" />
            <input
              type="search"
              name="search"
              value={params.search as string || ''}
              placeholder="Hasta adı, e-posta, telefon, notlarda ara..."
              className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" aria-hidden="true" />
            <select
              name="status"
              defaultValue={params.status as string || 'ALL'}
              className="pl-10 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none"
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="PENDING">Beklemede</option>
              <option value="CONFIRMED">Onaylandı</option>
              <option value="CANCELLED">İptal</option>
              <option value="COMPLETED">Tamamlandı</option>
              <option value="NO_SHOW">Gelmemiş</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              name="dateFrom"
              value={params.dateFrom as string || ''}
              className="px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Başlangıç"
            />
            <input
              type="date"
              name="dateTo"
              value={params.dateTo as string || ''}
              className="px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Bitiş"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            Filtrele
          </button>
          {(params.search || params.status || params.dateFrom || params.dateTo) && (
            <a
              href="/panel/admin/randevular"
              className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors"
            >
              Temizle
            </a>
          )}
        </div>
      </form>

      {/* Appointments Table */}
      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Hasta</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Tarih / Saat</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Tür</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Fizyoterapist</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Kaynak</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Durum</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-text-muted">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-text-muted/50" aria-hidden="true" />
                    <p>Kriterlere uygun randevu bulunamadı</p>
                  </td>
                </tr>
              ) : (
                appointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-surface-muted/50 transition-colors">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-text">{apt.user.name || 'İsimsiz'}</p>
                        <p className="text-sm text-text-muted">{apt.user.email}</p>
                        {apt.user.phone && <p className="text-sm text-text-muted">{formatPhone(apt.user.phone)}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-text">{formatDate(apt.date)}</p>
                        <p className="text-sm text-text-muted">{formatTime(apt.startTime)} - {formatTime(apt.endTime)}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {apt.appointmentType}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-text">{apt.therapist?.user?.name || 'Atanmamış'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-surface-muted text-text-muted">
                        {apt.source}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={apt.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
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
                        <StatusSelect appointmentId={apt.id} currentStatus={apt.status} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-4 border-t border-border flex items-center justify-between">
            <p className="text-sm text-text-muted">
              Sayfa {page} / {totalPages} — Toplam {total} kayıt
            </p>
            <div className="flex items-center gap-2">
              {page > 1 && (
                <a
                  href={`/panel/admin/randevular?page=${page - 1}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}${params.dateFrom ? `&dateFrom=${params.dateFrom}` : ''}${params.dateTo ? `&dateTo=${params.dateTo}` : ''}`}
                  className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors"
                >
                  Önceki
                </a>
              )}
              {page < totalPages && (
                <a
                  href={`/panel/admin/randevular?page=${page + 1}${params.status ? `&status=${params.status}` : ''}${params.search ? `&search=${params.search}` : ''}${params.dateFrom ? `&dateFrom=${params.dateFrom}` : ''}${params.dateTo ? `&dateTo=${params.dateTo}` : ''}`}
                  className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors"
                >
                  Sonraki
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper function from utils
function formatPhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('90')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return phone;
  return `0 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}
