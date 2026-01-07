import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DeliveryOptionEntity } from '../../common/entities';
import { CreateDeliveryOptionDto, UpdateDeliveryOptionDto } from './dto';

@Injectable()
export class DeliveryOptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateDeliveryOptionDto,
  ): Promise<DeliveryOptionEntity> {
    const deliveryOption = await this.prisma.deliveryOption.create({
      data: {
        type: dto.type,
        nameEn: dto.nameEn,
        nameUk: dto.nameUk,
        price: dto.price,
        estimatedMinutes: dto.estimatedMinutes,
        isActive: dto.isActive ?? true,
      },
    });

    return new DeliveryOptionEntity(deliveryOption);
  }

  async findAll(): Promise<DeliveryOptionEntity[]> {
    const deliveryOptions = await this.prisma.deliveryOption.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
    });

    return deliveryOptions.map(
      (option) => new DeliveryOptionEntity(option),
    );
  }

  async findOne(id: string): Promise<DeliveryOptionEntity> {
    const deliveryOption = await this.prisma.deliveryOption.findUnique({
      where: { id },
    });

    if (!deliveryOption)
      throw new NotFoundException('Delivery option not found');

    return new DeliveryOptionEntity(deliveryOption);
  }

  async update(
    id: string,
    dto: UpdateDeliveryOptionDto,
  ): Promise<DeliveryOptionEntity> {
    const deliveryOption = await this.prisma.deliveryOption.update({
      where: { id },
      data: dto,
    });

    return new DeliveryOptionEntity(deliveryOption);
  }

  async remove(id: string): Promise<DeliveryOptionEntity> {
    const deliveryOption = await this.prisma.deliveryOption.delete({
      where: { id },
    });

    return new DeliveryOptionEntity(deliveryOption);
  }
}









