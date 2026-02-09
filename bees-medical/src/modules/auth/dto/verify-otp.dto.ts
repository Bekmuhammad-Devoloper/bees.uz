import { IsPhoneNumber, IsNotEmpty, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ', { message: 'Telefon raqam noto\'g\'ri formatda' })
  @IsNotEmpty({ message: 'Telefon raqam kiritilishi shart' })
  phone: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty({ message: 'Tasdiqlash kodi kiritilishi shart' })
  @Length(6, 6, { message: 'Tasdiqlash kodi 6 ta raqamdan iborat bo\'lishi kerak' })
  code: string;
}
