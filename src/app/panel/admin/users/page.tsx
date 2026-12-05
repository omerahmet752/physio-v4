import { redirect } from 'next/navigation';

export default function UsersRedirect() {
  redirect('/panel/admin/kullanicilar');
}