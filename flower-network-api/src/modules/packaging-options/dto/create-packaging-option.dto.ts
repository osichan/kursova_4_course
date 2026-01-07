import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreatePackagingOptionDto {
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

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}






