import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../common/types';
import { ClientCardEntity } from '../../../common/entities';

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  fullName!: string;

  @ApiProperty({ required: false, nullable: true })
  phone!: string | null;

  @ApiProperty({ enum: UserRole })
  role!: UserRole;

  @ApiProperty({ required: false, nullable: true, type: () => ClientCardEntity })
  card?: ClientCardEntity | null;

  @ApiProperty()
  createdAt!: Date;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}
