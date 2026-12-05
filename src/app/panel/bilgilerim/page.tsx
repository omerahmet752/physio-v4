'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle, CheckCircle, Plus, Trash2, FileText, Shield } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';
import { cn } from '@/lib/utils';

const medicalInfoSchema = z.object({
  conditions: z.array(z.string()).default([]),
  medications: z.array(z.string()).default([]),
  allergies: z.array(z.string()).default([]),
  surgeries: z.array(z.string()).default([]),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

type MedicalInfoFormData = z.infer<typeof medicalInfoSchema>;

const initialData: MedicalInfoFormData = {
  conditions: [],
  medications: [],
  allergies: [],
  surgeries: [],
  emergencyContact: '',
  emergencyPhone: '',
};

function ArrayInput({
  label,
  items,
  onAdd,
  onRemove,
  placeholder,
  icon: Icon,
}: {
  label: string;
  items: string[];
  onAdd: (value: string) => void;
  onRemove: (index: number) => void;
  placeholder: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-text mb-3">{label}</label>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          icon={<Icon className="h-5 w-5" />}
          className="flex-1"
        />
        <Button type="submit" size="icon" aria-label={`Add ${label.toLowerCase()}`}>
          <Plus className="h-4 w-4" />
        </Button>
      </form>
      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface">
              <span className="text-text">{item}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemove(index)}
                aria-label={`Remove ${item}`}
              >
                <Trash2 className="h-4 w-4 text-danger" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MedicalInfoPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<MedicalInfoFormData>({
    resolver: zodResolver(medicalInfoSchema),
    defaultValues: initialData,
  });

  const conditions = watch('conditions') || [];
  const medications = watch('medications') || [];
  const allergies = watch('allergies') || [];
  const surgeries = watch('surgeries') || [];

  const addItem = (field: keyof MedicalInfoFormData, value: string) => {
    const current = (watch(field) as string[]) || [];
    setValue(field, [...current, value] as any);
  };

  const removeItem = (field: keyof MedicalInfoFormData, index: number) => {
    const current = (watch(field) as string[]) || [];
    const updated = current.filter((_, i) => i !== index);
    setValue(field, updated as any);
  };

  const onSubmit = async (data: MedicalInfoFormData) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/medical-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Kaydetme başarısız');
      }

      setSuccess(true);
      setTimeout(() => router.refresh(), 1500);
    } catch {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="surface-ivory border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-5">
          <hr className="divider h-px bg-champagne flex-1" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">Sağlık Bilgileri</span>
        </div>
        <h1 className="font-display font-semibold text-h2 text-deep-forest mb-2"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Sağlık Bilgilerim
        </h1>
        <p className="text-text-muted">
          Bu bilgiler sadece sizin ve fizyoterapistiniz arasında kalır. KVKK kapsamında korunur.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex items-center gap-3 text-success" role="alert">
          <CheckCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>Sağlık bilgileriniz başarıyla kaydedildi.</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-center gap-3 text-danger" role="alert">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <ArrayInput
          label="Mevcut Hastalıklar / Tanılar"
          items={conditions}
          onAdd={(v) => addItem('conditions', v)}
          onRemove={(i) => removeItem('conditions', i)}
          placeholder="Örn: Lumbar disk herni, HT, Diyabet..."
          icon={AlertCircle}
        />

        <ArrayInput
          label="Kullanılan İlaçlar"
          items={medications}
          onAdd={(v) => addItem('medications', v)}
          onRemove={(i) => removeItem('medications', i)}
          placeholder="Örn: Voltaren, Lyrica, Aspirin..."
          icon={AlertCircle}
        />

        <ArrayInput
          label="Alerjiler"
          items={allergies}
          onAdd={(v) => addItem('allergies', v)}
          onRemove={(i) => removeItem('allergies', i)}
          placeholder="Örn: Penisilin, Lateks, NSAID..."
          icon={AlertCircle}
        />

        <ArrayInput
          label="Geçirilmiş Ameliyatlar"
          items={surgeries}
          onAdd={(v) => addItem('surgeries', v)}
          onRemove={(i) => removeItem('surgeries', i)}
          placeholder="Örn: AKL onarımı, Menisküs cerrahisi..."
          icon={AlertCircle}
        />

        <div className="grid sm:grid-cols-2 gap-6">
          <Input
            {...register('emergencyContact')}
            label="Acil Durum Kişisi (Ad Soyad)"
            placeholder="Örn: Ahmet Yılmaz"
            icon={<CheckCircle className="h-5 w-5" />}
          />

          <Input
            {...register('emergencyPhone')}
            type="tel"
            label="Acil Durum Telefonu"
            placeholder="05XX XXX XX XX"
            icon={<CheckCircle className="h-5 w-5" />}
          />
        </div>

        <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-sm text-text-muted">
          <p className="font-medium text-primary mb-2 flex items-center gap-2">
            <Shield className="h-4 w-4" aria-hidden="true" />
            Gizlilik Bilgisi
          </p>
          <p>
            Bu bilgiler <strong>KVKK (Kişisel Verilerin Korunması Kanunu)</strong> kapsamında işlenir.
            Sadece sorumlu fizyoterapistiniz (Emine Sevde Çelenk) bu bilgileri görebilir.
            Üçüncü taraflarla paylaşılmaz.
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" size="lg" loading={isLoading}>
            Kaydet
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            İptal
          </Button>
        </div>
      </form>
    </div>
  );
}