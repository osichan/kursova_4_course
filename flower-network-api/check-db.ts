import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Checking database...\n');

  const flowerCount = await prisma.flower.count();
  console.log(`Flowers count: ${flowerCount}`);

  if (flowerCount > 0) {
    const flowers = await prisma.flower.findMany({ take: 3 });
    console.log('\nFirst 3 flowers:');
    flowers.forEach((f) => {
      console.log(`- ID: ${f.id}`);
      console.log(`  Name: ${f.name}`);
      console.log(`  Price: ${f.price}`);
    });
  } else {
    console.log('\n⚠️ No flowers found! Run: npx ts-node prisma/seed-flowers.ts');
  }

  const bouquetCount = await prisma.bouquet.count();
  console.log(`\nBouquets count: ${bouquetCount}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
