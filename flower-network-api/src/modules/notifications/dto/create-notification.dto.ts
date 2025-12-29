import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum } from 'class-validator';
import { NotificationType } from '../../../common/types';

export class CreateNotificationDto {
  @ApiProperty()
  @IsString()
  userId!: string;

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  type!: NotificationType;

  @ApiProperty({ description: 'English title' })
  @IsString()
  titleEn!: string;

  @ApiProperty({ description: 'Ukrainian title' })
  @IsString()
  titleUk!: string;

  @ApiProperty({ description: 'English message' })
  @IsString()
  messageEn!: string;

  @ApiProperty({ description: 'Ukrainian message' })
  @IsString()
  messageUk!: string;
}
