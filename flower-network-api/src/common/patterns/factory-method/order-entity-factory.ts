import { Injectable } from '@nestjs/common';
import { OrderEntityFactory as BaseOrderEntityFactory } from './entity-factory.interface';
import { OrderEntity } from '../../entities/order.entity';
import { OrderItemEntity } from '../../entities/order-item.entity';

@Injectable()
export class OrderEntityFactory extends BaseOrderEntityFactory {
  createOrder(data: any): OrderEntity {
    return new OrderEntity({
      ...data,
      items: data.items
        ? data.items.map((item: any) => new OrderItemEntity(item))
        : undefined,
    });
  }
}
