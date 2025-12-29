import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min } from 'class-validator';

export class FlowerAdditionDto {
  @ApiProperty({ description: 'ID цветка для добавления' })
  @IsString()
  flowerId!: string;

  @ApiProperty({ minimum: 1, description: 'Количество цветков для добавления' })
  @IsInt()
  @Min(1)
  quantity!: number;
}
