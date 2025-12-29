import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OccasionType } from '../../../common/types';
import { CreateBouquetItemDto } from './create-bouquet-item.dto';

export class CreateBouquetDto {
  @ApiProperty({ description: 'English name' })
  @IsString()
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  @IsString()
  nameUk!: string;

  @ApiProperty({ required: false, description: 'English description' })
  @IsString()
  @IsOptional()
  descriptionEn?: string;

  @ApiProperty({ required: false, description: 'Ukrainian description' })
  @IsString()
  @IsOptional()
  descriptionUk?: string;

  @ApiProperty({ required: false, description: 'Image URL' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ description: 'Base price', minimum: 0 })
  @IsInt()
  @Min(0)
  basePrice!: number;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isCustomizable?: boolean;

  @ApiProperty({ enum: OccasionType, default: OccasionType.OTHER })
  @IsEnum(OccasionType)
  @IsOptional()
  occasion?: OccasionType;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    type: [CreateBouquetItemDto],
    description: 'Bouquet composition (flowers)',
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBouquetItemDto)
  @IsOptional()
  items?: CreateBouquetItemDto[];
}
