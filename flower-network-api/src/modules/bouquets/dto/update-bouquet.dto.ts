import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsEnum,
  IsOptional,
  Min,
} from 'class-validator';
import { OccasionType } from '../../../common/types';

export class UpdateBouquetDto {
  @ApiProperty({ required: false, description: 'English name' })
  @IsString()
  @IsOptional()
  nameEn?: string;

  @ApiProperty({ required: false, description: 'Ukrainian name' })
  @IsString()
  @IsOptional()
  nameUk?: string;

  @ApiProperty({ required: false, description: 'English description' })
  @IsString()
  @IsOptional()
  descriptionEn?: string;

  @ApiProperty({ required: false, description: 'Ukrainian description' })
  @IsString()
  @IsOptional()
  descriptionUk?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ required: false, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  basePrice?: number;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isCustomizable?: boolean;

  @ApiProperty({ enum: OccasionType, required: false })
  @IsEnum(OccasionType)
  @IsOptional()
  occasion?: OccasionType;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
