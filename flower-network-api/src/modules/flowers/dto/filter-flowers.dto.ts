import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class FilterFlowersDto {
  @ApiProperty({
    required: false,
    description: 'Search by name (English or Ukrainian)',
  })
  @IsString()
  @IsOptional()
  search?: string;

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
    description: 'Filter by availability',
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  available?: boolean;

  @ApiProperty({
    required: false,
    description: 'Minimum price',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum price',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Minimum quantity',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  minQuantity?: number;

  @ApiProperty({
    required: false,
    description: 'Maximum quantity',
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  maxQuantity?: number;
}
