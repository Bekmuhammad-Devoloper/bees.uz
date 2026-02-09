import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsString, IsOptional, IsDateString, Matches } from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ description: 'Shifokor ID' })
  @IsUUID()
  @IsNotEmpty()
  doctorId: string;

  @ApiPropertyOptional({ description: 'Klinika ID' })
  @IsOptional()
  @IsUUID()
  clinicId?: string;

  @ApiProperty({ description: 'Qabul sanasi', example: '2025-01-15' })
  @IsDateString()
  @IsNotEmpty()
  appointmentDate: string;

  @ApiProperty({ description: 'Qabul vaqti', example: '10:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Vaqt formati noto\'g\'ri (HH:mm)' })
  @IsNotEmpty()
  appointmentTime: string;

  @ApiPropertyOptional({ description: 'Qabul sababi' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'Bemor izohlari' })
  @IsOptional()
  @IsString()
  patientNotes?: string;
}
