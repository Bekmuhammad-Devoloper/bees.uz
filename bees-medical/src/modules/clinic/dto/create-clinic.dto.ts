import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail, IsNumber, IsArray, MaxLength, MinLength } from 'class-validator';

export class CreateClinicDto {
  @ApiProperty({ description: 'Klinika nomi', example: 'Bees Medical Clinic' })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Manzil', example: 'Toshkent shahar, Chilonzor tumani, 1-mavze' })
  @IsString()
  address: string;

  @ApiProperty({ description: 'Telefon raqami', example: '+998901234567' })
  @IsString()
  @MaxLength(20)
  phone: string;

  @ApiPropertyOptional({ description: 'Email', example: 'clinic@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Tavsif', example: 'Zamonaviy tibbiyot markazi' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Logo URL', example: 'https://example.com/logo.png' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ description: 'Rasmlar', example: ['https://example.com/photo1.jpg'] })
  @IsOptional()
  @IsArray()
  photos?: string[];

  @ApiPropertyOptional({ description: 'Ish vaqti', example: 'Dush-Sha: 08:00-20:00' })
  @IsOptional()
  @IsString()
  workingHours?: string;

  @ApiPropertyOptional({ description: 'Kenglik (latitude)', example: 41.311081 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: 'Uzunlik (longitude)', example: 69.240562 })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
