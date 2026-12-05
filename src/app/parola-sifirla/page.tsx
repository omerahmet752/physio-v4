'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

function PasswordResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/panel';
  const isFirstLogin = searchParams.get('firstLogin') === 'true';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validatePassword = (pwd: string): string[] => {
    const errors: string[] = [];
    if (pwd.length < 12) errors.push('En az 12 karakter');
    if (!/[A-Z]/.test(pwd)) errors.push('En az 1 büyük harf');
    if (!/[a-z]/.test(pwd)) errors.push('En az 1 küçük harf');
    if (!/[0-9]/.test(pwd)) errors.push('En az 1 rakam');
    if (!/[!@#$%^&*]/.test(pwd)) errors.push('En az 1 özel karakter (!@#$%^&*)');
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccess(false);

    // Validate current password
    if (!currentPassword) {
      setErrors(prev => ({ ...prev, currentPassword: 'Mevcut şifre gereklidir' }));
      return;
    }

    // Validate new password
    const newPwdErrors = validatePassword(newPassword);
    if (newPwdErrors.length > 0) {
      setErrors(prev => ({ ...prev, newPassword: newPwdErrors.join(', ') }));
      return;
    }

    // Validate confirm password
    if (newPassword !== confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Şifreler eşleşmiyor' }));
      return;
    }

    // Prevent reusing current password
    if (currentPassword === newPassword) {
      setErrors(prev => ({ ...prev, newPassword: 'Yeni şifre mevcut şifreden farklı olmalıdır' }));
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors(prev => ({ ...prev, form: data.error || 'Şifre güncellenemedi' }));
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(callbackUrl);
        router.refresh();
      }, 1500);
    } catch {
      setErrors(prev => ({ ...prev, form: 'Bir hata oluştu. Lütfen tekrar deneyin.' }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center" aria-hidden="true">
              <svg className="h-6 w-6 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </span>
            <span className="font-display font-semibold text-xl text-deep-forest">Emine Sevde Çelenk Fizyoterapi</span>
          </Link>

          <h1 className="font-display font-semibold text-2xl lg:text-3xl text-deep-forest mb-2">
            {isFirstLogin ? 'İlk Giriş - Şifre Belirleme' : 'Şifre Değiştirme'}
          </h1>
          <p className="text-text-muted">
            {isFirstLogin
              ? 'Güvenliğiniz için ilk girişte şifrenizi değiştirmeniz gerekiyor.'
              : 'Güvenliğiniz için şifrenizi güncellüyorsunuz.'}
          </p>
        </div>

        {/* Form Card */}
        <div className="surface-white rounded-2xl border border-border p-6 lg:p-8 shadow-soft">
          {success ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mb-4" aria-hidden="true" />
              <h2 className="font-display font-semibold text-xl text-deep-forest mb-2">Şifre Başarıyla Güncellendi</h2>
              <p className="text-text-muted mb-6">Yönlendiriliyorsunuz...</p>
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" aria-hidden="true" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Current Password */}
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-deep-forest mb-2">
                  Mevcut Şifre
                </label>
                <div className="relative">
                  <input
                    id="currentPassword"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border transition-colors',
                      'bg-white text-deep-forest placeholder-text-muted',
                      errors.currentPassword ? 'border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-border focus:ring-2 focus:ring-primary/20'
                    )}
                    placeholder={isFirstLogin ? 'Geçici şifrenizi girin' : 'Mevcut şifrenizi girin'}
                    autoComplete={isFirstLogin ? 'one-time-code' : 'current-password'}
                    required
                    disabled={isLoading}
                    aria-invalid={errors.currentPassword ? 'true' : 'false'}
                    aria-describedby={errors.currentPassword ? 'currentPassword-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-deep-forest transition-colors"
                    aria-label={showCurrent ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-pressed={showCurrent}
                  >
                    {showCurrent ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p id="currentPassword-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5" role="alert">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {errors.currentPassword}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-deep-forest mb-2">
                  Yeni Şifre
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border transition-colors',
                      'bg-white text-deep-forest placeholder-text-muted',
                      errors.newPassword ? 'border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-border focus:ring-2 focus:ring-primary/20'
                    )}
                    placeholder='Yeni şifrenizi girin'
                    autoComplete='new-password'
                    required
                    disabled={isLoading}
                    aria-invalid={errors.newPassword ? 'true' : 'false'}
                    aria-describedby={errors.newPassword ? 'newPassword-error' : 'newPassword-hint'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-deep-forest transition-colors"
                    aria-label={showNew ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-pressed={showNew}
                  >
                    {showNew ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.newPassword ? (
                  <p id="newPassword-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5" role="alert">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {errors.newPassword}
                  </p>
                ) : (
                  <p id="newPassword-hint" className="mt-1.5 text-sm text-text-muted">
                    En az 12 karakter, büyük/küçük harf, rakam ve özel karakter (!@#$%^&*)
                  </p>
                )}

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden" role="progressbar" aria-label="Şifre gücü">
                    <div
                      className={cn(
                        'h-full transition-all duration-300 rounded-full',
                        newPassword.length < 8 ? 'w-1/4 bg-red-500' :
                        newPassword.length < 12 ? 'w-2/4 bg-yellow-500' :
                        validatePassword(newPassword).length > 0 ? 'w-3/4 bg-yellow-500' : 'w-full bg-green-500'
                      )}
                      style={{ width: newPassword.length < 8 ? '25%' : newPassword.length < 12 ? '50%' : validatePassword(newPassword).length > 0 ? '75%' : '100%' }}
                    />
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-deep-forest mb-2">
                  Yeni Şifre (Tekrar)
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border transition-colors',
                      'bg-white text-deep-forest placeholder-text-muted',
                      errors.confirmPassword ? 'border-red-500 focus:ring-2 focus:ring-red-500/20' : 'border-border focus:ring-2 focus:ring-primary/20'
                    )}
                    placeholder='Yeni şifrenizi tekrar girin'
                    autoComplete='new-password'
                    required
                    disabled={isLoading}
                    aria-invalid={errors.confirmPassword ? 'true' : 'false'}
                    aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-deep-forest transition-colors"
                    aria-label={showConfirm ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-pressed={showConfirm}
                  >
                    {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p id="confirmPassword-error" className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5" role="alert">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Form Error */}
              {errors.form && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2" role="alert">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  {errors.form}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-primary text-primary-foreground font-medium text-base transition-colors hover:bg-primary/90 focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Güncelleniyor...
                  </>
                ) : (
                  'Şifreyi Güncelle'
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-text-muted mt-6">
          <Link href="/" className="hover:text-primary transition-colors underline">Ana sayfaya dön</Link>
        </p>
      </div>
    </div>
  );
}

export default function PasswordResetPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-ivory px-4 py-12">
        <div className="w-full max-w-md text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-surface-muted rounded w-3/4 mx-auto"></div>
            <div className="h-4 bg-surface-muted rounded w-1/2 mx-auto"></div>
            <div className="space-y-4 mt-8">
              <div className="h-12 bg-surface-muted rounded"></div>
              <div className="h-12 bg-surface-muted rounded"></div>
              <div className="h-12 bg-surface-muted rounded"></div>
              <div className="h-12 bg-surface-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    }>
      <PasswordResetForm />
    </Suspense>
  );
}