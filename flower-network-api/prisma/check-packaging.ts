import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const packagingOptions = await prisma.packagingOption.findMany({
    orderBy: { name: 'asc' },
  });

  console.log('\n=== Packaging Options в БД ===\n');
  packagingOptions.forEach((option) => {
    console.log(`ID: ${option.id}`);
    console.log(`Name: ${option.name}`);
    console.log(`Price: ${option.price / 100}$`);
    console.log(`Active: ${option.isActive}`);
    console.log('---');
  });

  console.log(`\nВсего: ${packagingOptions.length} packaging options`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
