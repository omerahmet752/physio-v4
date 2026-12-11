/**
 * Ortak randevu zamanlama mantığı.
 * Clinic saatleri, müsait slot hesaplaması ve validasyon tek bir yerden yönetilir.
 */

import { clinic } from './clinic';

/** Tüm olası 30 dakikalık slotlar (09:00-19:30) */
export const ALL_TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30',
];

/** Gün bazlı çalışma saatleri (saat aralığı: [başlangıç, bitiş]) */
interface DaySchedule {
  start: string; // HH:MM
  end: string;   // HH:MM (dahil değil - son slot bu saatten önce başlar)
  closed: boolean;
}

/** Clinic hours'dan gün programını çıkar */
function getDaySchedule(dayOfWeek: number): DaySchedule {
  // 0 = Pazar, 1 = Pazartesi, ..., 6 = Cumartesi
  if (dayOfWeek === 0) return { start: '00:00', end: '00:00', closed: true }; // Pazar kapalı

  const hoursList = clinic.hours.list;
  let dayLabel = '';

  switch (dayOfWeek) {
    case 1: case 2: case 3: case 4: case 5: // Pazartesi-Cuma
      dayLabel = 'Pazartesi – Cuma';
      break;
    case 6: // Cumartesi
      dayLabel = 'Cumartesi';
      break;
  }

  const entry = hoursList.find(h => h.days === dayLabel);
  if (!entry || entry.time === 'Kapalı') {
    return { start: '00:00', end: '00:00', closed: true };
  }

  // "09:00 – 18:00" formatını parse et
  const [start, end] = entry.time.split('–').map(s => s.trim());
  return { start, end, closed: false };
}

/** Bir slot günün çalışma saatleri içinde mi? */
function isSlotWithinHours(slot: string, schedule: DaySchedule): boolean {
  if (schedule.closed) return false;
  return slot >= schedule.start && slot < schedule.end;
}

/** Tarih string'i (YYYY-MM-DD) gün indeksini döndür (0=Pazar, UTC bazlı) */
export function getDayOfWeek(dateStr: string): number {
  // UTC gece yarısı olarak parse et (timezone sorununu önle)
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCDay();
}

/** Tarih bugünden önce mi? (UTC bazlı) */
export function isPastDate(dateStr: string): boolean {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date < today;
}

/** Tarih bugün mü? */
export function isToday(dateStr: string): boolean {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  return dateStr === todayStr;
}

/** Belirli bir tarih için müsait slotları hesapla (çalışma saati + doluluk kontrolü) */
export async function getAvailableSlotsForDate(
  dateStr: string,
  bookedTimes: Set<string>
): Promise<string[]> {
  // Geçmiş tarih veya Pazar kontrolü
  if (isPastDate(dateStr)) return [];
  const dayOfWeek = getDayOfWeek(dateStr);
  if (dayOfWeek === 0) return []; // Pazar

  const schedule = getDaySchedule(dayOfWeek);
  if (schedule.closed) return [];

  // Çalışma saatleri içindeki ve dolu olmayan slotları filtrele
  return ALL_TIME_SLOTS.filter(slot =>
    isSlotWithinHours(slot, schedule) && !bookedTimes.has(slot)
  );
}

/** Bir slot geçerli mi? (çalışma saati içinde, gelecekte, Pazar değil) */
export function isValidSlot(dateStr: string, time: string): boolean {
  if (isPastDate(dateStr)) return false;
  const dayOfWeek = getDayOfWeek(dateStr);
  if (dayOfWeek === 0) return false; // Pazar
  const schedule = getDaySchedule(dayOfWeek);
  if (schedule.closed) return false;
  return isSlotWithinHours(time, schedule);
}

/** Randevu için bitiş saatini hesapla (süre: dakika) */
export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60);
  const endMinutes = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
}

/** Randevu türüne göre süre (dakika) */
export function getAppointmentDuration(appointmentType: string): number {
  const longTypes = ['NOROLOJIK', 'ORTOPEDIK', 'SPOR', 'GERIATRIK', 'EVDE'];
  return longTypes.includes(appointmentType) ? 60 : 45;
}

/** AI asistanı için slot objesi formatı */
export interface AppointmentSlotInfo {
  id: string;
  date: string;
  time: string;
  appointmentType: string;
  formattedDate: string;
}

/** Müsait slotları AI formatında döndür */
export async function getAppointmentSlotsForAI(
  dateStr: string,
  appointmentType?: string,
  bookedTimes: Set<string> = new Set()
): Promise<AppointmentSlotInfo[]> {
  const slots = await getAvailableSlotsForDate(dateStr, bookedTimes);
  const type = appointmentType || 'degerlendirme';

  return slots.map(time => ({
    id: `${dateStr}-${time}-${type}`,
    date: dateStr,
    time,
    appointmentType: type,
    formattedDate: formatDateForDisplay(dateStr),
  }));
}

/** Türkçe tarih formatı (UTC bazlı) */
export function formatDateForDisplay(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Klinik çalışma saatlerini AI için formatla */
export function getWorkingHoursForAI(): { days: string; time: string }[] {
  return clinic.hours.list;
}