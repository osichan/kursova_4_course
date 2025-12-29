import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const bouquets = await prisma.bouquet.findMany({
    orderBy: { name: 'asc' },
  });

  console.log('\n=== Букеты в БД ===\n');
  bouquets.forEach((bouquet) => {
    console.log(`ID: ${bouquet.id}`);
    console.log(`Name: ${bouquet.name}`);
    console.log(`Price: ${bouquet.basePrice / 100}$`);
    console.log(`Active: ${bouquet.isActive}`);
    console.log('---');
  });

  console.log(`\nВсего: ${bouquets.length} букетов`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
