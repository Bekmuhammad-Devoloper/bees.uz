import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID, IsOptional, IsNumber, Min, Max, IsArray, ValidateNested, IsEnum, Matches, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { DayOfWeek } from 'src/common/enums';

export class CreateScheduleDto {
  @ApiProperty({ enum: DayOfWeek, description: 'Hafta kuni' })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiProperty({ description: 'Ish boshlanish vaqti', example: '09:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Vaqt formati noto\'g\'ri (HH:mm)' })
  startTime: string;

  @ApiProperty({ description: 'Ish tugash vaqti', example: '18:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Vaqt formati noto\'g\'ri (HH:mm)' })
  endTime: string;

  @ApiPropertyOptional({ description: 'Tanaffus boshlanish vaqti', example: '13:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Vaqt formati noto\'g\'ri (HH:mm)' })
  breakStartTime?: string;

  @ApiPropertyOptional({ description: 'Tanaffus tugash vaqti', example: '14:00' })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Vaqt formati noto\'g\'ri (HH:mm)' })
  breakEndTime?: string;

  @ApiPropertyOptional({ description: 'Bir qabul davomiyligi (daqiqa)', default: 30 })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(120)
  slotDuration?: number;
}

export class CreateDoctorDto {
  @ApiProperty({ description: 'User ID (shifokor akkaunt)' })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'To\'liq ism', example: 'Ali Valiyev' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ description: 'Telefon raqami', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: 'Kategoriya ID' })
  @IsUUID()
  @IsNotEmpty()
  categoryId: string;

  @ApiPropertyOptional({ description: 'Klinika ID' })
  @IsOptional()
  @IsUUID()
  clinicId?: string;

  @ApiProperty({ description: 'Mutaxassislik', example: 'Kardiolog' })
  @IsString()
  @IsNotEmpty()
  specialization: string;

  @ApiPropertyOptional({ description: 'Qisqa bio' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ description: 'Tajriba yillari' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  experience?: number;

  @ApiPropertyOptional({ description: 'Konsultatsiya narxi (so\'m)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  consultationPrice?: number;

  @ApiPropertyOptional({ description: 'Uyga chaqiruv narxi (so\'m)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  homeVisitPrice?: number;

  @ApiPropertyOptional({ description: 'Uyga chaqiruv xizmati yoqilganmi' })
  @IsOptional()
  @IsBoolean()
  homeVisitEnabled?: boolean;

  @ApiProperty({ description: 'Ish jadvali', type: [CreateScheduleDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateScheduleDto)
  schedules?: CreateScheduleDto[];
}
