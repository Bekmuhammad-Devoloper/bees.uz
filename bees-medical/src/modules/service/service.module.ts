import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceService } from './service.service';
import { ServiceController } from './service.controller';
import { Service, ServiceOrder } from './entities';
import { HomeVisit } from '../driver/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Service, ServiceOrder, HomeVisit])],
  controllers: [ServiceController],
  providers: [ServiceService],
  exports: [ServiceService],
})
export class ServiceModule {}
