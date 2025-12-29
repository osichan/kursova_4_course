import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsBoolean, IsOptional, Min, Max } from 'class-validator';
import { ClientCardType } from '../../../common/types';

export class UpdateClientCardDto {
  @ApiProperty({ enum: ClientCardType, required: false })
  @IsEnum(ClientCardType)
  @IsOptional()
  type?: ClientCardType;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  discountPercent?: number;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  freeDelivery?: boolean;
}
