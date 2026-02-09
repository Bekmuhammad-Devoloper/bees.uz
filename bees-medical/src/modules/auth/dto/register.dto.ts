import { IsString, IsNotEmpty, IsPhoneNumber, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Javohir Abdullayev' })
  @IsString()
  @IsNotEmpty({ message: 'Ism kiritilishi shart' })
  @MinLength(2, { message: 'Ism kamida 2 ta belgidan iborat bo\'lishi kerak' })
  name: string;

  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ', { message: 'Telefon raqam noto\'g\'ri formatda' })
  @IsNotEmpty({ message: 'Telefon raqam kiritilishi shart' })
  phone: string;

  @ApiProperty({ example: 'Toshkent shahar, Yunusobod tumani' })
  @IsString()
  @IsNotEmpty({ message: 'Manzil kiritilishi shart' })
  address: string;
}
