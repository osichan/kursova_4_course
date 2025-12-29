import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../../../common/types';

export class FilterUsersDto {
  @ApiProperty({
    required: false,
    description: 'Search by email, full name, or phone',
  })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({
    required: false,
    enum: UserRole,
    description: 'Filter by user role',
  })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
