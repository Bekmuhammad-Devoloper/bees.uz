import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateDriverDto {
  @ApiProperty({ 
    description: 'Foydalanuvchi ID si (avval user yaratilgan bo\'lishi kerak)',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsNotEmpty({ message: 'User ID kiritilishi shart' })
  @IsUUID('4', { message: 'Noto\'g\'ri UUID format' })
  userId: string;

  @ApiPropertyOptional({ 
    description: 'Mashina raqami',
    example: '01 A 123 AA'
  })
  @IsOptional()
  @IsString()
  carNumber?: string;

  @ApiPropertyOptional({ 
    description: 'Mashina modeli',
    example: 'Chevrolet Lacetti'
  })
  @IsOptional()
  @IsString()
  carModel?: string;

  @ApiPropertyOptional({ 
    description: 'Haydovchilik guvohnomasi raqami',
    example: 'AA1234567'
  })
  @IsOptional()
  @IsString()
  licenseNumber?: string;
}
