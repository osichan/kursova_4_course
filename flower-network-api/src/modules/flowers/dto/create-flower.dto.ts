import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateFlowerDto {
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

  @ApiProperty({ required: false, default: 0, minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  quantity?: number;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  available?: boolean;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
