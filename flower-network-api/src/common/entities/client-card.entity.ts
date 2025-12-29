import { ApiProperty } from '@nestjs/swagger';
import { ClientCardType } from '../types';

export class ClientCardEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: ClientCardType })
  type!: ClientCardType;

  @ApiProperty()
  bonusBalance!: number;

  @ApiProperty()
  discountPercent!: number;

  @ApiProperty()
  freeDelivery!: boolean;

  @ApiProperty()
  updatedAt!: Date;

  constructor(partial: Partial<ClientCardEntity>) {
    Object.assign(this, partial);
  }
}
