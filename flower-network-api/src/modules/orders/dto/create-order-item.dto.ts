import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  Min,
  IsArray,
  ValidateNested,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FlowerAdditionDto } from './flower-addition.dto';

export class CreateOrderItemDto {
  @ApiProperty({
    required: false,
    description: 'ID букета (обязателен, если не указан flowerId)',
  })
  @IsString()
  @ValidateIf((o) => !o.flowerId)
  bouquetId?: string;

  @ApiProperty({
    required: false,
    description: 'ID цветка (обязателен, если не указан bouquetId)',
  })
  @IsString()
  @ValidateIf((o) => !o.bouquetId)
  flowerId?: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;

  @ApiProperty({
    required: false,
    type: [FlowerAdditionDto],
    description:
      'Массив добавленных цветов для кастомизации букета (только для isCustomizable = true)',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FlowerAdditionDto)
  @IsOptional()
  additions?: FlowerAdditionDto[];
}
