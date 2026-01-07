import { Module } from '@nestjs/common';
import { PackagingOptionsService } from './packaging-options.service';
import { PackagingOptionsController } from './packaging-options.controller';

@Module({
  controllers: [PackagingOptionsController],
  providers: [PackagingOptionsService],
  exports: [PackagingOptionsService],
})
export class PackagingOptionsModule {}








