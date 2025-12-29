import { Module } from '@nestjs/common';
import { BouquetsService } from './bouquets.service';
import { BouquetsController } from './bouquets.controller';

@Module({
  controllers: [BouquetsController],
  providers: [BouquetsService],
  exports: [BouquetsService],
})
export class BouquetsModule {}
