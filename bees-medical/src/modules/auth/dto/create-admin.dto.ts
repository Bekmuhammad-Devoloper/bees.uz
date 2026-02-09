import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class CreateAdminDto {
  @ApiProperty({
    description: 'Telefon raqam',
    example: '900152601',
  })
  @IsString()
  @IsNotEmpty({ message: 'Telefon raqam kiritilishi shart' })
  @Matches(/^[0-9]{9}$/, { message: 'Telefon raqam 9 ta raqamdan iborat bo\'lishi kerak' })
  phone: string;

  @ApiProperty({
    description: 'Ism',
    example: 'Bekmuhammad',
  })
  @IsString()
  @IsNotEmpty({ message: 'Ism kiritilishi shart' })
  name: string;

  @ApiProperty({
    description: 'Maxfiy kalit',
    example: 'bees-admin-secret-2026',
  })
  @IsString()
  @IsNotEmpty({ message: 'Maxfiy kalit kiritilishi shart' })
  secretKey: string;
}
