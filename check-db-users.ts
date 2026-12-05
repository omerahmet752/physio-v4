import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    where: {
      email: {
        in: ['omerokcu2019@gmail.com', 'sekreter@eminesevdecelenk.com']
      }
    },
    select: { email: true, name: true, role: true, emailVerified: true }
  });
  console.log('Users found:', users);
}

main().finally(() => prisma.$disconnect());
