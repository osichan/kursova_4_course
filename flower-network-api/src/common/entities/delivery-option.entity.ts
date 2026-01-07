import { ApiProperty } from '@nestjs/swagger';
import { DeliveryType } from '../types';

export class DeliveryOptionEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: DeliveryType })
  type!: DeliveryType;

  @ApiProperty({ description: 'English name' })
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  nameUk!: string;

  @ApiProperty()
  price!: number;

  @ApiProperty()
  estimatedMinutes!: number;

  @ApiProperty()
  isActive!: boolean;

  constructor(partial: Partial<DeliveryOptionEntity>) {
    Object.assign(this, partial);
  }
}








