import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ArrowLeft, Save, Users } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Yeni Hasta - Yönetim Paneli',
  description: 'Yeni hasta kaydı oluştur',
};

export default async function NewPatientPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/panel');
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/panel/admin/hastalar" className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Geri">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Yeni Hasta Ekle</h1>
          <p className="text-text-muted mt-1">Hasta bilgilerini girin</p>
        </div>
      </div>

      <form action="/api/panel/admin/hastalar" method="POST" className="surface-white border border-border rounded-2xl p-6 space-y-6">
        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="name" className="text-sm font-medium text-text-muted">Ad Soyad *</label>
          <input type="text" id="name" name="name" required className="w-full px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="Hasta adı soyadı" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="email" className="text-sm font-medium text-text-muted">E-posta *</label>
          <input type="email" id="email" name="email" required className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="hasta@ornek.com" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="phone" className="text-sm font-medium text-text-muted">Telefon</label>
          <input type="tel" id="phone" name="phone" className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="0 (5XX) XXX XX XX" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="dateOfBirth" className="text-sm font-medium text-text-muted">Doğum Tarihi</label>
          <input type="date" id="dateOfBirth" name="dateOfBirth" className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-center">
          <label htmlFor="address" className="text-sm font-medium text-text-muted">Adres</label>
          <textarea id="address" name="address" rows={3} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="Hasta adresi" />
        </div>

        <div className="grid sm:grid-cols-[200px_1fr] gap-4 items-start">
          <label htmlFor="notes" className="text-sm font-medium text-text-muted">Notlar</label>
          <textarea id="notes" name="notes" rows={4} className="w-full max-w-md px-4 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" placeholder="Hasta notları, şikayetler, öykü..." />
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <Link href="/panel/admin/hastalar" className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl font-medium text-text hover:bg-surface-muted transition-colors">
            <ArrowLeft className="h-4 w-4" />
            İptal
          </Link>
          <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">
            <Save className="h-4 w-4" />
            Hasta Oluştur
          </button>
        </div>
      </form>
    </div>
  );
}