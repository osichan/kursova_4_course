import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../types';

export class NotificationEntity {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty({ enum: NotificationType })
  type!: NotificationType;

  @ApiProperty({ description: 'English title' })
  titleEn!: string;

  @ApiProperty({ description: 'Ukrainian title' })
  titleUk!: string;

  @ApiProperty({ description: 'English message' })
  messageEn!: string;

  @ApiProperty({ description: 'Ukrainian message' })
  messageUk!: string;

  @ApiProperty()
  isRead!: boolean;

  @ApiProperty()
  createdAt!: Date;

  constructor(partial: Partial<NotificationEntity>) {
    Object.assign(this, partial);
  }
}
