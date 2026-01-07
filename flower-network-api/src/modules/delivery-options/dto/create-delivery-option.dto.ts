import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsBoolean,
  IsOptional,
  IsEnum,
  Min,
} from 'class-validator';
import { DeliveryType } from '../../../common/types';

export class CreateDeliveryOptionDto {
  @ApiProperty({ enum: DeliveryType })
  @IsEnum(DeliveryType)
  type!: DeliveryType;

  @ApiProperty({ description: 'English name' })
  @IsString()
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  @IsString()
  nameUk!: string;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  estimatedMinutes!: number;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}







