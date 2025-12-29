import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ClientCardEntity } from '../../common/entities';
import { ERROR_MESSAGES } from '../../common';
import {
  UpdateClientCardDto,
  AddBonusDto,
  UseBonusDto,
  FilterClientCardsDto,
} from './dto';
import { NotificationsService } from '../notifications';
import { Prisma } from '@prisma/client';

@Injectable()
export class ClientCardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async list(filters?: FilterClientCardsDto): Promise<ClientCardEntity[]> {
    const where: Prisma.ClientCardWhereInput = {};

    // Apply filters
    if (filters) {
      if (filters.type) {
        where.type = filters.type;
      }

      if (filters.freeDelivery !== undefined) {
        where.freeDelivery = filters.freeDelivery;
      }

      if (
        filters.minBonusBalance !== undefined ||
        filters.maxBonusBalance !== undefined
      ) {
        where.bonusBalance = {};
        if (filters.minBonusBalance !== undefined) {
          where.bonusBalance.gte = filters.minBonusBalance;
        }
        if (filters.maxBonusBalance !== undefined) {
          where.bonusBalance.lte = filters.maxBonusBalance;
        }
      }

      if (
        filters.minDiscountPercent !== undefined ||
        filters.maxDiscountPercent !== undefined
      ) {
        where.discountPercent = {};
        if (filters.minDiscountPercent !== undefined) {
          where.discountPercent.gte = filters.minDiscountPercent;
        }
        if (filters.maxDiscountPercent !== undefined) {
          where.discountPercent.lte = filters.maxDiscountPercent;
        }
      }

      // Search by user email, fullName, or phone
      if (filters.search) {
        where.user = {
          OR: [
            { email: { contains: filters.search } },
            { fullName: { contains: filters.search } },
            { phone: { contains: filters.search } },
          ],
        };
      }
    }

    const clientCards = await this.prisma.clientCard.findMany({
      where,
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
      },
    });

    return clientCards.map((clientCard) => new ClientCardEntity(clientCard));
  }

  async getById(id: string): Promise<ClientCardEntity> {
    const clientCard = await this.prisma.clientCard.findUnique({
      where: { id },
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
        updatedAt: true,
      },
    });

    if (!clientCard)
      throw new NotFoundException(ERROR_MESSAGES.CLIENT_CARD_NOT_FOUND);

    return new ClientCardEntity(clientCard);
  }

  async getByUserId(userId: string): Promise<ClientCardEntity> {
    const clientCard = await this.prisma.clientCard.findUnique({
      where: { userId },
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
        updatedAt: true,
      },
    });

    if (!clientCard)
      throw new NotFoundException(ERROR_MESSAGES.CLIENT_CARD_NOT_FOUND);

    return new ClientCardEntity(clientCard);
  }

  async update(
    id: string,
    dto: UpdateClientCardDto,
  ): Promise<ClientCardEntity> {
    const clientCard = await this.prisma.clientCard.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
        updatedAt: true,
      },
    });
    return new ClientCardEntity(clientCard);
  }

  async addBonus(id: string, dto: AddBonusDto): Promise<ClientCardEntity> {
    const clientCard = await this.prisma.clientCard.findUnique({
      where: { id },
    });

    if (!clientCard)
      throw new NotFoundException(ERROR_MESSAGES.CLIENT_CARD_NOT_FOUND);

    const updated = await this.prisma.clientCard.update({
      where: { id },
      data: {
        bonusBalance: clientCard.bonusBalance + dto.amount,
      },
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
        updatedAt: true,
      },
    });

    await this.notificationsService.create({
      userId: clientCard.userId,
      type: 'BONUS_ADDED',
      titleEn: 'Bonus added',
      titleUk: 'Бонус додано',
      messageEn: `You received ${dto.amount} bonus. New balance: ${updated.bonusBalance}`,
      messageUk: `Ви отримали ${dto.amount} бонусів. Новий баланс: ${updated.bonusBalance}`,
    });

    return new ClientCardEntity(updated);
  }

  async useBonus(id: string, dto: UseBonusDto): Promise<ClientCardEntity> {
    const clientCard = await this.prisma.clientCard.findUnique({
      where: { id },
    });

    if (!clientCard)
      throw new NotFoundException(ERROR_MESSAGES.CLIENT_CARD_NOT_FOUND);

    if (clientCard.bonusBalance < dto.amount) {
      throw new BadRequestException('Insufficient bonus balance');
    }

    const updated = await this.prisma.clientCard.update({
      where: { id },
      data: {
        bonusBalance: clientCard.bonusBalance - dto.amount,
      },
      select: {
        id: true,
        type: true,
        bonusBalance: true,
        discountPercent: true,
        freeDelivery: true,
        updatedAt: true,
      },
    });

    return new ClientCardEntity(updated);
  }
}
