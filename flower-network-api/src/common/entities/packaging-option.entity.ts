import { ApiProperty } from '@nestjs/swagger';

export class PackagingOptionEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty({ description: 'English name' })
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  nameUk!: string;

  @ApiProperty()
  price!: number;

  @ApiProperty()
  isActive!: boolean;

  constructor(partial: Partial<PackagingOptionEntity>) {
    Object.assign(this, partial);
  }
}








