'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle, CheckCircle, HeartPulse, Phone, Calendar, ArrowRight } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { clinic } from '@/lib/clinic';

const registerSchema = z.object({
  name: z.string().min(2, 'Adınız en az 2 karakter olmalı'),
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
  confirmPassword: z.string(),
  phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
  kvkk: z.literal(true, {
    errorMap: () => ({ message: 'KVKK aydınlatma metnini onaylamanız gerekli' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: { kvkk: false as unknown as true },
  });

  const watchPassword = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setFormError('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setFormError(result.error || 'Kayıt sırasında bir hata oluştu');
        return;
      }

      setSuccess(true);
    } catch {
      setFormError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center p-8 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-success" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-ivory mb-3">Hesabınız Oluşturuldu!</h2>
        <p className="text-muted mb-8">
          Kayıt işleminiz başarıyla tamamlandı. Giriş sayfasına yönlendiriliyorsunuz...
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/giris"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-light transition-colors min-h-[48px]"
          >
            Giriş Yap
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 border-2 border-white/20 text-ivory font-semibold rounded-xl hover:border-champagne hover:bg-white/10 hover:text-champagne transition-colors min-h-[48px]"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Input
        {...register('name')}
        label="Ad Soyad"
        placeholder="Adınız ve Soyadınız"
        autoComplete="name"
        error={errors.name?.message}
        required
        icon={<User className="h-5 w-5" />}
      />

      <Input
        {...register('email')}
        type="email"
        label="E-posta Adresi"
        placeholder="ornek@email.com"
        autoComplete="email"
        error={errors.email?.message}
        required
        icon={<Mail className="h-5 w-5" />}
      />

      <Input
        {...register('phone')}
        type="tel"
        label="Telefon Numarası"
        placeholder="05XX XXX XXX"
        autoComplete="tel"
        error={errors.phone?.message}
        required
        icon={<Phone className="h-5 w-5" />}
      />

      <div className="relative">
        <Input
          {...register('password')}
          type={showPassword ? 'text' : 'password'}
          label="Şifre"
          placeholder="En az 8 karakter"
          autoComplete="new-password"
          error={errors.password?.message}
          required
          icon={<Lock className="h-5 w-5" />}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[38px] text-muted hover:text-ivory transition-colors"
          aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <div className="relative">
        <Input
          {...register('confirmPassword')}
          type={showPassword ? 'text' : 'password'}
          label="Şifre Tekrar"
          placeholder="Şifrenizi tekrar girin"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          required
          icon={<Lock className="h-5 w-5" />}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[38px] text-muted hover:text-ivory transition-colors"
          aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <div className="p-4 rounded-xl border border-white/10 bg-sage-dark">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            {...register('kvkk')}
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-white/20 text-primary focus:ring-primary flex-shrink-0"
            aria-describedby="kvkk-description"
          />
          <span className="text-sm text-muted" id="kvkk-description">
            <strong className="text-ivory">Kişisel Verilerin Korunması</strong> kapsamında, verilerimin işlenmesini ve
            <a href="/kvkk" target="_blank" className="text-champagne hover:underline"> KVKK Aydınlatma Metni</a>'ni okuyarak onaylıyorum.
          </span>
        </label>
        {errors.kvkk && (
          <p className="mt-2 text-sm text-danger" role="alert">{errors.kvkk.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" size="lg" loading={isLoading}>
        Hesap Oluştur
      </Button>

      <p className="text-center text-sm text-muted">
        Zaten hesabınız var mı?{' '}
        <Link href="/giris" className="text-champagne font-medium hover:underline">
          Giriş yapın
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <>
      <Header variant="dark" />
      <main id="main" className="flex-1 flex items-center justify-center py-12 px-4 lg:py-20">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-6" aria-label="Ana sayfa">
              <HeartPulse className="h-8 w-8" />
            </Link>
            <h1 className="font-display font-semibold text-h2 text-ivory mb-3"
                style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>
              Hesap Oluşturun
            </h1>
            <p className="text-muted">Randevularınızı yönetin, takipte olun</p>
          </div>

          <div className="bg-sage-dark border border-white/10 rounded-2xl p-6 lg:p-8">
            <RegisterForm />
          </div>

          {/* Benefits */}
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-xl bg-sage-dark border border-white/10">
              <HeartPulse className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-ivory">Kişisel Takip</p>
            </div>
            <div className="p-4 rounded-xl bg-sage-dark border border-white/10">
              <Calendar className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-ivory">Randevu Geçmişi</p>
            </div>
            <div className="p-4 rounded-xl bg-sage-dark border border-white/10">
              <Phone className="h-6 w-6 mx-auto text-primary mb-2" aria-hidden="true" />
              <p className="text-xs font-medium text-ivory">Hızlı İletişim</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}