import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AddBonusDto {
  @ApiProperty({ minimum: 1, example: 100 })
  @IsInt()
  @Min(1)
  amount!: number;
}
