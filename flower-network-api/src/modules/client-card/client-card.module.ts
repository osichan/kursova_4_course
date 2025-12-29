import { Module } from '@nestjs/common';
import { ClientCardController } from './client-card.controller';
import { ClientCardService } from './client-card.service';
import { NotificationsModule } from '../notifications';

@Module({
  imports: [NotificationsModule],
  controllers: [ClientCardController],
  providers: [ClientCardService],
  exports: [ClientCardService],
})
export class ClientCardModule {}
