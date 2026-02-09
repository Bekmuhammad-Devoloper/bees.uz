import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsNumber, Min, IsOptional } from 'class-validator';
import { ServiceType } from 'src/common/enums';

export class CreateServiceDto {
  @ApiProperty({ description: 'Xizmat nomi', example: 'Tibbiy nazorat' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Xizmat nomi (O\'zbekcha)' })
  @IsOptional()
  @IsString()
  nameUz?: string;

  @ApiPropertyOptional({ description: 'Xizmat nomi (Ruscha)' })
  @IsOptional()
  @IsString()
  nameRu?: string;

  @ApiPropertyOptional({ description: 'Xizmat tavsifi' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Xizmat tavsifi (O\'zbekcha)' })
  @IsOptional()
  @IsString()
  descriptionUz?: string;

  @ApiPropertyOptional({ description: 'Xizmat tavsifi (Ruscha)' })
  @IsOptional()
  @IsString()
  descriptionRu?: string;

  @ApiProperty({ enum: ServiceType, description: 'Xizmat turi' })
  @IsEnum(ServiceType)
  type: ServiceType;

  @ApiProperty({ description: 'Narxi (so\'m)', example: 500000 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ description: 'Davomiyligi', example: 30 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  duration?: number;

  @ApiPropertyOptional({ description: 'Davomiylik birligi', example: 'day' })
  @IsOptional()
  @IsString()
  durationUnit?: string;

  @ApiPropertyOptional({ description: 'Rasm URL' })
  @IsOptional()
  @IsString()
  image?: string;
}
