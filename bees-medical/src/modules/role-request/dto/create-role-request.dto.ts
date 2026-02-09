import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsObject } from 'class-validator';
import { Role } from '../../../common/enums/role.enum';

export class CreateRoleRequestDto {
  @ApiProperty({
    description: 'So\'ralayotgan rol',
    enum: [Role.DOCTOR, Role.RECEPTION, Role.DRIVER],
    example: 'doctor',
  })
  @IsEnum([Role.DOCTOR, Role.RECEPTION, Role.DRIVER], {
    message: 'requestedRole faqat doctor, reception yoki driver bo\'lishi mumkin',
  })
  @IsNotEmpty()
  requestedRole: string;

  @ApiProperty({
    description: 'So\'rov sababi',
    example: 'Shifokor: stamatolog',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({
    description: 'Qo\'shimcha ma\'lumotlar (doctor uchun: fullName, phone, categoryId, specialization, experience, consultationPrice, bio)',
    example: {
      fullName: 'Bekmuhammad',
      phone: '+998900152601',
      categoryId: 'uuid-category-id',
      specialization: 'stamatolog',
      experience: 2,
      consultationPrice: 40000,
      bio: 'O\'zim haqimda',
    },
  })
  @IsObject()
  @IsOptional()
  additionalData?: Record<string, any>;
}
