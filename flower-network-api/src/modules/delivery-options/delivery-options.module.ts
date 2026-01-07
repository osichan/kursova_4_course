import { Module } from '@nestjs/common';
import { DeliveryOptionsService } from './delivery-options.service';
import { DeliveryOptionsController } from './delivery-options.controller';

@Module({
  controllers: [DeliveryOptionsController],
  providers: [DeliveryOptionsService],
  exports: [DeliveryOptionsService],
})
export class DeliveryOptionsModule {}








