import { ApiProperty } from '@nestjs/swagger';

export class FlowerEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty({ description: 'English name' })
  nameEn!: string;

  @ApiProperty({ description: 'Ukrainian name' })
  nameUk!: string;

  @ApiProperty()
  price!: number;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  available!: boolean;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;

  constructor(partial: Partial<FlowerEntity>) {
    Object.assign(this, partial);
  }
}
