import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';

export class CreateHomeVisitDto {
  @ApiPropertyOptional({ 
    description: 'Bemor ID si (bo\'sh qoldirilsa, joriy foydalanuvchi ishlatiladi)',
    example: 'be066f20-bdd5-48d5-ad6e-cbe6f76a9d19'
  })
  @IsOptional()
  @IsUUID('4', { message: 'Noto\'g\'ri UUID format' })
  patientId?: string;

  @ApiPropertyOptional({ 
    description: 'Shifokor ID si',
    example: 'be066f20-bdd5-48d5-ad6e-cbe6f76a9d19'
  })
  @IsOptional()
  @IsUUID('4', { message: 'Noto\'g\'ri UUID format' })
  doctorId?: string;

  @ApiProperty({ 
    description: 'Manzil',
    example: 'Toshkent, Chilonzor, 1-uy'
  })
  @IsNotEmpty({ message: 'Manzil kiritilishi shart' })
  @IsString()
  address: string;

  @ApiProperty({ 
    description: 'Telefon raqami',
    example: '+998901234567'
  })
  @IsNotEmpty({ message: 'Telefon raqami kiritilishi shart' })
  @IsString()
  phone: string;

  @ApiProperty({ 
    description: 'Tashrif sanasi',
    example: '2026-01-13'
  })
  @IsNotEmpty({ message: 'Sana kiritilishi shart' })
  @IsDateString()
  visitDate: string;

  @ApiProperty({ 
    description: 'Tashrif vaqti',
    example: '14:00'
  })
  @IsNotEmpty({ message: 'Vaqt kiritilishi shart' })
  @IsString()
  visitTime: string;

  @ApiPropertyOptional({ 
    description: 'Sabab',
    example: 'Uyga tekshiruv'
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ 
    description: 'Mo\'ljal (landmark)',
    example: 'Metro yonida'
  })
  @IsOptional()
  @IsString()
  landmark?: string;
}

export class AssignDriverDto {
  @ApiProperty({ 
    description: 'Haydovchi ID si',
    example: '6d382377-7056-452c-a4a6-4441d85e0cc1'
  })
  @IsNotEmpty({ message: 'Haydovchi ID kiritilishi shart' })
  @IsUUID('4', { message: 'Noto\'g\'ri UUID format' })
  driverId: string;
}
