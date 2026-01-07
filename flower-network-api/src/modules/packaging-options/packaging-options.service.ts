import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PackagingOptionEntity } from '../../common/entities';
import { CreatePackagingOptionDto, UpdatePackagingOptionDto } from './dto';

@Injectable()
export class PackagingOptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePackagingOptionDto): Promise<PackagingOptionEntity> {
    const packagingOption = await this.prisma.packagingOption.create({
      data: {
        nameEn: dto.nameEn,
        nameUk: dto.nameUk,
        price: dto.price,
        isActive: dto.isActive ?? true,
      },
    });

    return new PackagingOptionEntity(packagingOption);
  }

  async findAll(): Promise<PackagingOptionEntity[]> {
    const packagingOptions = await this.prisma.packagingOption.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
    });

    return packagingOptions.map(
      (option) => new PackagingOptionEntity(option),
    );
  }

  async findOne(id: string): Promise<PackagingOptionEntity> {
    const packagingOption = await this.prisma.packagingOption.findUnique({
      where: { id },
    });

    if (!packagingOption)
      throw new NotFoundException('Packaging option not found');

    return new PackagingOptionEntity(packagingOption);
  }

  async update(
    id: string,
    dto: UpdatePackagingOptionDto,
  ): Promise<PackagingOptionEntity> {
    const packagingOption = await this.prisma.packagingOption.update({
      where: { id },
      data: dto,
    });

    return new PackagingOptionEntity(packagingOption);
  }

  async remove(id: string): Promise<PackagingOptionEntity> {
    const packagingOption = await this.prisma.packagingOption.delete({
      where: { id },
    });

    return new PackagingOptionEntity(packagingOption);
  }
}









