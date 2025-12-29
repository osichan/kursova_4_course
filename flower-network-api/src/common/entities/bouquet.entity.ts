import { ApiProperty } from '@nestjs/swagger';
import { OccasionType } from '../types';
import { BouquetItemEntity } from './bouquet-item.entity';

export class BouquetEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty({ description: 'English name' })
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  nameUk!: string;

  @ApiProperty({ required: false, nullable: true, description: 'English description' })
  descriptionEn?: string | null;

  @ApiProperty({ required: false, nullable: true, description: 'Ukrainian description' })
  descriptionUk?: string | null;

  @ApiProperty({ required: false, nullable: true })
  imageUrl?: string | null;

  @ApiProperty()
  basePrice!: number;

  @ApiProperty()
  isCustomizable!: boolean;

  @ApiProperty({ enum: OccasionType })
  occasion!: OccasionType;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty({ required: false, type: () => [BouquetItemEntity] })
  items?: BouquetItemEntity[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  constructor(partial: Partial<BouquetEntity>) {
    Object.assign(this, partial);
  }
}
