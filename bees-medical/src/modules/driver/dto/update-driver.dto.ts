import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateDriverDto {
  @ApiPropertyOptional({ 
    description: 'Mashina raqami',
    example: '01 A 123 AA'
  })
  @IsOptional()
  @IsString()
  carNumber?: string;

  @ApiPropertyOptional({ 
    description: 'Mashina modeli',
    example: 'Chevrolet Lacetti'
  })
  @IsOptional()
  @IsString()
  carModel?: string;

  @ApiPropertyOptional({ 
    description: 'Haydovchilik guvohnomasi raqami',
    example: 'AA1234567'
  })
  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @ApiPropertyOptional({ 
    description: 'Faolmi',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ 
    description: 'Bo\'shmi (band emasmi)',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
