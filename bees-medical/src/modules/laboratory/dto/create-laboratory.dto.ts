import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, MaxLength, IsEmail } from 'class-validator';

export class CreateLaboratoryDto {
  @ApiProperty({ example: 'Central Lab', description: 'Laboratoriya nomi' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'Toshkent, Chilonzor tumani', description: 'Manzil' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: '+998901234567', description: 'Telefon raqami' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone: string;

  @ApiPropertyOptional({ example: 'lab@example.com', description: 'Email' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'Zamonaviy laboratoriya', description: 'Tavsif' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '08:00-18:00', description: 'Ish vaqti' })
  @IsOptional()
  @IsString()
  workingHours?: string;

  @ApiPropertyOptional({ example: true, description: 'Faol holati' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
