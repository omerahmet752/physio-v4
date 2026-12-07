'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, CheckCircle, Clock, User, ArrowRight, Loader2, AlertCircle, X } from 'lucide-react';
import { Button, Input, Select, Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';
import { appointmentTypes } from '@/data/services';

const bookingSchema = z.object({
  firstName: z.string().min(2, 'Adınız en az 2 karakter olmalı'),
  lastName: z.string().min(2, 'Soyadınız en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
  appointmentType: z.string().min(1, 'Lütfen bir hizmet türü seçin'),
  date: z.string().min(1, 'Lütfen bir tarih seçin'),
  time: z.string().min(1, 'Lütfen bir saat seçin'),
  notes: z.string().max(500, 'Açıklamanız 500 karakteri geçmemeli').optional(),
  kvkk: z.literal(true, {
    errorMap: () => ({ message: 'Devam etmek için KVKK aydınlatma metnini onaylamanız gerekli' }),
  }),
});

export type BookingFormData = z.infer<typeof bookingSchema>;

const allTimeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '19:00',
];

/** Stepper erişilebilirlik için — sr-only duyurusu */
const steps = [
  { num: 1, label: 'Kişisel bilgiler' },
  { num: 2, label: 'Tarih ve saat' },
  { num: 3, label: 'Kontrol ve onay' },
];

export function BookingForm() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>(allTimeSlots);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    mode: 'onBlur',
    defaultValues: {
      kvkk: false as unknown as true,
    },
  });

  const watchDate = watch('date');
  const watchTime = watch('time');
  const watchType = watch('appointmentType');

  // Generate available dates (next 30 days, excluding Sundays)
  const availableDates = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return date;
  }).filter((date) => date.getDay() !== 0);

  // Fetch available slots when date changes
  const fetchAvailableSlots = useCallback(async (date: string) => {
    setSlotsLoading(true);
    try {
      const response = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, appointmentType: watchType }),
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableSlots(data.availableSlots ?? allTimeSlots);
      } else {
        setAvailableSlots(allTimeSlots);
      }
    } catch {
      setAvailableSlots(allTimeSlots);
    } finally {
      setSlotsLoading(false);
    }
  }, [watchType]);

  useEffect(() => {
    if (watchDate) {
      fetchAvailableSlots(watchDate);
    } else {
      setAvailableSlots(allTimeSlots);
    }
  }, [watchDate, fetchAvailableSlots]);

  // Reset time selection when date or slots change
  useEffect(() => {
    if (watchTime && !availableSlots.includes(watchTime)) {
      setValue('time', '');
    }
  }, [availableSlots, watchTime, setValue]);

  const onSubmit = async (data: BookingFormData) => {
    setSubmitError(null);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error ?? 'Randevu oluşturulamadı');
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  const nextStep = () => {
    setStep((s) => Math.min(s + 1, 3));
  };

  const prevStep = () => {
    setStep((s) => Math.max(s - 1, 1));
    setSubmitError(null);
  };

  if (submitted) {
    return (
      <div className="text-center p-8 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-success" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-text mb-3">Randevu Talebiniz Alındı!</h2>
        <p className="text-text-muted mb-6 max-w-md mx-auto">
          Randevu talebiniz alındı. Onay ve detaylar için <strong>{watch('email')}</strong> adresine
          ve WhatsApp üzerinden haber vereceğiz. En kısa sürede sizinle iletişime geçeceğiz.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/panel/randevularim"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-light transition-colors min-h-[48px]"
          >
            Randevularımı Gör
          </a>
          <a
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 border-2 border-border text-text font-semibold rounded-xl hover:border-primary hover:bg-primary/5 transition-colors min-h-[48px]"
          >
            Ana Sayfaya Dön
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Stepper — görünür adım numarası + açıklayıcı etiket + erişilebilir durum */}
      <nav aria-label="Randevu adımları" className="mb-8">
        <ol role="tablist" aria-orientation="horizontal" className="flex items-start justify-between gap-2 sm:gap-0">
          {[
            { num: 1, label: 'Kişisel bilgiler', icon: User },
            { num: 2, label: 'Tarih ve saat', icon: Calendar },
            { num: 3, label: 'Kontrol ve onay', icon: CheckCircle },
          ].map((item, index) => {
            const isDone = step > item.num;
            const isCurrent = step === item.num;
            const isUpcoming = step < item.num;

            return (
              <li
                key={item.num}
                role="tab"
                aria-selected={isCurrent}
                className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 min-w-0"
              >
                <div className="flex sm:flex-col items-center gap-2 sm:gap-0 min-w-0 sm:flex-1">
                  {/* Step indicator */}
                  <span
                    className={cn(
                      'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300',
                      isUpcoming
                        ? 'bg-border text-text-muted'
                        : 'bg-primary text-primary-foreground'
                    )}
                  >
                    {isDone ? (
                      <CheckCircle className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <>
                        <item.icon className="h-5 w-5 sm:hidden" aria-hidden="true" />
                        <span className="hidden sm:inline">{item.num}</span>
                      </>
                    )}
                    {/* Ekran okuyucu için adım açıklaması */}
                    <span className="sr-only">
                      Adım {item.num} / 3: {item.label}
                      {isCurrent && ' (şu anki adım)'}
                      {isDone && ' (tamamlandı)'}
                    </span>
                  </span>

                  {/* Label — mobilde de görünür, ekran okuyucu için de okunur */}
                  <span
                    className={cn(
                      'text-xs sm:text-sm font-medium text-center sm:text-left leading-tight',
                      isUpcoming ? 'text-text-muted' : 'text-text'
                    )}
                  >
                    {item.label}
                  </span>
                </div>

                {/* Connector */}
                {index < 2 && (
                  <div
                    className={cn(
                      'hidden sm:block flex-1 h-0.5 mx-4 transition-colors duration-300',
                      isDone ? 'bg-primary' : 'bg-border'
                    )}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* Ekran okuyucu duyurusu — adım değişimini bildir */}
        <p className="sr-only" role="status" aria-live="polite">
          {`Adım ${step} / 3: ${steps[step - 1].label}`}
        </p>
      </nav>

      {/* Step 1: Personal Info */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid sm:grid-cols-2 gap-6">
            <Input
              {...register('firstName')}
              label="Ad"
              placeholder="Adınız"
              autoComplete="given-name"
              error={errors.firstName?.message}
              required
            />
            <Input
              {...register('lastName')}
              label="Soyad"
              placeholder="Soyadınız"
              autoComplete="family-name"
              error={errors.lastName?.message}
              required
            />
          </div>

          <Input
            {...register('email')}
            type="email"
            label="E-posta Adresi"
            placeholder="ornek@email.com"
            autoComplete="email"
            error={errors.email?.message}
            hint="Randevu onayı bu adrese gönderilecek"
            required
          />

          <Input
            {...register('phone')}
            type="tel"
            label="Telefon Numarası"
            placeholder="05XX XXX XX XX"
            autoComplete="tel"
            error={errors.phone?.message}
            hint="WhatsApp üzerinden de bilgilendirme yapılır"
            required
          />

          <Select
            {...register('appointmentType')}
            label="Hizmet Türü"
            placeholder="Hizmet seçiniz..."
            options={appointmentTypes}
            error={errors.appointmentType?.message}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setValue('appointmentType', e.target.value, { shouldValidate: true });
            }}
            required
          />

          <div className="flex justify-end pt-4">
            <Button type="button" onClick={nextStep} icon={<ArrowRight className="h-5 w-5" />} iconPosition="right">
              Devam Et
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Date & Time */}
      {step === 2 && (
        <div className="space-y-8 animate-fade-in">
          {/* Date Picker */}
          <div>
            <label className="block text-sm font-medium text-text mb-3" id="date-label">
              Tarih Seçin
              <span className="text-danger ml-1" aria-hidden="true">*</span>
            </label>
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2"
              role="radiogroup"
              aria-labelledby="date-label"
              aria-invalid={errors.date ? 'true' : 'false'}
            >
              {availableDates.map((date) => {
                const iso = date.toISOString().split('T')[0];
                const isSelected = watchDate === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setValue('date', iso, { shouldValidate: true })}
                    className={cn(
                      'p-3 rounded-lg border text-center transition-all duration-200 min-h-[64px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground shadow-md'
                        : 'border-border bg-surface hover:border-primary/50 hover:bg-surface-muted'
                    )}
                  >
                    <div className={cn('text-xs', isSelected ? 'text-primary-foreground/80' : 'text-text-muted')}>
                      {date.toLocaleDateString('tr-TR', { weekday: 'short' })}
                    </div>
                    <div className={cn('font-bold text-lg', isSelected ? 'text-primary-foreground' : 'text-text')}>
                      {date.getDate()}
                    </div>
                    <div className={cn('text-xs', isSelected ? 'text-primary-foreground/80' : 'text-text-muted')}>
                      {date.toLocaleDateString('tr-TR', { month: 'short' })}
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.date && (
              <p className="mt-2 text-sm text-danger" role="alert">{errors.date.message}</p>
            )}
          </div>

          {/* Time Slots */}
          <div>
            <label className="block text-sm font-medium text-text mb-3" id="time-label">
              Saat Seçin
              <span className="text-danger ml-1" aria-hidden="true">*</span>
            </label>
            {slotsLoading && (
              <div className="flex items-center gap-2 text-sm text-text-muted mb-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Müsait saatler yükleniyor...
              </div>
            )}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2"
              role="radiogroup"
              aria-labelledby="time-label"
              aria-invalid={errors.time ? 'true' : 'false'}
              style={{ maxWidth: '100%' }}
            >
              {availableSlots.map((slot) => {
                const isSelected = watchTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setValue('time', slot, { shouldValidate: true })}
                    className={cn(
                      'py-3 px-2 rounded-lg border text-sm font-medium transition-all duration-200 min-h-[44px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground shadow-md'
                        : 'border-border bg-surface hover:border-primary/50 hover:bg-surface-muted'
                    )}
                  >
                    <Clock className="h-4 w-4 inline mr-1.5" aria-hidden="true" />
                    {slot}
                  </button>
                );
              })}
              {availableSlots.length === 0 && (
                <div className="col-span-full py-4 text-center text-text-muted text-sm">
                  Bu tarih için müsait saat bulunmuyor.
                </div>
              )}
            </div>
            {errors.time && (
              <p className="mt-2 text-sm text-danger" role="alert">{errors.time.message}</p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-4">
            <Button type="button" variant="outline" onClick={prevStep}>
              Geri
            </Button>
            <Button type="button" onClick={nextStep} icon={<ArrowRight className="h-5 w-5" />} iconPosition="right">
              Devam Et
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary */}
          <div className="p-6 rounded-xl bg-surface-muted border border-border">
            <h3 className="font-semibold text-text mb-4">Randevu Özeti</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-muted">Ad Soyad</dt>
                <dd className="font-medium text-text">{watch('firstName')} {watch('lastName')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">E-posta</dt>
                <dd className="font-medium text-text">{watch('email')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Telefon</dt>
                <dd className="font-medium text-text">{watch('phone')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Hizmet</dt>
                <dd className="font-medium text-text">
                  {appointmentTypes.find(t => t.value === watchType)?.label || watchType}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Tarih</dt>
                <dd className="font-medium text-text">
                  {watchDate ? new Date(watchDate).toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-muted">Saat</dt>
                <dd className="font-medium text-text">{watchTime}</dd>
              </div>
            </dl>
          </div>

          <Textarea
            {...register('notes')}
            label="Eğer İsterseniz Eklemek İstedikleriniz (isteğe bağlı)"
            placeholder="Örn: Şikayetiniz ne zaman başladı? Daha önce fizyoterapi aldınız mı?..."
            rows={4}
            error={errors.notes?.message}
            hint="Bu bilgiler ilk değerlendirmeyi daha verimli kılmanıza yardımcı olur"
          />

          {/* KVKK Consent */}
          <div className="p-4 rounded-lg border border-border bg-surface-muted">
            <div className="flex items-start gap-3">
              <input
                {...register('kvkk')}
                type="checkbox"
                id="kvkk-checkbox"
                className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary flex-shrink-0"
                aria-invalid={errors.kvkk ? 'true' : 'false'}
              />
              <label htmlFor="kvkk-checkbox" className="text-sm text-text-muted cursor-pointer">
                <strong className="text-text">Kişisel Verilerin Korunması</strong> kapsamında, randevu talebimin değerlendirilmesi amacıyla
                verilerimin işlenmesini ve tarafıma dönüş yapılmasını
                <a href="/kvkk" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">KVKK Aydınlatma Metni</a>&apos;ni okuyarak onaylıyorum.
              </label>
            </div>
            {errors.kvkk && (
              <p className="mt-2 text-sm text-danger" role="alert">{errors.kvkk.message}</p>
            )}
          </div>

          {/* Submit Error */}
          {submitError && (
            <div className="p-4 rounded-lg bg-danger/10 border border-danger/20 flex items-start gap-3 text-sm text-danger" role="alert">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
              <button
                type="button"
                onClick={() => setSubmitError(null)}
                className="ml-auto text-danger/70 hover:text-danger"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-4">
            <Button type="button" variant="outline" onClick={prevStep}>
              Geri
            </Button>
            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              icon={<CheckCircle className="h-5 w-5" />}
            >
              Randevuyu Onayla
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}