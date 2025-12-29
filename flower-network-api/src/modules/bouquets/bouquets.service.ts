import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BouquetEntity } from '../../common/entities';
import { CreateBouquetDto, UpdateBouquetDto, FilterBouquetsDto } from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BouquetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBouquetDto): Promise<BouquetEntity> {
    const bouquet = await this.prisma.bouquet.create({
      data: {
        nameEn: dto.nameEn,
        nameUk: dto.nameUk,
        descriptionEn: dto.descriptionEn,
        descriptionUk: dto.descriptionUk,
        imageUrl: dto.imageUrl,
        basePrice: dto.basePrice,
        isCustomizable: dto.isCustomizable ?? false,
        occasion: dto.occasion ?? 'OTHER',
        isActive: dto.isActive ?? true,
        ...(dto.items && dto.items.length > 0
          ? {
              items: {
                create: dto.items.map((item) => ({
                  flowerId: item.flowerId,
                  quantity: item.quantity,
                })),
              },
            }
          : {}),
      },
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
    });

    return new BouquetEntity(bouquet);
  }

  async findAll(
    includeInactive = false,
    filters?: FilterBouquetsDto,
  ): Promise<BouquetEntity[]> {
    const where: Prisma.BouquetWhereInput = {};

    // Active filter
    if (!includeInactive) {
      where.isActive = true;
    }

    // Apply filters
    if (filters) {
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      if (filters.occasion) {
        where.occasion = filters.occasion;
      }

      if (filters.isCustomizable !== undefined) {
        where.isCustomizable = filters.isCustomizable;
      }

      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.basePrice = {};
        if (filters.minPrice !== undefined) {
          where.basePrice.gte = filters.minPrice;
        }
        if (filters.maxPrice !== undefined) {
          where.basePrice.lte = filters.maxPrice;
        }
      }

      // Search by name or description
      if (filters.search) {
        where.OR = [
          { nameEn: { contains: filters.search } },
          { nameUk: { contains: filters.search } },
          { descriptionEn: { contains: filters.search } },
          { descriptionUk: { contains: filters.search } },
        ];
      }
    }

    const bouquets = await this.prisma.bouquet.findMany({
      where,
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
      orderBy: { nameEn: 'asc' },
    });

    return bouquets.map((bouquet) => new BouquetEntity(bouquet));
  }

  async findOne(id: string): Promise<BouquetEntity> {
    const bouquet = await this.prisma.bouquet.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
    });

    if (!bouquet) throw new NotFoundException('Bouquet not found');

    return new BouquetEntity(bouquet);
  }

  async update(id: string, dto: UpdateBouquetDto): Promise<BouquetEntity> {
    const bouquet = await this.prisma.bouquet.update({
      where: { id },
      data: dto,
      include: {
        items: {
          include: {
            flower: true,
          },
        },
      },
    });

    return new BouquetEntity(bouquet);
  }

  async remove(id: string): Promise<BouquetEntity> {
    await this.prisma.bouquetItem.deleteMany({
      where: { bouquetId: id },
    });

    const bouquet = await this.prisma.bouquet.delete({
      where: { id },
    });

    return new BouquetEntity(bouquet);
  }

  async addFlower(
    bouquetId: string,
    flowerId: string,
    quantity: number,
  ): Promise<BouquetEntity> {
    await this.prisma.bouquetItem.create({
      data: {
        bouquetId,
        flowerId,
        quantity,
      },
    });

    return this.findOne(bouquetId);
  }

  async removeFlower(
    bouquetId: string,
    itemId: string,
  ): Promise<BouquetEntity> {
    await this.prisma.bouquetItem.delete({
      where: { id: itemId },
    });

    return this.findOne(bouquetId);
  }

  async updateFlowerQuantity(
    itemId: string,
    quantity: number,
  ): Promise<BouquetEntity> {
    const item = await this.prisma.bouquetItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    return this.findOne(item.bouquetId);
  }
}
