import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, Length, Matches } from 'class-validator';
import { Role, UserStatus } from 'src/common/enums';

export class CreateUserDto {
  @ApiProperty({ description: 'Foydalanuvchi ismi', example: 'Ali' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @ApiProperty({ description: 'Telefon raqami', example: '+998901234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+998[0-9]{9}$/, { message: 'Telefon raqami noto\'g\'ri formatda' })
  phone: string;

  @ApiPropertyOptional({ description: 'Manzil', example: 'Toshkent, Chilonzor' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Rol', enum: Role, default: Role.USER })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ description: 'Avatar URL', example: 'https://example.com/avatar.jpg' })
  @IsString()
  @IsOptional()
  avatar?: string;
}
