import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to add bonus cards to existing users...');

  // Найти всех пользователей без карт
  const usersWithoutCards = await prisma.user.findMany({
    where: {
      card: null,
    },
  });

  console.log(`Found ${usersWithoutCards.length} users without cards`);

  // Создать карту для каждого пользователя
  for (const user of usersWithoutCards) {
    await prisma.clientCard.create({
      data: {
        userId: user.id,
        type: 'BONUS',
        bonusBalance: 0,
        discountPercent: 0,
        freeDelivery: false,
      },
    });
    console.log(`✓ Created bonus card for user: ${user.email}`);
  }

  console.log('Done!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
