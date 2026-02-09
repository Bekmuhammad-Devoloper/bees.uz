import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsBoolean, Length, Matches } from 'class-validator';
import { Role, UserStatus } from 'src/common/enums';

export class UpdateUserDto {
  @ApiPropertyOptional({ description: 'Foydalanuvchi ismi', example: 'Ali' })
  @IsString()
  @IsOptional()
  @Length(2, 100)
  name?: string;

  @ApiPropertyOptional({ description: 'Telefon raqami', example: '+998901234567' })
  @IsString()
  @IsOptional()
  @Matches(/^\+998[0-9]{9}$/, { message: 'Telefon raqami noto\'g\'ri formatda' })
  phone?: string;

  @ApiPropertyOptional({ description: 'Manzil', example: 'Toshkent, Chilonzor' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Rol', enum: Role })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ description: 'Status', enum: UserStatus })
  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;

  @ApiPropertyOptional({ description: 'Tasdiqlangan', example: true })
  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;

  @ApiPropertyOptional({ description: 'Avatar URL', example: 'https://example.com/avatar.jpg' })
  @IsString()
  @IsOptional()
  avatar?: string;
}
