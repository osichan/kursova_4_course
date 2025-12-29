import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FlowerEntity } from '../../common/entities';
import { CreateFlowerDto, UpdateFlowerDto, FilterFlowersDto } from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class FlowersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFlowerDto): Promise<FlowerEntity> {
    const flower = await this.prisma.flower.create({
      data: {
        nameEn: dto.nameEn,
        nameUk: dto.nameUk,
        price: dto.price,
        quantity: dto.quantity ?? 0,
        available: dto.available ?? true,
        isActive: dto.isActive ?? true,
      },
    });

    return new FlowerEntity(flower);
  }

  async findAll(
    includeInactive = false,
    filters?: FilterFlowersDto,
  ): Promise<FlowerEntity[]> {
    const where: Prisma.FlowerWhereInput = {};

    // Active filter
    if (!includeInactive) {
      where.isActive = true;
    }

    // Apply filters
    if (filters) {
      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive;
      }

      if (filters.available !== undefined) {
        where.available = filters.available;
      }

      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.price = {};
        if (filters.minPrice !== undefined) {
          where.price.gte = filters.minPrice;
        }
        if (filters.maxPrice !== undefined) {
          where.price.lte = filters.maxPrice;
        }
      }

      if (
        filters.minQuantity !== undefined ||
        filters.maxQuantity !== undefined
      ) {
        where.quantity = {};
        if (filters.minQuantity !== undefined) {
          where.quantity.gte = filters.minQuantity;
        }
        if (filters.maxQuantity !== undefined) {
          where.quantity.lte = filters.maxQuantity;
        }
      }

      // Search by name
      if (filters.search) {
        where.OR = [
          { nameEn: { contains: filters.search } },
          { nameUk: { contains: filters.search } },
        ];
      }
    }

    const flowers = await this.prisma.flower.findMany({
      where,
      orderBy: { nameEn: 'asc' },
    });

    return flowers.map((flower) => new FlowerEntity(flower));
  }

  async findOne(id: string): Promise<FlowerEntity> {
    const flower = await this.prisma.flower.findUnique({
      where: { id },
    });

    if (!flower) throw new NotFoundException('Flower not found');

    return new FlowerEntity(flower);
  }

  async update(id: string, dto: UpdateFlowerDto): Promise<FlowerEntity> {
    const flower = await this.prisma.flower.update({
      where: { id },
      data: dto,
    });

    return new FlowerEntity(flower);
  }

  async remove(id: string): Promise<FlowerEntity> {
    const flower = await this.prisma.flower.delete({
      where: { id },
    });

    return new FlowerEntity(flower);
  }
}
