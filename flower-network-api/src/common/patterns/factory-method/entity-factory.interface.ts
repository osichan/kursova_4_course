import { OrderEntity } from '../../entities/order.entity';

export abstract class OrderEntityFactory {
  abstract createOrder(data: any): OrderEntity;

  createMany(ordersData: any[]): OrderEntity[] {
    return ordersData.map((data) => this.createOrder(data));
  }
}
