import { PrismaClient, DeliveryType } from '@prisma/client';

const prisma = new PrismaClient();

const deliveryOptions = [
  {
    type: DeliveryType.COURIER,
    nameEn: 'City Courier Delivery',
    nameUk: 'Кур\'єрська доставка по місту',
    price: 50000, // 500 грн
    estimatedMinutes: 60,
    isActive: true,
  },
  {
    type: DeliveryType.COURIER,
    nameEn: 'Express Delivery',
    nameUk: 'Експрес доставка',
    price: 80000, // 800 грн
    estimatedMinutes: 30,
    isActive: true,
  },
  {
    type: DeliveryType.COURIER,
    nameEn: 'Suburban Delivery',
    nameUk: 'Доставка в передмістя',
    price: 100000, // 1000 грн
    estimatedMinutes: 120,
    isActive: true,
  },
  {
    type: DeliveryType.COURIER,
    nameEn: 'Standard Delivery',
    nameUk: 'Стандартна доставка',
    price: 40000, // 400 грн
    estimatedMinutes: 90,
    isActive: true,
  },
  {
    type: DeliveryType.PICKUP,
    nameEn: 'Store Pickup',
    nameUk: 'Самовивіз з магазину',
    price: 0,
    estimatedMinutes: 0,
    isActive: true,
  },
  {
    type: DeliveryType.PICKUP,
    nameEn: 'Pickup Point',
    nameUk: 'Самовивіз з пункту видачі',
    price: 0,
    estimatedMinutes: 0,
    isActive: true,
  },
];

async function main() {
  console.log('Starting to seed delivery options...');

  for (const option of deliveryOptions) {
    const created = await prisma.deliveryOption.create({
      data: option,
    });
    console.log(
      `✓ Created: ${created.nameUk} / ${created.nameEn} (${created.type}, ${created.price / 100}$, ${created.estimatedMinutes} мин)`,
    );
  }

  console.log(`\nDone! Created ${deliveryOptions.length} delivery options.`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });









