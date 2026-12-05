import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_URL }
  }
});

async function main() {
  const users = await prisma.user.findMany({
    where: { email: { in: ['omerokcu2019@gmail.com', 'sekreter@eminesevdecelenk.com'] } },
    select: { email: true, password: true, role: true }
  });
  
  for (const user of users) {
    console.log(`${user.email} (${user.role}): ${user.password ? 'has password' : 'NO PASSWORD'}`);
    if (user.password) {
      const test = await bcrypt.compare('TempPass123!', user.password);
      console.log(`  bcrypt compare 'TempPass123!': ${test}`);
    }
  }
}

main().finally(() => prisma.$disconnect());
