import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const flowers = [
  { nameEn: 'Red Rose', nameUk: 'Червона троянда', price: 15000, quantity: 100, available: true },
  { nameEn: 'White Rose', nameUk: 'Біла троянда', price: 15000, quantity: 80, available: true },
  { nameEn: 'Pink Rose', nameUk: 'Рожева троянда', price: 15000, quantity: 90, available: true },
  { nameEn: 'Yellow Rose', nameUk: 'Жовта троянда', price: 14000, quantity: 70, available: true },
  { nameEn: 'Red Tulip', nameUk: 'Червоний тюльпан', price: 8000, quantity: 150, available: true },
  { nameEn: 'Yellow Tulip', nameUk: 'Жовтий тюльпан', price: 8000, quantity: 120, available: true },
  { nameEn: 'White Tulip', nameUk: 'Білий тюльпан', price: 8000, quantity: 100, available: true },
  { nameEn: 'Pink Tulip', nameUk: 'Рожевий тюльпан', price: 8500, quantity: 110, available: true },
  { nameEn: 'White Chrysanthemum', nameUk: 'Біла хризантема', price: 12000, quantity: 60, available: true },
  { nameEn: 'Yellow Chrysanthemum', nameUk: 'Жовта хризантема', price: 12000, quantity: 50, available: true },
  { nameEn: 'White Lily', nameUk: 'Біла лілія', price: 18000, quantity: 40, available: true },
  { nameEn: 'Pink Lily', nameUk: 'Рожева лілія', price: 18000, quantity: 35, available: true },
  { nameEn: 'Red Gerbera', nameUk: 'Червона гербера', price: 10000, quantity: 80, available: true },
  { nameEn: 'Orange Gerbera', nameUk: 'Помаранчева гербера', price: 10000, quantity: 75, available: true },
  { nameEn: 'Pink Peony', nameUk: 'Рожевий піон', price: 25000, quantity: 20, available: true },
  { nameEn: 'White Peony', nameUk: 'Білий піон', price: 25000, quantity: 15, available: true },
  { nameEn: 'Phalaenopsis Orchid', nameUk: 'Орхідея фаленопсис', price: 35000, quantity: 10, available: true },
  { nameEn: 'Blue Hydrangea', nameUk: 'Блакитна гортензія', price: 22000, quantity: 25, available: true },
  { nameEn: 'White Eustoma', nameUk: 'Біла еустома', price: 16000, quantity: 30, available: true },
  { nameEn: 'Mixed Alstroemeria', nameUk: 'Альстромерія мікс', price: 13000, quantity: 45, available: true },
];

async function main() {
  console.log('Starting to seed flowers...');

  for (const flower of flowers) {
    const created = await prisma.flower.create({
      data: flower,
    });
    console.log(`✓ Created: ${created.nameUk} / ${created.nameEn} (${created.price / 100}$)`);
  }

  console.log('\nDone! Created 20 flowers.');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
