import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const deliveryOptions = await prisma.deliveryOption.findMany({
    orderBy: { name: 'asc' },
  });

  console.log('\n=== Опции доставки в БД ===\n');
  deliveryOptions.forEach((option) => {
    console.log(`ID: ${option.id}`);
    console.log(`Name: ${option.name}`);
    console.log(`Type: ${option.type}`);
    console.log(`Price: ${option.price / 100}$`);
    console.log(`Active: ${option.isActive}`);
    console.log('---');
  });

  console.log(`\nВсего: ${deliveryOptions.length} опций доставки`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
