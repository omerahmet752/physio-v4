import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ArrowLeft, Save, Users, Shield, UserCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Yeni Kullanıcı - Yönetim Paneli',
  description: 'Yeni kullanıcı kaydı oluştur',
};

const ROLES = [
  { value: 'PATIENT', label: 'Hasta', icon: Users },
  { value: 'THERAPIST', label: 'Fizyoterapist', icon: UserCheck },
  { value: 'ADMIN', label: 'Yönetici', icon: Shield },
];

export default async function NewUserPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/panel/admin/kullanicilar" className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Yeni Kullanıcı Ekle</h1>
          <p className="text-text-muted mt-1">Kullanıcı bilgilerini ve rolünü girin</p>
        </div>
      </div>

      <form action="/api/panel/admin/kullanicilar" method="POST" className="surface-white border border-border rounded-2xl p-6 space-y-6">
        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="name" className="text-sm font-medium text-text-muted">Ad Soyad *</label>
          <input type="text" id="name" name="name" required className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="Ad soyad" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="email" className="text-sm font-medium text-text-muted">E-posta *</label>
          <input type="email" id="email" name="email" required className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="kullanici@ornek.com" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="password" className="text-sm font-medium text-text-muted">Şifre *</label>
          <input type="password" id="password" name="password" required className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="En az 8 karakter" minLength={8} />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="phone" className="text-sm font-medium text-text-muted">Telefon</label>
          <input type="tel" id="phone" name="phone" className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="0 (5XX) XXX XX XX" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="role" className="text-sm font-medium text-text-muted">Rol *</label>
          <select id="role" name="role" required defaultValue="PATIENT" className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none">
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="emailVerified" className="text-sm font-medium text-text-muted">E-posta Doğrulanmış</label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" id="emailVerified" name="emailVerified" className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
            <span className="text-sm text-text">Evet</span>
          </label>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <Link href="/panel/admin/kullanicilar" className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
            İptal
          </Link>
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Kullanıcı Oluştur
          </button>
        </div>
      </form>
    </div>
  );
}