import { HealthModule } from './health';
import { UsersModule } from './users';
import { AuthModule } from './auth';
import { FlowersModule } from './flowers';
import { BouquetsModule } from './bouquets';
import { PackagingOptionsModule } from './packaging-options';
import { DeliveryOptionsModule } from './delivery-options';
import { OrdersModule } from './orders';
import { ClientCardModule } from './client-card';
import { NotificationsModule } from './notifications';

export const AppModules = [
  HealthModule,
  UsersModule,
  AuthModule,
  FlowersModule,
  BouquetsModule,
  PackagingOptionsModule,
  DeliveryOptionsModule,
  OrdersModule,
  ClientCardModule,
  NotificationsModule,
];

export * from './auth';
export * from './users';
export * from './health';
export * from './flowers';
export * from './bouquets';
export * from './packaging-options';
export * from './delivery-options';
export * from './orders';
export * from './client-card';
export * from './notifications';
