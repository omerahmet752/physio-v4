#!/usr/bin/env npx tsx
/**
 * Admin User Creation Script
 * Run with: npx tsx scripts/create-admin.ts
 *
 * Creates a secure admin user with a cryptographically random password.
 * The password is displayed ONCE in the console - save it immediately.
 * NEVER commit this script output or share the password.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@eminesevdecelenk.com';

  // Generate a secure random password (24 chars, URL-safe)
  const password = crypto.randomBytes(18).toString('base64url');

  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║  ADMIN USER CREATION                                           ║');
  console.log('╠════════════════════════════════════════════════════════════════╣');
  console.log(`║  Email: ${email.padEnd(55)} ║`);
  console.log(`║  Password: ${password.padEnd(50)} ║`);
  console.log('╠════════════════════════════════════════════════════════════════╣');
  console.log('║  IMPORTANT: Save this password NOW. It will NOT be shown again. ║');
  console.log('║  Share via secure channel (password manager, encrypted msg).   ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log('\n⚠️  User already exists. Updating password and role...');
    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        role: 'ADMIN',
        name: existing.name || 'Admin',
      },
    });
    console.log('✅ Password updated and role set to ADMIN');
  } else {
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: 'Admin',
        role: 'ADMIN',
      },
    });
    console.log('✅ Admin user created successfully');
  }

  console.log('\n📋 Next Steps:');
  console.log('  1. Go to https://physio-v2.vercel.app/giris');
  console.log('  2. Sign in with the email and password above');
  console.log('  3. Access admin panel at https://physio-v2.vercel.app/panel/admin');
  console.log('  4. IMMEDIATELY change password in Profile settings');
  console.log('  5. Create secretary accounts from Admin Panel → Kullanıcılar');
}

createAdmin()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });