import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReceptionService } from './reception.service';
import { ReceptionController } from './reception.controller';
import { Receptionist, PatientVisit } from './entities';
import { Appointment } from '../appointment/entities';
import { User } from '../user/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Receptionist, PatientVisit, Appointment, User])],
  controllers: [ReceptionController],
  providers: [ReceptionService],
  exports: [ReceptionService],
})
export class ReceptionModule {}
