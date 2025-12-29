import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min } from 'class-validator';

export class CreateBouquetItemDto {
  @ApiProperty({ description: 'ID цветка' })
  @IsString()
  flowerId!: string;

  @ApiProperty({ description: 'Количество штук', minimum: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}
