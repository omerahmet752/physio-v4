'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { Loader2, AlertCircle, CheckCircle, User, Mail, Phone, Calendar, MapPin, Camera, Shield } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ProfileEditState {
  success: boolean;
  error?: string;
}

async function updateProfile(
  _prevState: ProfileEditState | undefined,
  formData: FormData
): Promise<ProfileEditState> {
  const name = formData.get('name');
  const email = formData.get('email');
  const phone = formData.get('phone');
  const dateOfBirth = formData.get('dateOfBirth');
  const address = formData.get('address');

  if (typeof name !== 'string' || typeof email !== 'string') {
    return { success: false, error: 'Geçersiz veri.' };
  }

  if (!name.trim() || !email.trim()) {
    return { success: false, error: 'İsim ve e-posta zorunludur.' };
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Geçerli bir e-posta adresi girin.' };
  }

  const response = await fetch('/api/panel/profil', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.toString().trim() || null,
      dateOfBirth: dateOfBirth?.toString() || null,
      address: address?.toString().trim() || null,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    return { success: false, error: error.message || 'Güncelleme başarısız.' };
  }

  return { success: true };
}

export default function ProfileEditPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateProfile, { success: false });
  const [success, setSuccess] = useState(false);

  // Note: In a real implementation, this data would come from server-side props
  // For now, we'll use default values and the form will submit to the API

  return (
    <div className="max-w-2xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="surface-ivory border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-5">
          <hr className="divider h-px bg-champagne flex-1" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">Profil</span>
        </div>
        <h1 className="font-display font-semibold text-h2 text-deep-forest mb-2"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Profil Düzenle
        </h1>
        <p className="text-text-muted">Kişisel bilgilerinizi güncelleyin</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex items-center gap-3 text-success" role="alert">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <p>Profil bilgileriniz başarıyla güncellendi.</p>
        </div>
      )}

      <form action={formAction} className="space-y-6">
        <div className="surface-white border border-border rounded-2xl p-6 space-y-6">
          {/* Avatar Placeholder */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                <User className="h-10 w-10" />
              </div>
              <button
                type="button"
                className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary-light transition-colors"
                aria-label="Profil fotoğrafı değiştir"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div>
              <p className="font-medium text-text">Profil fotoğrafı</p>
              <p className="text-sm text-text-muted">Fotoğraf yükleme özelliği yakında eklenecek</p>
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text-muted mb-1.5">
                Ad Soyad *
              </label>
              <Input
                id="name"
                name="name"
                placeholder="Ad Soyad"
                required
                icon={<User className="h-5 w-5 text-text-muted" />}
                defaultValue=""
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-muted mb-1.5">
                E-posta *
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="ornek@email.com"
                required
                icon={<Mail className="h-5 w-5 text-text-muted" />}
                defaultValue=""
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-text-muted mb-1.5">
                Telefon
              </label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="05XX XXX XX XX"
                icon={<Phone className="h-5 w-5 text-text-muted" />}
                defaultValue=""
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-text-muted mb-1.5">
                Doğum Tarihi
              </label>
              <Input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                icon={<Calendar className="h-5 w-5 text-text-muted" />}
                defaultValue=""
              />
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-text-muted mb-1.5">
                Adres
              </label>
              <Input
                id="address"
                name="address"
                placeholder="Açık adres"
                icon={<MapPin className="h-5 w-5 text-text-muted" />}
                defaultValue=""
              />
            </div>

            {state.error && (
              <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 flex items-center gap-2 text-danger" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <p>{state.error}</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" size="lg" loading={isPending}>
            {isPending ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            İptal
          </Button>
        </div>
      </form>

      {state.success && (
        <script
          dangerouslySetInnerHTML={{
            __html: `
              setTimeout(() => {
                window.location.href = '/panel/profil';
              }, 1500);
            `,
          }}
        />
      )}
    </div>
  );
}