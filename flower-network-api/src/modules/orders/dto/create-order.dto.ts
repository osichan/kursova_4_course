import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OccasionType } from '../../../common/types';
import { CreateOrderItemDto } from './create-order-item.dto';

export class CreateOrderDto {
  @ApiProperty({ required: false, enum: OccasionType, default: 'OTHER' })
  @IsEnum(OccasionType)
  @IsOptional()
  occasion?: OccasionType;

  @ApiProperty({ description: 'ID опции доставки' })
  @IsString()
  deliveryOptionId!: string;

  @ApiProperty({ required: false, description: 'Адрес доставки (обязателен для курьерской доставки)' })
  @IsString()
  @IsOptional()
  deliveryAddress?: string;

  @ApiProperty({ required: false, description: 'ID опции упаковки' })
  @IsString()
  @IsOptional()
  packagingOptionId?: string;

  @ApiProperty({ required: false, minimum: 0, default: 0, description: 'Количество бонусов для использования' })
  @IsInt()
  @Min(0)
  @IsOptional()
  bonusToUse?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}

