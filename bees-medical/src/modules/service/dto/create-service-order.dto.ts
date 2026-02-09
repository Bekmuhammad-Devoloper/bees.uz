import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsDateString, IsString, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateServiceOrderDto {
  @ApiProperty({ description: 'Xizmat ID' })
  @IsUUID()
  @IsNotEmpty()
  serviceId: string;

  @ApiProperty({ description: 'Boshlanish sanasi', example: '2025-01-15' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiPropertyOptional({ description: 'Manzil (uy xizmatlari uchun)' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Izohlar' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Davomiyligi (kun/soat)', example: 7 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  duration?: number;

  @ApiPropertyOptional({ description: 'Shifokor ID (uyga chaqiruv uchun)' })
  @IsOptional()
  @IsUUID()
  doctorId?: string;

  @ApiPropertyOptional({ description: 'Telefon raqam' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Tashrif vaqti', example: '10:00' })
  @IsOptional()
  @IsString()
  visitTime?: string;
}
