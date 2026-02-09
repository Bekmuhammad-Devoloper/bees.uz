import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { NotificationType } from '../entities';

export class CreateNotificationDto {
  @ApiProperty({ description: 'Foydalanuvchi ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Bildirishnoma sarlavhasi', example: 'Yangi xabar' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Bildirishnoma matni', example: 'Sizga yangi xabar keldi' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    description: 'Bildirishnoma turi',
    enum: NotificationType,
    example: NotificationType.SYSTEM
  })
  @IsEnum(NotificationType)
  @IsOptional()
  type?: NotificationType;

  @ApiPropertyOptional({
    description: 'Qo\'shimcha ma\'lumotlar',
    example: { appointmentId: '123' }
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}
