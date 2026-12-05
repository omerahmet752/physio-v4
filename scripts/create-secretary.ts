#!/usr/bin/env npx tsx
/**
 * Secretary User Creation Script
 * Run with: npx tsx scripts/create-secretary.ts
 *
 * Creates a secretary (THERAPIST role) user with a secure random password.
 * The password is displayed ONCE in the console - share securely.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function createSecretary() {
  const email = process.env.SECRETARY_EMAIL;

  if (!email) {
    console.error('❌ SECRETARY_EMAIL environment variable required');
    console.log('Usage: SECRETARY_EMAIL=sekreter@eminesevdecelenk.com npx tsx scripts/create-secretary.ts');
    process.exit(1);
  }

  const name = process.env.SECRETARY_NAME || 'Sekreter';
  const password = crypto.randomBytes(18).toString('base64url');

  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║  SEKRETER KULLANICI OLUŞTURMA                                  ║');
  console.log('╠════════════════════════════════════════════════════════════════╣');
  console.log(`║  Email: ${email.padEnd(55)} ║`);
  console.log(`║  İsim: ${name.padEnd(56)} ║`);
  console.log(`║  Şifre: ${password.padEnd(50)} ║`);
  console.log('╠════════════════════════════════════════════════════════════════╣');
  console.log('║  ÖNEMLİ: Bu şifreyi şimdi kaydedin. Tekrar gösterilmez.        ║');
  console.log('║  Güvenli kanalle paylaşın (şifre yöneticisi, şifreli mesaj).   ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  const hashedPassword = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log('\n⚠️  Kullanıcı zaten var. Şifre ve rol güncelleniyor...');
    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        role: 'THERAPIST',
        name,
      },
    });
    console.log('✅ Şifre güncellendi, rol THERAPIST olarak ayarlandı');
  } else {
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'THERAPIST',
      },
    });
    console.log('✅ Sekreter kullanıcısı başarıyla oluşturuldu');
  }

  console.log('\n📋 Sonraki Adımlar:');
  console.log('  1. https://physio-v2.vercel.app/giris adresine gidin');
  console.log('  2. Yukarıdaki e-posta ve şifre ile giriş yapın');
  console.log('  3. Sekreter paneline https://physio-v2.vercel.app/panel adresinden erişin');
  console.log('  4. Profil ayarlarından şifreyi DEĞİŞTİRİN');
  console.log('  5. Sekreter randevuları yönetebilir, hasta kayıtları görebilir');
}

createSecretary()
  .catch((e) => {
    console.error('❌ Hata:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });