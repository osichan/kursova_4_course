import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderEntity, OrderItemEntity } from '../../common/entities';
import { CreateOrderDto, UpdateOrderDto } from './dto';
import { NotificationsService } from '../notifications';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateOrderDto): Promise<OrderEntity> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const deliveryOption = await this.prisma.deliveryOption.findUnique({
      where: { id: dto.deliveryOptionId },
    });
    if (!deliveryOption || !deliveryOption.isActive) {
      throw new NotFoundException('Delivery option not found or inactive');
    }

    if (
      deliveryOption.type === 'COURIER' &&
      (!dto.deliveryAddress || dto.deliveryAddress.trim().length === 0)
    ) {
      throw new BadRequestException(
        'Delivery address is required for courier delivery',
      );
    }

    let packagingPrice = 0;
    if (dto.packagingOptionId) {
      const packagingOption = await this.prisma.packagingOption.findUnique({
        where: { id: dto.packagingOptionId },
      });
      if (!packagingOption || !packagingOption.isActive) {
        throw new NotFoundException('Packaging option not found or inactive');
      }
      packagingPrice = packagingOption.price;
    }

    let subtotal = 0;
    const orderItems: Array<{
      bouquet?: { connect: { id: string } };
      flower?: { connect: { id: string } };
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      customization?: any;
    }> = [];

    // Собираем все цветы, которые нужно проверить и уменьшить
    const flowersToUpdate = new Map<
      string,
      { currentQuantity: number; neededQuantity: number }
    >();

    for (const item of dto.items) {
      // Проверка, что указан либо bouquetId, либо flowerId
      if (!item.bouquetId && !item.flowerId) {
        throw new BadRequestException(
          'Either bouquetId or flowerId must be specified',
        );
      }

      if (item.bouquetId && item.flowerId) {
        throw new BadRequestException(
          'Cannot specify both bouquetId and flowerId',
        );
      }

      // Заказ отдельного цветка
      if (item.flowerId) {
        const flower = await this.prisma.flower.findUnique({
          where: { id: item.flowerId },
        });

        if (!flower || !flower.isActive || !flower.available) {
          throw new NotFoundException(
            `Flower with id ${item.flowerId} not found, inactive, or not available`,
          );
        }

        const totalNeeded = item.quantity;
        if (flower.quantity < totalNeeded) {
          throw new BadRequestException(
            `Insufficient quantity for flower ${flower.nameEn}. Available: ${flower.quantity}, requested: ${totalNeeded}`,
          );
        }

        // Сохраняем информацию для обновления количества
        const existing = flowersToUpdate.get(flower.id);
        if (existing) {
          existing.neededQuantity += totalNeeded;
        } else {
          flowersToUpdate.set(flower.id, {
            currentQuantity: flower.quantity,
            neededQuantity: totalNeeded,
          });
        }

        const lineTotal = flower.price * item.quantity;
        subtotal += lineTotal;

        orderItems.push({
          flower: { connect: { id: item.flowerId } },
          quantity: item.quantity,
          unitPrice: flower.price,
          lineTotal,
        });
      } else if (item.bouquetId) {
        // Заказ букета
        const bouquet = await this.prisma.bouquet.findUnique({
          where: { id: item.bouquetId },
          include: {
            items: {
              include: {
                flower: true,
              },
            },
          },
        });

        if (!bouquet || !bouquet.isActive) {
          throw new NotFoundException(
            `Bouquet with id ${item.bouquetId} not found or inactive`,
          );
        }

        // Проверка доступности всех цветов для букета
        for (const bouquetItem of bouquet.items) {
          const flower = bouquetItem.flower;
          if (!flower.isActive || !flower.available) {
            throw new BadRequestException(
              `Flower ${flower.nameEn} in bouquet is not active or not available`,
            );
          }

          const totalNeeded = bouquetItem.quantity * item.quantity;
          if (flower.quantity < totalNeeded) {
            throw new BadRequestException(
              `Insufficient quantity for flower ${flower.nameEn} in bouquet. Available: ${flower.quantity}, needed: ${totalNeeded}`,
            );
          }

          // Сохраняем информацию для обновления количества
          const existing = flowersToUpdate.get(flower.id);
          if (existing) {
            existing.neededQuantity += totalNeeded;
          } else {
            flowersToUpdate.set(flower.id, {
              currentQuantity: flower.quantity,
              neededQuantity: totalNeeded,
            });
          }
        }

        // Валидация кастомизации
        if (item.additions && item.additions.length > 0) {
          if (!bouquet.isCustomizable) {
            throw new BadRequestException(
              `Bouquet with id ${item.bouquetId} is not customizable`,
            );
          }

          // Проверка существования и доступности всех цветов для добавок
          const flowerIds = item.additions.map((addition) => addition.flowerId);
          const uniqueFlowerIds = [...new Set(flowerIds)];

          if (uniqueFlowerIds.length !== flowerIds.length) {
            throw new BadRequestException(
              'Duplicate flower IDs in additions are not allowed',
            );
          }

          const additionFlowers = await this.prisma.flower.findMany({
            where: {
              id: { in: uniqueFlowerIds },
            },
          });

          if (additionFlowers.length !== uniqueFlowerIds.length) {
            const foundIds = additionFlowers.map((f) => f.id);
            const missingIds = uniqueFlowerIds.filter(
              (id) => !foundIds.includes(id),
            );
            throw new NotFoundException(
              `Flowers not found: ${missingIds.join(', ')}`,
            );
          }

          // Проверка доступности цветов для добавок
          for (const addition of item.additions) {
            const flower = additionFlowers.find(
              (f) => f.id === addition.flowerId,
            );
            if (!flower) {
              throw new NotFoundException(
                `Flower with id ${addition.flowerId} not found`,
              );
            }

            if (!flower.isActive || !flower.available) {
              throw new BadRequestException(
                `Flower with id ${flower.id} is not active or not available`,
              );
            }

            const totalNeeded = addition.quantity * item.quantity;
            if (flower.quantity < totalNeeded) {
              throw new BadRequestException(
                `Insufficient quantity for flower ${flower.nameEn} in additions. Available: ${flower.quantity}, needed: ${totalNeeded}`,
              );
            }

            // Сохраняем информацию для обновления количества
            const existing = flowersToUpdate.get(flower.id);
            if (existing) {
              existing.neededQuantity += totalNeeded;
            } else {
              flowersToUpdate.set(flower.id, {
                currentQuantity: flower.quantity,
                neededQuantity: totalNeeded,
              });
            }
          }

          // Расчет стоимости добавок
          let additionsTotal = 0;
          for (const addition of item.additions) {
            const flower = additionFlowers.find(
              (f) => f.id === addition.flowerId,
            );
            if (!flower) continue;
            additionsTotal += flower.price * addition.quantity;
          }

          // Цена за единицу = базовая цена букета + стоимость всех добавок
          const unitPrice = bouquet.basePrice + additionsTotal;
          const lineTotal = unitPrice * item.quantity;
          subtotal += lineTotal;

          orderItems.push({
            bouquet: { connect: { id: item.bouquetId } },
            quantity: item.quantity,
            unitPrice,
            lineTotal,
            customization: {
              additions: item.additions.map((addition) => ({
                flowerId: addition.flowerId,
                quantity: addition.quantity,
              })),
            },
          });
        } else {
          // Обычный букет без кастомизации
          const lineTotal = bouquet.basePrice * item.quantity;
          subtotal += lineTotal;

          orderItems.push({
            bouquet: { connect: { id: item.bouquetId } },
            quantity: item.quantity,
            unitPrice: bouquet.basePrice,
            lineTotal,
          });
        }
      }
    }

    const userCard = await this.prisma.clientCard.findUnique({
      where: { userId },
    });

    if (!userCard) {
      throw new NotFoundException('User card not found');
    }

    const discountTotal = Math.floor(
      (subtotal * userCard.discountPercent) / 100,
    );

    const bonusToUse = dto.bonusToUse ?? 0;
    const bonusUsed = Math.min(bonusToUse, userCard.bonusBalance);

    if (bonusToUse > userCard.bonusBalance) {
      throw new BadRequestException(
        `Insufficient bonus balance. Available: ${userCard.bonusBalance}, requested: ${bonusToUse}`,
      );
    }

    const deliveryFee = userCard.freeDelivery ? 0 : deliveryOption.price;
    const total =
      subtotal - discountTotal + deliveryFee + packagingPrice - bonusUsed;

    const bonusEarned = Math.floor(subtotal * 0.01);

    const order = await this.prisma.$transaction(async (tx) => {
      // Уменьшаем количество цветов
      for (const [flowerId, data] of flowersToUpdate.entries()) {
        await tx.flower.update({
          where: { id: flowerId },
          data: {
            quantity: {
              decrement: data.neededQuantity,
            },
          },
        });
      }

      // Проверяем и деактивируем букеты, если не хватает цветов
      await this.checkAndDeactivateBouquets(tx);

      // Обновляем бонусный баланс
      await tx.clientCard.update({
        where: { userId },
        data: {
          bonusBalance: userCard.bonusBalance - bonusUsed + bonusEarned,
        },
      });

      return tx.order.create({
        data: {
          userId,
          status: 'CREATED',
          occasion: dto.occasion ?? 'OTHER',
          deliveryType: deliveryOption.type,
          deliveryAddress: dto.deliveryAddress?.trim() || null,
          packagingOptionId: dto.packagingOptionId || null,
          subtotal,
          discountTotal,
          deliveryFee,
          total,
          bonusEarned,
          bonusUsed,
          comment: dto.comment?.trim() || null,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              bouquet: true,
              flower: true,
            } as any,
          },
          packagingOption: true,
        },
      });
    });

    await this.notificationsService.create({
      userId,
      type: 'ORDER_STATUS_CHANGED',
      titleEn: 'Order created',
      titleUk: 'Замовлення створено',
      messageEn: `Your order #${order.id.substring(0, 8)} has been created. Total: ${order.total / 100}$`,
      messageUk: `Ваше замовлення #${order.id.substring(0, 8)} створено. Сума: ${order.total / 100}$`,
    });

    return new OrderEntity({
      ...order,
      items: order.items.map((item) => new OrderItemEntity(item as any)),
    });
  }

  async findAll(): Promise<OrderEntity[]> {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            bouquet: true,
            flower: true,
          },
        },
        packagingOption: true,
      },
    });

    return orders.map(
      (order) =>
        new OrderEntity({
          ...order,
          items: order.items.map((item) => new OrderItemEntity(item as any)),
        }),
    );
  }

  async findByUser(userId: string): Promise<OrderEntity[]> {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            bouquet: true,
            flower: true,
          },
        },
        packagingOption: true,
      },
    });

    return orders.map(
      (order) =>
        new OrderEntity({
          ...order,
          items: order.items.map((item) => new OrderItemEntity(item as any)),
        }),
    );
  }

  async findOne(id: string): Promise<OrderEntity> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            bouquet: true,
            flower: true,
          },
        },
        packagingOption: true,
      },
    });

    if (!order) throw new NotFoundException('Order not found');

    return new OrderEntity({
      ...order,
      items: order.items.map((item) => new OrderItemEntity(item as any)),
    });
  }

  async update(id: string, dto: UpdateOrderDto): Promise<OrderEntity> {
    const oldOrder = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!oldOrder) {
      throw new NotFoundException('Order not found');
    }

    const order = await this.prisma.order.update({
      where: { id },
      data: dto,
      include: {
        items: {
          include: {
            bouquet: true,
            flower: true,
          },
        },
        packagingOption: true,
      },
    });

    if (dto.status && dto.status !== oldOrder.status) {
      await this.notificationsService.create({
        userId: order.userId,
        type: 'ORDER_STATUS_CHANGED',
        titleEn: 'Order status updated',
        titleUk: 'Статус замовлення оновлено',
        messageEn: `Your order #${order.id.substring(0, 8)} status changed to ${dto.status}`,
        messageUk: `Статус вашого замовлення #${order.id.substring(0, 8)} змінено на ${dto.status}`,
      });
    }

    return new OrderEntity({
      ...order,
      items: order.items.map((item) => new OrderItemEntity(item as any)),
    });
  }

  async remove(id: string): Promise<OrderEntity> {
    const order = await this.prisma.order.delete({
      where: { id },
      include: {
        items: {
          include: {
            bouquet: true,
            flower: true,
          },
        },
        packagingOption: true,
      },
    });

    return new OrderEntity({
      ...order,
      items: order.items.map((item) => new OrderItemEntity(item as any)),
    });
  }

  /**
   * Проверяет все букеты и деактивирует те, для которых не хватает цветов
   */
  private async checkAndDeactivateBouquets(
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    const bouquets = await tx.bouquet.findMany({
      where: { isActive: true },
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
    });

    const bouquetsToDeactivate: string[] = [];

    for (const bouquet of bouquets) {
      let hasInsufficientFlowers = false;

      for (const bouquetItem of bouquet.items) {
        const flower = bouquetItem.flower;
        // Проверяем, достаточно ли цветов для хотя бы одного букета
        if (
          !flower.isActive ||
          !flower.available ||
          flower.quantity < bouquetItem.quantity
        ) {
          hasInsufficientFlowers = true;
          break;
        }
      }

      if (hasInsufficientFlowers) {
        bouquetsToDeactivate.push(bouquet.id);
      }
    }

    if (bouquetsToDeactivate.length > 0) {
      await tx.bouquet.updateMany({
        where: {
          id: { in: bouquetsToDeactivate },
        },
        data: {
          isActive: false,
        },
      });
    }
  }
}
