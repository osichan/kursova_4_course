import { ApiProperty } from '@nestjs/swagger';
import { BouquetEntity } from './bouquet.entity';
import { FlowerEntity } from './flower.entity';

export interface CustomizationData {
  additions: Array<{
    flowerId: string;
    quantity: number;
  }>;
}

export class OrderItemEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  orderId!: string;

  @ApiProperty({ required: false, nullable: true })
  bouquetId?: string | null;

  @ApiProperty({ required: false, nullable: true })
  flowerId?: string | null;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  unitPrice!: number;

  @ApiProperty()
  lineTotal!: number;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Кастомизация букета (добавленные цветы)',
    example: {
      additions: [{ flowerId: 'uuid', quantity: 2 }],
    },
  })
  customization?: CustomizationData | null;

  @ApiProperty({ required: false, type: () => BouquetEntity })
  bouquet?: BouquetEntity | null;

  @ApiProperty({ required: false, type: () => FlowerEntity })
  flower?: FlowerEntity | null;

  constructor(partial: Partial<OrderItemEntity>) {
    Object.assign(this, partial);
    // Преобразуем JSON из Prisma в объект, если это строка
    if (partial && 'customization' in partial) {
      if (typeof partial.customization === 'string') {
        try {
          this.customization = JSON.parse(partial.customization);
        } catch {
          this.customization = null;
        }
      } else {
        this.customization = partial.customization as CustomizationData | null;
      }
    }
    // Преобразуем bouquet из Prisma в BouquetEntity
    if (partial && 'bouquet' in partial && partial.bouquet) {
      this.bouquet = new BouquetEntity(partial.bouquet as any);
    }
    // Преобразуем flower из Prisma в FlowerEntity
    if (partial && 'flower' in partial && partial.flower) {
      this.flower = new FlowerEntity(partial.flower as any);
    }
  }
}
