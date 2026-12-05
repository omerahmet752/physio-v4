'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { changePassword, type ChangePasswordState } from '@/app/actions/password';
import { Eye, EyeOff, AlertCircle, CheckCircle, Shield, Loader2 } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function PasswordChangePage() {
  const router = useRouter();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  const [state, formAction, isPending] = useActionState(changePassword, { success: false });

  const getPasswordStrength = (password: string) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const [password, setPassword] = useState('');

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ['Çok Zayıf', 'Zayıf', 'Orta', 'Güçlü', 'Çok Güçlü'];
  const strengthColors = ['bg-danger', 'bg-warning', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-700'];

  return (
    <div className="max-w-xl mx-auto space-y-8 lg:space-y-10">
      {/* Page Header */}
      <div className="surface-ivory border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-5">
          <hr className="divider h-px bg-champagne flex-1" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">Güvenlik</span>
        </div>
        <h1 className="font-display font-semibold text-h2 text-deep-forest mb-2"
            style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
          Şifre Değiştir
        </h1>
        <p className="text-text-muted">Hesabınızın güvenliği için güçlü ve benzersiz bir şifre seçin</p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-success/10 border border-success/20 flex items-center gap-3 text-success" role="alert">
          <CheckCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>Şifreniz başarıyla değiştirildi. Yeniden giriş yapmanız gerekebilir.</p>
        </div>
      )}

      <form action={formAction} className="space-y-6">
        <div className="surface-white border border-border rounded-2xl p-6 space-y-6">
          {/* Current Password */}
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-text-muted mb-1.5">
              Mevcut Şifre
            </label>
            <Input
              id="currentPassword"
              name="currentPassword"
              type={showCurrent ? 'text' : 'password'}
              placeholder="Mevcut şifrenizi girin"
              required
              icon={
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="text-text-muted hover:text-text transition-colors"
                  aria-label={showCurrent ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showCurrent ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
            />
          </div>

          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-text-muted mb-1.5">
              Yeni Şifre
            </label>
            <Input
              id="newPassword"
              name="newPassword"
              type={showNew ? 'text' : 'password'}
              placeholder="Yeni şifrenizi girin"
              required
              onChange={handlePasswordChange}
              icon={
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="text-text-muted hover:text-text transition-colors"
                  aria-label={showNew ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showNew ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
            />
            {/* Password Strength Indicator */}
            {password && (
              <div className="mt-3 space-y-2">
                <div className="h-2 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${(strength / 5) * 100}%`,
                      backgroundColor: strengthColors[strength - 1] || 'transparent',
                    }}
                  />
                </div>
                <p className="text-xs text-text-muted">
                  Şifre gücü: <span className="font-medium">{strengthLabels[strength - 1] || ''}</span>
                </p>
                <ul className="text-xs text-text-subtle space-y-1">
                  <li className={cn('flex items-center gap-1', password.length >= 8 ? 'text-emerald-600' : 'text-text-subtle')}>
                    <CheckCircle className="h-3 w-3" /> En az 8 karakter
                  </li>
                  <li className={cn('flex items-center gap-1', /[A-Z]/.test(password) ? 'text-emerald-600' : 'text-text-subtle')}>
                    <CheckCircle className="h-3 w-3" /> En az 1 büyük harf
                  </li>
                  <li className={cn('flex items-center gap-1', /[a-z]/.test(password) ? 'text-emerald-600' : 'text-text-subtle')}>
                    <CheckCircle className="h-3 w-3" /> En az 1 küçük harf
                  </li>
                  <li className={cn('flex items-center gap-1', /[0-9]/.test(password) ? 'text-emerald-600' : 'text-text-subtle')}>
                    <CheckCircle className="h-3 w-3" /> En az 1 rakam
                  </li>
                  <li className={cn('flex items-center gap-1', /[^A-Za-z0-9]/.test(password) ? 'text-emerald-600' : 'text-text-subtle')}>
                    <CheckCircle className="h-3 w-3" /> En az 1 özel karakter
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-text-muted mb-1.5">
              Yeni Şifre (Tekrar)
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Yeni şifrenizi tekrar girin"
              required
              icon={
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="text-text-muted hover:text-text transition-colors"
                  aria-label={showConfirm ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
            />
            {state.error && (
              <p className="mt-1.5 text-sm text-danger flex items-center gap-1" role="alert">
                <AlertCircle className="h-4 w-4" />
                {state.error}
              </p>
            )}
          </div>

          {/* Security Info */}
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 pt-2">
            <div className="flex items-start gap-2">
              <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-sm text-text-muted">
                <p className="font-medium text-primary mb-1">Güvenlik İpuçları</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Şifrenizi kimseyle paylaşmayın</li>
                  <li>Farklı sitelerde aynı şifreyi kullanmayın</li>
                  <li>Kişisel bilgilerinizi (doğum tarihi, isim vb.) şifre içinde kullanmayın</li>
                  <li>Şifre yöneticisi kullanmayı düşünün</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" size="lg" loading={isPending}>
            {isPending ? 'Kaydediliyor...' : 'Şifreyi Değiştir'}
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
                window.location.href = '/giris';
              }, 2000);
            `,
          }}
        />
      )}
    </div>
  );
}