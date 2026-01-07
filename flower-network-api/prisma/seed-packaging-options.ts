import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const packagingOptions = [
  { nameEn: 'Standard Wrapping', nameUk: 'Стандартна упаковка', price: 20000, isActive: true }, // 200 грн
  { nameEn: 'Gift Box', nameUk: 'Подарункова коробка', price: 35000, isActive: true }, // 350 грн
  { nameEn: 'Premium Box', nameUk: 'Коробка преміум', price: 50000, isActive: true }, // 500 грн
  { nameEn: 'Transparent Film', nameUk: 'Прозора плівка', price: 10000, isActive: true }, // 100 грн
  { nameEn: 'Kraft Paper', nameUk: 'Крафтовий папір', price: 15000, isActive: true }, // 150 грн
  { nameEn: 'Gift Bag', nameUk: 'Подарунковий пакет', price: 25000, isActive: true }, // 250 грн
  { nameEn: 'Box with Ribbon', nameUk: 'Коробка зі стрічкою', price: 30000, isActive: true }, // 300 грн
  { nameEn: 'Eco-Wrapping', nameUk: 'Еко-упаковка', price: 18000, isActive: true }, // 180 грн
];

async function main() {
  console.log('Starting to seed packaging options...');

  for (const option of packagingOptions) {
    const created = await prisma.packagingOption.create({
      data: option,
    });
    console.log(
      `✓ Created: ${created.nameUk} / ${created.nameEn} (${created.price / 100}$)`,
    );
  }

  console.log(`\nDone! Created ${packagingOptions.length} packaging options.`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });









