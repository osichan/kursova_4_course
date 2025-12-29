import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsEnum,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OccasionType } from '../../../common/types';

export class FilterBouquetsDto {
  @ApiProperty({
    required: false,
    description: 'Search by name or description (English or Ukrainian)',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({
    required: false,
    enum: OccasionType,
    description: 'Filter by occasion type',
  })
  @IsEnum(OccasionType)
  @IsOptional()
  occasion?: OccasionType;

  @ApiProperty({
    required: false,
    description: 'Filter by active status',
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiProperty({
    required: false,
    description: 'Filter by customizable status',
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isCustomizable?: boolean;

  @ApiProperty({
    required: false,
    description: 'Minimum base price',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum base price',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;
}
