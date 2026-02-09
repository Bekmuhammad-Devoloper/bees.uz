import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleRequestController } from './role-request.controller';
import { RoleRequestService } from './role-request.service';
import { RoleRequest } from './entities/role-request.entity';
import { User } from '../user/entities/user.entity';
import { Doctor } from '../doctor/entities/doctor.entity';
import { Driver } from '../driver/entities/driver.entity';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleRequest, User, Doctor, Driver]),
    NotificationModule,
  ],
  controllers: [RoleRequestController],
  providers: [RoleRequestService],
  exports: [RoleRequestService],
})
export class RoleRequestModule {}
