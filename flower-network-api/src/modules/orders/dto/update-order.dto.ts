import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  IsEnum,
  Min,
} from 'class-validator';
import { OrderStatus, OccasionType, DeliveryType } from '../../../common/types';

export class UpdateOrderDto {
  @ApiProperty({ required: false, enum: OrderStatus })
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @ApiProperty({ required: false, enum: OccasionType })
  @IsEnum(OccasionType)
  @IsOptional()
  occasion?: OccasionType;

  @ApiProperty({ required: false, enum: DeliveryType })
  @IsEnum(DeliveryType)
  @IsOptional()
  deliveryType?: DeliveryType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deliveryAddress?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  packagingOptionId?: string;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  subtotal?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  discountTotal?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  deliveryFee?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  total?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  bonusEarned?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  bonusUsed?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}









