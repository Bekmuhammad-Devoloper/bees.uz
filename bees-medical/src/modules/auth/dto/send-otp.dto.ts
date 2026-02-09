import { IsPhoneNumber, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendOtpDto {
  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ', { message: 'Telefon raqam noto\'g\'ri formatda' })
  @IsNotEmpty({ message: 'Telefon raqam kiritilishi shart' })
  phone: string;
}
