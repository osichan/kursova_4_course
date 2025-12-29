import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Укажите email пользователя которого хотите сделать админом
  const userEmail = process.argv[2];

  if (!userEmail) {
    console.error('❌ Please provide user email as argument');
    console.log('Usage: npx ts-node prisma/promote-to-admin.ts user@example.com');
    process.exit(1);
  }

  console.log(`Promoting user ${userEmail} to admin...`);

  const user = await prisma.user.findUnique({
    where: { email: userEmail },
  });

  if (!user) {
    console.error(`❌ User not found: ${userEmail}`);
    process.exit(1);
  }

  if (user.role === 'ADMIN') {
    console.log(`✓ User ${userEmail} is already an admin`);
    return;
  }

  await prisma.user.update({
    where: { email: userEmail },
    data: { role: 'ADMIN' },
  });

  console.log(`✓ User ${userEmail} promoted to ADMIN successfully!`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
