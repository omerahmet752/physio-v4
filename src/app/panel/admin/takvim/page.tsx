import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Calendar, ChevronLeft, ChevronRight, Plus, HeartPulse, Users, Settings } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatTime, cn } from '@/lib/utils';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, addMonths, subMonths, eachDayOfInterval, isSameDay, isSameMonth, format } from 'date-fns';
import { tr } from 'date-fns/locale';

export const metadata: Metadata = {
  title: 'Takvim - Yönetim Paneli',
  description: 'Randevu takvimi',
};

async function getAppointmentsForMonth(date: Date) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  // Extend to cover full weeks
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const appointments = await prisma.appointment.findMany({
    where: {
      date: { gte: calStart, lte: calEnd },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    include: {
      user: { select: { name: true } },
      therapist: { include: { user: { select: { name: true } } } },
    },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  });

  return appointments;
}

async function getTherapists() {
  return prisma.therapist.findMany({
    where: { isActive: true },
    include: { user: { select: { name: true } } },
    orderBy: { user: { name: 'asc' } },
  });
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500',
  CONFIRMED: 'bg-emerald-500',
  CANCELLED: 'bg-red-500',
  COMPLETED: 'bg-blue-500',
  NO_SHOW: 'bg-gray-500',
};

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || !['ADMIN', 'THERAPIST'].includes(session.user.role)) {
    redirect('/panel');
  }

  const params = await searchParams;
  const currentMonth = params.month ? new Date(params.month as string) : new Date();
  const [appointments, therapists] = await Promise.all([getAppointmentsForMonth(currentMonth), getTherapists()]);

  // Group appointments by date
  const apptsByDate = new Map<string, typeof appointments>();
  appointments.forEach((apt) => {
    const key = format(apt.date, 'yyyy-MM-dd');
    if (!apptsByDate.has(key)) apptsByDate.set(key, []);
    apptsByDate.get(key)!.push(apt);
  });

  const monthStart = startOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const prevMonth = subMonths(currentMonth, 1);
  const nextMonth = addMonths(currentMonth, 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest"
              style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
            Takvim
          </h1>
          <p className="text-text-muted mt-1">Randevu takvimi ve planlama</p>
        </div>
        <Link href="/panel/admin/randevular" className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
          <Plus className="h-4 w-4" /> Yeni Randevu
        </Link>
      </div>

      {/* Month Navigation */}
      <div className="surface-white border border-border rounded-2xl p-4 flex items-center justify-between">
        <Link href={`/panel/admin/takvim?month=${format(prevMonth, 'yyyy-MM')}`} className="p-2 rounded-lg hover:bg-surface-muted transition-colors" title="Önceki Ay">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <h2 className="font-display font-semibold text-h3 text-deep-forest flex-1 text-center"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          {format(currentMonth, 'MMMM yyyy', { locale: tr })}
        </h2>
        <Link href={`/panel/admin/takvim?month=${format(nextMonth, 'yyyy-MM')}`} className="p-2 rounded-lg hover:bg-surface-muted transition-colors" title="Sonraki Ay">
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>

      {/* Calendar Grid */}
      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-border bg-surface-muted">
          {['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'].map((day) => (
            <div key={day} className="px-2 py-3 text-center text-xs font-semibold text-text-muted uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 min-h-[600px]">
          {days.map((day) => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const dayAppointments = apptsByDate.get(dayKey) || [];
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={dayKey}
                className={cn(
                  'relative p-2 min-h-[100px] border-r border-b border-border',
                  !isCurrentMonth && 'bg-surface-muted/50',
                  isToday && 'bg-primary/5 ring-2 ring-primary ring-inset'
                )}
              >
                <div className={cn('text-sm font-medium', isToday ? 'text-primary' : 'text-text')}>
                  {format(day, 'd')}
                </div>

                {dayAppointments.length > 0 && (
                  <div className="mt-1 space-y-1 max-h-[80px] overflow-y-auto">
                    {dayAppointments.slice(0, 3).map((apt) => (
                      <Link
                        key={apt.id}
                        href={`/panel/admin/randevular/${apt.id}`}
                        className="block px-1.5 py-1 rounded text-[10px] font-medium text-white truncate transition-opacity hover:opacity-90"
                        style={{ backgroundColor: STATUS_COLORS[apt.status] || '#6b7280' }}
                        title={`${formatTime(apt.startTime)} - ${apt.user.name} (${apt.appointmentType})`}
                      >
                        {formatTime(apt.startTime)} {apt.user.name}
                      </Link>
                    ))}
                    {dayAppointments.length > 3 && (
                      <div className="px-1.5 py-0.5 text-center text-[10px] text-text-muted bg-surface-muted rounded">
                        +{dayAppointments.length - 3} daha
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="surface-white border border-border rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="font-medium text-text-muted">Durumlar:</span>
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <span key={status} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded ${color}`} />
              <span className="text-text-muted capitalize">{status.toLowerCase().replace('_', ' ')}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
