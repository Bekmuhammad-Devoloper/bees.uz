import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Laboratory, LabTest, LabOrder, LabOrderItem } from './entities';
import { LaboratoryService } from './laboratory.service';
import { LabTestService } from './lab-test.service';
import { LabOrderService } from './lab-order.service';
import { LaboratoryController } from './laboratory.controller';
import { LabTestController } from './lab-test.controller';
import { LabOrderController } from './lab-order.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Laboratory, LabTest, LabOrder, LabOrderItem]),
  ],
  controllers: [LaboratoryController, LabTestController, LabOrderController],
  providers: [LaboratoryService, LabTestService, LabOrderService],
  exports: [LaboratoryService, LabTestService, LabOrderService],
})
export class LaboratoryModule {}
