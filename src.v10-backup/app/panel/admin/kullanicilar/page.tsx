import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Users, Plus, Search, Shield, UserCheck, UserX, Edit, Eye, Mail, Phone, Calendar, Key } from 'lucide-react';
import Link from 'next/link';
import { formatDate, cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Kullanıcılar - Yönetim Paneli',
  description: 'Kullanıcı ve rol yönetimi',
};

async function getUsers(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const page = parseInt(params.page as string) || 1;
  const limit = 20;
  const skip = (page - 1) * limit;
  const role = params.role as string;
  const search = params.search as string;

  const where: any = {};
  if (role && role !== 'ALL') where.role = role;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, totalPages: Math.ceil(total / limit) };
}

const ROLE_LABELS: Record<string, string> = { ADMIN: 'Yönetici', THERAPIST: 'Fizyoterapist', PATIENT: 'Hasta' };
const ROLE_STYLES: Record<string, string> = { ADMIN: 'bg-purple-100 text-purple-800 border-purple-200', THERAPIST: 'bg-blue-100 text-blue-800 border-blue-200', PATIENT: 'bg-emerald-100 text-emerald-800 border-emerald-200' };

function formatPhone(phone: string | null): string {
  if (!phone) return '—';
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('90')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return phone;
  return `0 (${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') { redirect('/panel'); }

  const { users, total, page, totalPages } = await getUsers(searchParams);
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display font-semibold text-h1 text-deep-forest" style={{ fontFeatureSettings: '"liga" 1, "calt" 1' }}>Kullanıcılar</h1><p className="text-text-muted mt-1">{total} toplam kullanıcı</p></div>
        <Link href="/panel/admin/kullanicilar/yeni" className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors"><Plus className="h-4 w-4" /> Kullanıcı Ekle</Link>
      </div>

      <form className="surface-white border border-border rounded-2xl p-6" method="GET">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" /><input type="search" name="search" value={params.search as string || ''} placeholder="Ad, e-posta, telefon..." className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary" /></div>
          <select name="role" defaultValue={params.role as string || 'ALL'} className="pl-4 pr-10 py-2.5 border border-border rounded-xl text-text bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary appearance-none"><option value="ALL">Tüm Roller</option><option value="ADMIN">Yönetici</option><option value="THERAPIST">Fizyoterapist</option><option value="PATIENT">Hasta</option></select>
          <button type="submit" className="px-4 py-2.5 bg-forest text-white rounded-xl font-medium hover:bg-champagne transition-colors">Filtrele</button>
          {(params.search || params.role) && <a href="/panel/admin/kullanicilar" className="px-4 py-2.5 border border-border rounded-xl font-medium text-text-muted hover:bg-surface-muted transition-colors">Temizle</a>}
        </div>
      </form>

      <div className="surface-white border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full" role="table"><thead><tr className="border-b border-border bg-surface-muted"><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Kullanıcı</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Rol</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İletişim</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Kayıt</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Son Giriş</th><th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">İşlemler</th></tr></thead><tbody className="divide-y divide-border">
          {users.length === 0 ? (<tr><td colSpan={6} className="px-4 py-12 text-center text-text-muted"><Users className="h-12 w-12 mx-auto mb-4 text-text-muted/50" /><p>Kullanıcı bulunamadı</p></td></tr>) : (users.map((u) => (<tr key={u.id} className="hover:bg-surface-muted/50 transition-colors"><td className="px-4 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><Users className="h-5 w-5" /></div><div><p className="font-medium text-text">{u.name || 'İsimsiz'}</p><p className="text-sm text-text-muted">{u.email}</p></div></div></td><td className="px-4 py-4"><span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', ROLE_STYLES[u.role] || ROLE_STYLES.PATIENT)}>{ROLE_LABELS[u.role] || u.role}</span></td><td className="px-4 py-4 text-text-muted text-sm">{formatPhone(u.phone)}</td><td className="px-4 py-4 text-text-muted text-sm">{formatDate(u.createdAt)}</td><td className="px-4 py-4 text-text-muted text-sm">{u.emailVerified ? formatDate(u.emailVerified) : 'Hiç'}</td><td className="px-4 py-4"><div className="flex items-center gap-2"><Link href={`/panel/admin/kullanicilar/${u.id}`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Detay"><Eye className="h-4 w-4" /></Link><Link href={`/panel/admin/kullanicilar/${u.id}/duzenle`} className="p-2 rounded-lg hover:bg-surface-muted text-text-muted transition-colors" title="Düzenle"><Edit className="h-4 w-4" /></Link></div></td></tr>)))}
        </tbody></table></div>
        {totalPages > 1 && (<div className="px-4 py-4 border-t border-border flex items-center justify-between"><p className="text-sm text-text-muted">Sayfa {page} / {totalPages} — Toplam {total} kayıt</p><div className="flex items-center gap-2">{page > 1 && <a href={`/panel/admin/kullanicilar?page=${page - 1}${params.role ? `&role=${params.role}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Önceki</a>}{page < totalPages && <a href={`/panel/admin/kullanicilar?page=${page + 1}${params.role ? `&role=${params.role}` : ''}${params.search ? `&search=${params.search}` : ''}`} className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface-muted transition-colors">Sonraki</a>}</div></div>)}
      </div>
    </div>
  );
}
