import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString, IsUUID, IsDateString, ArrayMinSize } from 'class-validator';

export class CreateLabOrderDto {
  @ApiProperty({ 
    example: ['uuid1', 'uuid2'], 
    description: 'Tahlil turlari ID lari',
    type: [String]
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  labTestIds: string[];

  @ApiPropertyOptional({ example: 'uuid', description: 'Laboratoriya ID (ixtiyoriy)' })
  @IsOptional()
  @IsUUID()
  laboratoryId?: string;

  @ApiProperty({ example: '2026-01-26', description: 'Rejali sana' })
  @IsDateString()
  @IsNotEmpty()
  scheduledDate: string;

  @ApiPropertyOptional({ example: '09:00', description: 'Rejali vaqt' })
  @IsOptional()
  @IsString()
  scheduledTime?: string;

  @ApiPropertyOptional({ example: 'Qo\'shimcha izoh', description: 'Izohlar' })
  @IsOptional()
  @IsString()
  notes?: string;
}
