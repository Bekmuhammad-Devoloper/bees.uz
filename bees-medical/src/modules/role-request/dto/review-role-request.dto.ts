import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { RoleRequestStatus } from '../../../common/enums/role-request-status.enum';

export class ReviewRoleRequestDto {
  @ApiProperty({
    description: 'So\'rov holati',
    enum: [RoleRequestStatus.APPROVED, RoleRequestStatus.REJECTED],
    example: 'approved',
  })
  @IsEnum([RoleRequestStatus.APPROVED, RoleRequestStatus.REJECTED], {
    message: 'status faqat approved yoki rejected bo\'lishi mumkin',
  })
  @IsNotEmpty()
  status: RoleRequestStatus;

  @ApiPropertyOptional({
    description: 'Admin izohi',
    example: 'Tasdiqlandi',
  })
  @IsString()
  @IsOptional()
  reviewNote?: string;
}
