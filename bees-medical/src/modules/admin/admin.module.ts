import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { User } from '../user/entities';
import { Doctor } from '../doctor/entities';
import { Appointment } from '../appointment/entities';
import { ServiceOrder } from '../service/entities';
import { HomeVisit } from '../driver/entities';
import { RoleRequestModule } from '../role-request/role-request.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Doctor, Appointment, ServiceOrder, HomeVisit]),
    RoleRequestModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
