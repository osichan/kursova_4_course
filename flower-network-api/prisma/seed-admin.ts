import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@flower-network.com';
  const adminPassword = 'admin123'; // Измените на свой пароль!

  console.log('Creating admin user...');

  // Проверить существует ли админ
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`Admin already exists: ${adminEmail}`);
    return;
  }

  // Создать админа
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      passwordHash,
      fullName: 'System Administrator',
      phone: null,
      role: 'ADMIN',
      card: {
        create: {
          type: 'GOLD',
          bonusBalance: 0,
          discountPercent: 20,
          freeDelivery: true,
        },
      },
    },
  });

  console.log(`✓ Admin created successfully!`);
  console.log(`Email: ${admin.email}`);
  console.log(`Password: ${adminPassword}`);
  console.log(`Role: ${admin.role}`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
