import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../entities';
import { Role, UserStatus } from 'src/common/enums';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  phone: string;

  @ApiPropertyOptional()
  address: string | null;

  @ApiProperty({ enum: Role })
  role: Role;

  @ApiProperty({ enum: UserStatus })
  status: UserStatus;

  @ApiPropertyOptional()
  oneIdToken: string | null;

  @ApiProperty()
  isVerified: boolean;

  @ApiPropertyOptional()
  avatar: string | null;

  @ApiPropertyOptional()
  accessToken: string | null;

  @ApiPropertyOptional()
  refreshToken: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  static fromEntity(user: User, accessToken?: string): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.name = user.name;
    dto.phone = user.phone;
    dto.address = user.address || null;
    dto.role = user.role;
    dto.status = user.status;
    dto.oneIdToken = user.oneIdToken || null;
    dto.isVerified = user.isVerified;
    dto.avatar = user.avatar || null;
    dto.accessToken = accessToken || null;
    dto.refreshToken = user.refreshToken || null;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
