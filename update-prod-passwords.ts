import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_URL }
  }
});

async function main() {
  const password = 'TempPass123!';
  const hashed = await hash(password, 12);
  
  await prisma.user.updateMany({
    where: {
      email: { in: ['omerokcu2019@gmail.com', 'sekreter@eminesevdecelenk.com'] }
    },
    data: { password: hashed }
  });
  
  const users = await prisma.user.findMany({
    where: { email: { in: ['omerokcu2019@gmail.com', 'sekreter@eminesevdecelenk.com'] } },
    select: { email: true, role: true }
  });
  console.log('Updated users:', users.map(u => u.email + ' (' + u.role + ')').join(', '));
}

main().finally(() => prisma.$disconnect());
