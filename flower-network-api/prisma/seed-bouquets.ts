import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting to seed bouquets...');

  // Получить цветы из БД
  const flowers = await prisma.flower.findMany();

  if (flowers.length === 0) {
    console.error('No flowers found! Please run seed-flowers.ts first.');
    return;
  }

  // Найти конкретные цветы
  const redRose = flowers.find((f) => f.nameUk.includes('Червона троянда'));
  const whiteRose = flowers.find((f) => f.nameUk.includes('Біла троянда'));
  const pinkRose = flowers.find((f) => f.nameUk.includes('Рожева троянда'));
  const redTulip = flowers.find((f) => f.nameUk.includes('Червоний тюльпан'));
  const whiteLily = flowers.find((f) => f.nameUk.includes('Біла лілія'));
  const pinkLily = flowers.find((f) => f.nameUk.includes('Рожева лілія'));
  const whiteChrysanthemum = flowers.find((f) =>
    f.nameUk.includes('Біла хризантема'),
  );
  const pinkPeony = flowers.find((f) => f.nameUk.includes('Рожевий піон'));
  const orchid = flowers.find((f) => f.nameUk.includes('Орхідея'));

  const bouquets = [
    {
      nameEn: 'Romance',
      nameUk: 'Романтика',
      descriptionEn: 'Tender bouquet for expressing feelings',
      descriptionUk: 'Ніжний букет для вираження почуттів',
      basePrice: 50000,
      occasion: 'VALENTINES',
      items: [
        { flowerId: redRose?.id, quantity: 11 },
        { flowerId: whiteLily?.id, quantity: 3 },
      ],
    },
    {
      nameEn: 'Spring',
      nameUk: 'Весняний',
      descriptionEn: 'Bright spring bouquet of tulips',
      descriptionUk: 'Яскравий весняний букет з тюльпанів',
      basePrice: 35000,
      occasion: 'BIRTHDAY',
      items: [
        { flowerId: redTulip?.id, quantity: 15 },
        { flowerId: whiteChrysanthemum?.id, quantity: 5 },
      ],
    },
    {
      nameEn: 'Tenderness',
      nameUk: 'Ніжність',
      descriptionEn: 'Bouquet in pastel tones',
      descriptionUk: 'Букет у пастельних тонах',
      basePrice: 45000,
      occasion: 'BIRTHDAY',
      items: [
        { flowerId: pinkRose?.id, quantity: 7 },
        { flowerId: pinkLily?.id, quantity: 5 },
        { flowerId: whiteChrysanthemum?.id, quantity: 3 },
      ],
    },
    {
      nameEn: 'Elegance',
      nameUk: 'Елегантність',
      descriptionEn: 'Luxurious bouquet for a special occasion',
      descriptionUk: 'Розкішний букет для особливої нагоди',
      basePrice: 75000,
      occasion: 'WEDDING',
      items: [
        { flowerId: whiteRose?.id, quantity: 15 },
        { flowerId: whiteLily?.id, quantity: 7 },
        { flowerId: orchid?.id, quantity: 3 },
      ],
    },
    {
      nameEn: 'Peony Paradise',
      nameUk: 'Піоновий рай',
      descriptionEn: 'Bouquet of lush peonies',
      descriptionUk: 'Букет з пишних піонів',
      basePrice: 65000,
      occasion: 'WEDDING',
      items: [
        { flowerId: pinkPeony?.id, quantity: 9 },
        { flowerId: whiteRose?.id, quantity: 5 },
      ],
    },
    {
      nameEn: 'Classic',
      nameUk: 'Класика',
      descriptionEn: 'Classic bouquet of red roses',
      descriptionUk: 'Класичний букет з червоних троянд',
      basePrice: 40000,
      occasion: 'VALENTINES',
      items: [{ flowerId: redRose?.id, quantity: 25 }],
    },
    {
      nameEn: 'Snow White',
      nameUk: 'Білосніжний',
      descriptionEn: 'Bouquet in white tones',
      descriptionUk: 'Букет у білих тонах',
      basePrice: 55000,
      occasion: 'WEDDING',
      items: [
        { flowerId: whiteRose?.id, quantity: 10 },
        { flowerId: whiteLily?.id, quantity: 5 },
        { flowerId: whiteChrysanthemum?.id, quantity: 7 },
      ],
    },
    {
      nameEn: 'Joy Mix',
      nameUk: 'Мікс радості',
      descriptionEn: 'Bright colorful bouquet',
      descriptionUk: 'Яскравий різнокольоровий букет',
      basePrice: 42000,
      occasion: 'BIRTHDAY',
      items: [
        { flowerId: redRose?.id, quantity: 5 },
        { flowerId: pinkRose?.id, quantity: 5 },
        { flowerId: redTulip?.id, quantity: 7 },
      ],
    },
  ];

  for (const bouquetData of bouquets) {
    // Фильтруем элементы с валидными ID
    const validItems = bouquetData.items.filter((item) => item.flowerId);

    if (validItems.length === 0) {
      console.log(`⚠ Skipping "${bouquetData.nameUk}" - no valid flowers`);
      continue;
    }

    const bouquet = await prisma.bouquet.create({
      data: {
        nameEn: bouquetData.nameEn,
        nameUk: bouquetData.nameUk,
        descriptionEn: bouquetData.descriptionEn,
        descriptionUk: bouquetData.descriptionUk,
        basePrice: bouquetData.basePrice,
        occasion: bouquetData.occasion as any,
        isCustomizable: false,
        isActive: true,
        items: {
          create: validItems.map((item) => ({
            flowerId: item.flowerId!,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
    });

    console.log(
      `✓ Created: ${bouquet.nameUk} / ${bouquet.nameEn} (${bouquet.basePrice / 100}$, ${bouquet.items.length} видов цветов)`,
    );
  }

  console.log('\nDone! Created bouquets.');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
