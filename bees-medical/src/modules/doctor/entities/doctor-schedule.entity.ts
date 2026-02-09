import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Doctor } from './doctor.entity';
import { DayOfWeek } from 'src/common/enums';

@Entity('doctor_schedules')
export class DoctorSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Doctor, { onDelete: 'CASCADE' })
  @JoinColumn()
  doctor: Doctor;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({ type: 'enum', enum: DayOfWeek })
  dayOfWeek: DayOfWeek; // Hafta kuni

  @Column({ type: 'time' })
  startTime: string; // Ish boshlanishi (08:00)

  @Column({ type: 'time' })
  endTime: string; // Ish tugashi (18:00)

  @Column({ type: 'time', nullable: true })
  breakStartTime: string; // Tanaffus boshlanishi (13:00)

  @Column({ type: 'time', nullable: true })
  breakEndTime: string; // Tanaffus tugashi (14:00)

  @Column({ type: 'int', default: 30 })
  slotDuration: number; // Har bir qabul davomiyligi (daqiqa)

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
