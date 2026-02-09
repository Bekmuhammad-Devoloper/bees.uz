import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { AppointmentStatus } from 'src/common/enums';

export class UpdateAppointmentDto {
  @ApiPropertyOptional({ description: 'Qabul sababi' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'Bemor izohlari' })
  @IsOptional()
  @IsString()
  patientNotes?: string;
}

export class DoctorUpdateAppointmentDto {
  @ApiPropertyOptional({ enum: AppointmentStatus, description: 'Qabul holati' })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({ description: 'Shifokor izohlari' })
  @IsOptional()
  @IsString()
  doctorNotes?: string;

  @ApiPropertyOptional({ description: 'Bekor qilish sababi' })
  @IsOptional()
  @IsString()
  cancellationReason?: string;
}
