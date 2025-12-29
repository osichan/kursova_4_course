import { ApiProperty } from '@nestjs/swagger';
import { FlowerEntity } from './flower.entity';

export class BouquetItemEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  bouquetId!: string;

  @ApiProperty()
  flowerId!: string;

  @ApiProperty()
  quantity!: number;

  @ApiProperty({ required: false, type: () => FlowerEntity })
  flower?: FlowerEntity;

  constructor(partial: Partial<BouquetItemEntity>) {
    Object.assign(this, partial);
  }
}
