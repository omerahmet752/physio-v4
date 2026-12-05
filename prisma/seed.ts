import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Hash password for the therapist user
  const hashedPassword = await bcrypt.hash('fizyo2024!', 12);

  // Create or update the therapist user (Emine Sevde Çelenk)
  const therapistUser = await prisma.user.upsert({
    where: { email: 'emine@eminesevdecelenk.com' },
    update: {
      name: 'Emine Sevde Çelenk',
      password: hashedPassword,
      role: 'THERAPIST',
      phone: '+90 535 684 23 81',
      dateOfBirth: new Date('1985-03-15'),
      address: 'Tınaztepe Sk. No:24 D:1, Cevizli, Maltepe/İstanbul',
    },
    create: {
      email: 'emine@eminesevdecelenk.com',
      name: 'Emine Sevde Çelenk',
      password: hashedPassword,
      role: 'THERAPIST',
      phone: '+90 535 684 23 81',
      dateOfBirth: new Date('1985-03-15'),
      address: 'Tınaztepe Sk. No:24 D:1, Cevizli, Maltepe/İstanbul',
      emailVerified: new Date(),
    },
  });

  console.log('✅ Therapist user created:', therapistUser.email);

  // Create therapist profile
  const therapist = await prisma.therapist.upsert({
    where: { userId: therapistUser.id },
    update: {
      specialization: ['ORTOPEDIK', 'NOROLOJIK', 'SPOR', 'MANUEL', 'GERIATRIK'],
      bio: 'Uzman Fizyoterapist Emine Sevde Çelenk, 15+ yıl klinik deneyimine sahiptir. Ortopedik ve norolojik rehabilitasyon, spor fizyoterapisi ve manuel terapi alanlarında uzmanlaşmıştır. Bireysel değerlendirme ve hastaya özel protokol hazırlama yaklaşımı ile tanınır.',
      isActive: true,
    },
    create: {
      userId: therapistUser.id,
      specialization: ['ORTOPEDIK', 'NOROLOJIK', 'SPOR', 'MANUEL', 'GERIATRIK'],
      bio: 'Uzman Fizyoterapist Emine Sevde Çelenk, 15+ yıl klinik deneyimine sahiptir. Ortopedik ve norolojik rehabilitasyon, spor fizyoterapisi ve manuel terapi alanlarında uzmanlaşmıştır. Bireysel değerlendirme ve hastaya özel protokol hazırlama yaklaşımı ile tanınır.',
      isActive: true,
    },
  });

  console.log('✅ Therapist profile created:', therapist.id);

  // Create working hours (Monday-Friday 09:00-18:00, Saturday 09:00-14:00)
  const workingHours = [
    { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }, // Monday
    { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' }, // Tuesday
    { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' }, // Wednesday
    { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' }, // Thursday
    { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' }, // Friday
    { dayOfWeek: 6, startTime: '09:00', endTime: '14:00' }, // Saturday
    // Sunday (0) - closed
  ];

  for (const wh of workingHours) {
    await prisma.therapistSchedule.upsert({
      where: {
        therapistId_dayOfWeek: {
          therapistId: therapist.id,
          dayOfWeek: wh.dayOfWeek,
        },
      },
      update: {
        startTime: wh.startTime,
        endTime: wh.endTime,
        isActive: true,
      },
      create: {
        therapistId: therapist.id,
        dayOfWeek: wh.dayOfWeek,
        startTime: wh.startTime,
        endTime: wh.endTime,
        isActive: true,
      },
    });
  }

  console.log('✅ Working hours created for 6 days (Mon-Sat)');

  // Turkish Public Holidays 2025-2026 (fixed dates + religious holidays approximate)
  // Note: Religious holidays (Ramazan, Kurban) change each year - these are 2025 dates
  const holidays = [
    // 2025
    { name: 'Yılbaşı', date: new Date('2025-01-01'), isRecurring: true },
    { name: 'Ulusal Egemenlik ve Çocuk Bayramı', date: new Date('2025-04-23'), isRecurring: true },
    { name: 'Emek ve Dayanışma Günü', date: new Date('2025-05-01'), isRecurring: true },
    { name: 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı', date: new Date('2025-05-19'), isRecurring: true },
    { name: 'Ramazan Bayramı 1. Gün', date: new Date('2025-03-30'), isRecurring: false },
    { name: 'Ramazan Bayramı 2. Gün', date: new Date('2025-03-31'), isRecurring: false },
    { name: 'Ramazan Bayramı 3. Gün', date: new Date('2025-04-01'), isRecurring: false },
    { name: 'Demokrasi ve Millî Birlik Günü', date: new Date('2025-07-15'), isRecurring: true },
    { name: 'Kurban Bayramı 1. Gün', date: new Date('2025-06-06'), isRecurring: false },
    { name: 'Kurban Bayramı 2. Gün', date: new Date('2025-06-07'), isRecurring: false },
    { name: 'Kurban Bayramı 3. Gün', date: new Date('2025-06-08'), isRecurring: false },
    { name: 'Kurban Bayramı 4. Gün', date: new Date('2025-06-09'), isRecurring: false },
    { name: 'Zafer Bayramı', date: new Date('2025-08-30'), isRecurring: true },
    { name: 'Cumhuriyet Bayramı', date: new Date('2025-10-29'), isRecurring: true },
    // 2026
    { name: 'Yılbaşı', date: new Date('2026-01-01'), isRecurring: true },
    { name: 'Ulusal Egemenlik ve Çocuk Bayramı', date: new Date('2026-04-23'), isRecurring: true },
    { name: 'Emek ve Dayanışma Günü', date: new Date('2026-05-01'), isRecurring: true },
    { name: 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı', date: new Date('2026-05-19'), isRecurring: true },
    { name: 'Ramazan Bayramı 1. Gün', date: new Date('2026-03-20'), isRecurring: false },
    { name: 'Ramazan Bayramı 2. Gün', date: new Date('2026-03-21'), isRecurring: false },
    { name: 'Ramazan Bayramı 3. Gün', date: new Date('2026-03-22'), isRecurring: false },
    { name: 'Demokrasi ve Millî Birlik Günü', date: new Date('2026-07-15'), isRecurring: true },
    { name: 'Kurban Bayramı 1. Gün', date: new Date('2026-05-27'), isRecurring: false },
    { name: 'Kurban Bayramı 2. Gün', date: new Date('2026-05-28'), isRecurring: false },
    { name: 'Kurban Bayramı 3. Gün', date: new Date('2026-05-29'), isRecurring: false },
    { name: 'Kurban Bayramı 4. Gün', date: new Date('2026-05-30'), isRecurring: false },
    { name: 'Zafer Bayramı', date: new Date('2026-08-30'), isRecurring: true },
    { name: 'Cumhuriyet Bayramı', date: new Date('2026-10-29'), isRecurring: true },
  ];

  for (const holiday of holidays) {
    await prisma.holiday.upsert({
      where: {
        id: `${holiday.name}-${holiday.date.toISOString().split('T')[0]}`,
      },
      update: {
        name: holiday.name,
        date: holiday.date,
        isRecurring: holiday.isRecurring,
      },
      create: {
        id: `${holiday.name}-${holiday.date.toISOString().split('T')[0]}`,
        name: holiday.name,
        date: holiday.date,
        isRecurring: holiday.isRecurring,
      },
    });
  }

  console.log('✅ Turkish public holidays created for 2025-2026');

  // Create default AppointmentSettings
  await prisma.appointmentSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      slotDurationMinutes: 30,
      bufferMinutes: 15,
      maxAdvanceBookingDays: 60,
      minAdvanceBookingHours: 2,
      pendingReservationMinutes: 30,
      maxPendingPerSlot: 1,
      cancellationNoticeHours: 24,
      allowPatientCancellation: true,
      reminder24hEnabled: true,
      reminder2hEnabled: true,
      reminderChannels: ['EMAIL'],
      sessionDurations: {
        DEGERLENDIRME: 45,
        ORTOPEDIK: 60,
        NOROLOJIK: 60,
        SPOR: 60,
        MANUEL: 45,
        GERIATRIK: 45,
        EVDE: 60,
      },
      useTherapistSchedule: true,
    },
  });

  console.log('✅ Default appointment settings created');

  // Create default Integration configs
  await prisma.integration.upsert({
    where: { key: 'whatsapp' },
    update: {},
    create: {
      key: 'whatsapp',
      name: 'WhatsApp Business Cloud API',
      description: 'WhatsApp Business Cloud API integration for notifications and chat',
      status: 'NOT_CONFIGURED',
      config: JSON.stringify({ graphApiVersion: 'v20.0' }),
      isEnabled: false,
    },
  });

  await prisma.integration.upsert({
    where: { key: 'email' },
    update: {},
    create: {
      key: 'email',
      name: 'E-posta (SMTP)',
      description: 'SMTP email integration for notifications',
      status: 'NOT_CONFIGURED',
      config: JSON.stringify({ host: 'smtp.gmail.com', port: 587, secure: false }),
      isEnabled: false,
    },
  });

  await prisma.integration.upsert({
    where: { key: 'maps' },
    update: {},
    create: {
      key: 'maps',
      name: 'Google Maps',
      description: 'Google Maps integration for location and directions',
      status: 'CONNECTED',
      config: JSON.stringify({ placeId: '0x14cac72ebef946e3:0x481a844d7e5be261', embedApiKey: '' }),
      isEnabled: true,
    },
  });

  console.log('✅ Default integrations created');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
