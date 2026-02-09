import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsUUID, MaxLength, Min } from 'class-validator';

export class CreateLabTestDto {
  @ApiProperty({ example: 'Qon umumiy tahlili', description: 'Tahlil nomi' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ example: 'Umumiy qon tahlili', description: 'O\'zbekcha nomi' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameUz?: string;

  @ApiPropertyOptional({ example: 'Общий анализ крови', description: 'Ruscha nomi' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameRu?: string;

  @ApiPropertyOptional({ example: 'Gemoglobin, leykotsitlar, eritrotsitlar...', description: 'Tavsif' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 50000, description: 'Narxi (so\'mda)' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: '1-2 kun', description: 'Natija chiqish muddati' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  duration?: string;

  @ApiPropertyOptional({ example: 'Och qoringa topshiring', description: 'Tayyorgarlik ko\'rsatmalari' })
  @IsOptional()
  @IsString()
  preparationInfo?: string;

  @ApiPropertyOptional({ example: 'uuid', description: 'Kategoriya ID' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ example: true, description: 'Faol holati' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
