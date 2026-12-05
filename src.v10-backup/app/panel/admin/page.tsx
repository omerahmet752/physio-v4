import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Calendar, Users, MessageSquare, Clock, TrendingUp, AlertCircle, CheckCircle, XCircle, ArrowUpRight, ArrowDownRight, Minus, HeartPulse } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Dashboard - Yönetim Paneli',
  description: 'Fizyoterapi klinik yönetim paneli dashboard',
};

async function getStats() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalAppointments,
    todayAppointments,
    weekAppointments,
    monthAppointments,
    pendingAppointments,
    confirmedAppointments,
    cancelledAppointments,
    completedAppointments,
    totalPatients,
    newPatientsThisMonth,
    unreadMessages,
    totalMessages,
    prevMonthAppointments,
  ] = await Promise.all([
    prisma.appointment.count(),
    prisma.appointment.count({ where: { date: { gte: startOfToday } } }),
    prisma.appointment.count({ where: { date: { gte: startOfWeek } } }),
    prisma.appointment.count({ where: { date: { gte: startOfMonth } } }),
    prisma.appointment.count({ where: { status: 'PENDING' } }),
    prisma.appointment.count({ where: { status: 'CONFIRMED' } }),
    prisma.appointment.count({ where: { status: 'CANCELLED' } }),
    prisma.appointment.count({ where: { status: 'COMPLETED' } }),
    prisma.user.count({ where: { role: 'PATIENT' } }),
    prisma.user.count({ where: { role: 'PATIENT', createdAt: { gte: startOfMonth } } }),
    prisma.contactMessage.count({ where: { read: false } }),
    prisma.contactMessage.count(),
    prisma.appointment.count({
      where: {
        date: {
          gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
          lt: startOfMonth,
        },
      },
    }),
  ]);

  return {
    totalAppointments,
    todayAppointments,
    weekAppointments,
    monthAppointments,
    pendingAppointments,
    confirmedAppointments,
    cancelledAppointments,
    completedAppointments,
    totalPatients,
    newPatientsThisMonth,
    unreadMessages,
    totalMessages,
    prevMonthAppointments,
  };
}

async function getTodayAppointments() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  return prisma.appointment.findMany({
    where: {
      date: { gte: startOfToday, lt: endOfToday },
    },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      therapist: { include: { user: { select: { name: true } } } },
    },
    orderBy: { startTime: 'asc' },
    take: 10,
  });
}

async function getRecentMessages() {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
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
  return (
    <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', styles[status] || 'bg-gray-100 text-gray-800 border-gray-200')}>
      {labels[status] || status}
    </span>
  );
}

function StatCard({ title, value, change, icon: Icon, trend, href }: {
  title: string;
  value: number | string;
  change?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
  href?: string;
}) {
  return (
    <Link
      href={href || '#'}
      className="block surface-white border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-muted mb-1">{title}</p>
          <p className="font-display font-semibold text-3xl lg:text-4xl text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            {value}
          </p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' ? <ArrowUpRight className="h-4 w-4 text-emerald-600" /> :
               trend === 'down' ? <ArrowDownRight className="h-4 w-4 text-red-600" /> :
               <Minus className="h-4 w-4 text-gray-400" />}
              <span className={cn('text-xs font-medium', trend === 'up' ? 'text-emerald-600' : trend === 'down' ? 'text-red-600' : 'text-gray-500')}>
                {change}
              </span>
            </div>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}

export default async function AdminDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  const [stats, todayAppointments, recentMessages] = await Promise.all([
    getStats(),
    getTodayAppointments(),
    getRecentMessages(),
  ]);

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-display font-semibold text-h1 text-deep-forest"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Dashboard
            </h1>
            <p className="text-text-muted mt-1">Klinik yönetimine hoş geldiniz, {session.user.name || 'Yönetici'}</p>
          </div>
          <Link
            href="/panel/admin/randevular"
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Tüm Randevular
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Bugünkü Randevular"
            value={stats.todayAppointments}
            icon={Calendar}
            href="/panel/admin/randevular"
          />
          <StatCard
            title="Bu Hafta"
            value={stats.weekAppointments}
            icon={Calendar}
            href="/panel/admin/randevular"
          />
          <StatCard
            title="Bu Ay"
            value={stats.monthAppointments}
            change={`${stats.monthAppointments - stats.prevMonthAppointments >= 0 ? '+' : ''}${stats.monthAppointments - stats.prevMonthAppointments} geçen aya göre`}
            trend={stats.monthAppointments >= stats.prevMonthAppointments ? 'up' : 'down'}
            icon={TrendingUp}
            href="/panel/admin/randevular"
          />
          <StatCard
            title="Bekleyen Onay"
            value={stats.pendingAppointments}
            icon={Clock}
            trend={stats.pendingAppointments > 0 ? 'up' : 'neutral'}
            href="/panel/admin/randevular?status=PENDING"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Toplam Hasta"
            value={stats.totalPatients}
            change={`+${stats.newPatientsThisMonth} bu ay`}
            trend="up"
            icon={Users}
            href="/panel/admin/hastalar"
          />
          <StatCard
            title="Onaylı Randevular"
            value={stats.confirmedAppointments}
            icon={CheckCircle}
            href="/panel/admin/randevular?status=CONFIRMED"
          />
          <StatCard
            title="Okunmamış Mesaj"
            value={stats.unreadMessages}
            trend={stats.unreadMessages > 0 ? 'up' : 'neutral'}
            icon={MessageSquare}
            href="/panel/admin/mesajlar"
          />
          <StatCard
            title="Tamamlanan"
            value={stats.completedAppointments}
            icon={CheckCircle}
            href="/panel/admin/randevular?status=COMPLETED"
          />
        </div>

        {/* Today's Appointments & Recent Messages */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Today's Appointments */}
          <div className="surface-white border border-border rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-display font-semibold text-h3 text-deep-forest"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Bugünkü Randevular
              </h2>
              <Link
                href="/panel/admin/randevular"
                className="text-sm font-medium text-forest hover:text-champagne transition-colors"
              >
                Tümünü gör →
              </Link>
            </div>
            <div className="divide-y divide-border">
              {todayAppointments.length === 0 ? (
                <div className="p-8 text-center text-text-muted">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-text-muted/50" aria-hidden="true" />
                  <p>Bugün randevu yok</p>
                </div>
              ) : (
                todayAppointments.map((apt) => (
                  <div key={apt.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                        <HeartPulse className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-text truncate">{apt.user.name || 'Hasta'}</p>
                        <p className="text-sm text-text-muted truncate">{apt.user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-medium text-text">{formatTime(apt.startTime)} - {formatTime(apt.endTime)}</span>
                      <StatusBadge status={apt.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Messages */}
          <div className="surface-white border border-border rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-display font-semibold text-h3 text-deep-forest"
                  style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
                Son Mesajlar
              </h2>
              <Link
                href="/panel/admin/mesajlar"
                className="text-sm font-medium text-forest hover:text-champagne transition-colors"
              >
                Tümünü gör →
              </Link>
            </div>
            <div className="divide-y divide-border">
              {recentMessages.length === 0 ? (
                <div className="p-8 text-center text-text-muted">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-text-muted/50" aria-hidden="true" />
                  <p>Henüz mesaj yok</p>
                </div>
              ) : (
                recentMessages.map((msg) => (
                  <Link
                    key={msg.id}
                    href={`/panel/admin/mesajlar/${msg.id}`}
                    className="block p-4 hover:bg-surface-muted transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-text truncate">{msg.name}</p>
                          {!msg.read && (
                            <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" aria-label="Okunmadı" />
                          )}
                        </div>
                        <p className="text-sm text-text-muted truncate">{msg.email}</p>
                        <p className="text-sm text-text line-clamp-1 mt-1">{msg.subject}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs text-text-subtle">{formatDate(msg.createdAt)}</p>
                        <p className="text-xs text-text-subtle">{msg.createdAt.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
