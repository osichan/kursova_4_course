import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus, OccasionType, DeliveryType } from '../types';
import { OrderItemEntity } from './order-item.entity';
import { PackagingOptionEntity } from './packaging-option.entity';

export class OrderEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty({ enum: OrderStatus })
  status!: OrderStatus;

  @ApiProperty({ enum: OccasionType })
  occasion!: OccasionType;

  @ApiProperty({ enum: DeliveryType })
  deliveryType!: DeliveryType;

  @ApiProperty({ required: false, nullable: true })
  deliveryAddress?: string | null;

  @ApiProperty({ required: false, nullable: true })
  packagingOptionId?: string | null;

  @ApiProperty()
  subtotal!: number;

  @ApiProperty()
  discountTotal!: number;

  @ApiProperty()
  deliveryFee!: number;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  bonusEarned!: number;

  @ApiProperty()
  bonusUsed!: number;

  @ApiProperty({ required: false, nullable: true })
  comment?: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  @ApiProperty({ required: false, type: () => [OrderItemEntity] })
  items?: OrderItemEntity[];

  @ApiProperty({ required: false, type: () => PackagingOptionEntity })
  packagingOption?: PackagingOptionEntity | null;

  constructor(partial: Partial<OrderEntity>) {
    Object.assign(this, partial);
  }
}








