import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsEnum,
  IsOptional,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ClientCardType } from '../../../common/types';

export class FilterClientCardsDto {
  @ApiProperty({
    required: false,
    description: 'Search by user email, full name, or phone',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({
    required: false,
    enum: ClientCardType,
    description: 'Filter by card type',
  })
  @IsEnum(ClientCardType)
  @IsOptional()
  type?: ClientCardType;

  @ApiProperty({
    required: false,
    description: 'Filter by free delivery status',
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  freeDelivery?: boolean;

  @ApiProperty({
    required: false,
    description: 'Minimum bonus balance',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minBonusBalance?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum bonus balance',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  maxBonusBalance?: number;

  @ApiProperty({
    required: false,
    description: 'Minimum discount percent',
    minimum: 0,
    maximum: 100,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minDiscountPercent?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum discount percent',
    minimum: 0,
    maximum: 100,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  maxDiscountPercent?: number;
}
