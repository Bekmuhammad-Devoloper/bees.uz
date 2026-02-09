import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { LabOrderStatus } from 'src/common/enums';

export class UpdateLabOrderStatusDto {
  @ApiPropertyOptional({ 
    example: 'processing', 
    description: 'Buyurtma holati',
    enum: LabOrderStatus
  })
  @IsOptional()
  @IsEnum(LabOrderStatus)
  status?: LabOrderStatus;
}
