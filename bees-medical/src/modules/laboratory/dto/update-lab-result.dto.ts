import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, IsUUID, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { LabResultStatus } from 'src/common/enums';

export class LabResultItemDto {
  @ApiProperty({ example: 'uuid', description: 'Tahlil turi ID' })
  @IsUUID()
  testId: string;

  @ApiProperty({ example: '14.5', description: 'Natija qiymati' })
  @IsString()
  value: string;

  @ApiProperty({ example: 'g/dL', description: 'O\'lchov birligi' })
  @IsString()
  unit: string;

  @ApiProperty({ example: '12-16', description: 'Normal diapazon' })
  @IsString()
  normalRange: string;

  @ApiProperty({ 
    example: 'normal', 
    description: 'Natija holati',
    enum: LabResultStatus
  })
  @IsEnum(LabResultStatus)
  status: LabResultStatus;
}

export class UpdateLabResultDto {
  @ApiProperty({ 
    type: [LabResultItemDto],
    description: 'Tahlil natijalari'
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LabResultItemDto)
  results: LabResultItemDto[];

  @ApiPropertyOptional({ example: 'Barcha ko\'rsatkichlar normal', description: 'Xulosa' })
  @IsOptional()
  @IsString()
  conclusion?: string;

  @ApiPropertyOptional({ example: 'Qo\'shimcha tekshiruv talab qilinmaydi', description: 'Shifokor izohi' })
  @IsOptional()
  @IsString()
  doctorNotes?: string;
}
