'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle, CheckCircle, HeartPulse, Phone, Calendar, ArrowRight } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
  remember: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/panel';
  const error = searchParams.get('error');

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setFormError('');

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        setFormError('E-posta veya şifre hatalı');
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setFormError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {(error || formError) && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-start gap-3" role="alert">
          <AlertCircle className="h-5 w-5 text-danger shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-danger">{formError || 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.'}</p>
        </div>
      )}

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

      <div className="relative">
        <Input
          {...register('password')}
          type={showPassword ? 'text' : 'password'}
          label="Şifre"
          placeholder="Şifreniz"
          autoComplete="current-password"
          error={errors.password?.message}
          required
          icon={<Lock className="h-5 w-5" />}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[38px] text-text-muted hover:text-text transition-colors"
          aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            {...register('remember')}
            type="checkbox"
            className="h-4 w-4 rounded border-white/20 text-primary focus:ring-primary bg-sage-dark"
          />
          <span className="text-sm text-muted">Beni hatırla</span>
        </label>
        <Link
          href="/sifre-sifirla"
          className="text-sm text-champagne hover:underline"
        >
          Şifremi unuttum
        </Link>
      </div>

      <Button type="submit" className="w-full" size="lg" loading={isLoading}>
        Giriş Yap
      </Button>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-sage-dark text-muted">veya</span>
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full border-white/20 text-ivory hover:bg-white/10 hover:border-champagne hover:text-champagne"
        size="lg"
        onClick={handleGoogleSignIn}
        icon={<svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>}
      >
        Google ile devam et
      </Button>

      <p className="text-center text-sm text-muted">
        Hesabınız yok mu?{' '}
        <Link href="/kayit" className="text-champagne font-medium hover:underline">
          Kayıt olun
        </Link>
      </p>
    </form>
  );
}