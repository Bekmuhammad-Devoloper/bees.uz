import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Role } from 'src/common/enums';

export class ChangeRoleDto {
  @ApiProperty({
    description: 'Yangi rol',
    enum: Role,
    enumName: 'Role',
    example: 'admin',
    required: true,
  })
  @IsNotEmpty({ message: 'Rol kiritilishi shart' })
  @IsEnum(Role, { message: 'Noto\'g\'ri rol' })
  role: Role;
}
