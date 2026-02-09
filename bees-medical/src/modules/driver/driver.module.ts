import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { Driver, HomeVisit } from './entities';
import { Doctor } from '../doctor/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Driver, HomeVisit, Doctor])],
  controllers: [DriverController],
  providers: [DriverService],
  exports: [DriverService],
})
export class DriverModule {}
