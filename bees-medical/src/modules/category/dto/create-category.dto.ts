import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Kategoriya nomi', example: 'Stomatolog' })
  @IsNotEmpty({ message: 'Nom bo\'sh bo\'lmasligi kerak' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'O\'zbekcha nomi', example: 'Stomatolog', required: false })
  @IsOptional()
  @IsString()
  nameUz?: string;

  @ApiProperty({ description: 'Ruscha nomi', example: 'Стоматолог', required: false })
  @IsOptional()
  @IsString()
  nameRu?: string;

  @ApiProperty({ description: 'Tavsif', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Ikonka', required: false })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ description: 'Rasm URL', required: false })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ description: 'Faolmi', default: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: 'Tartib raqami', default: 0, required: false })
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
