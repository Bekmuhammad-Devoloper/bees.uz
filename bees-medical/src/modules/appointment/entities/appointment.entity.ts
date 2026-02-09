import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Doctor } from 'src/modules/doctor/entities';
import { Clinic } from 'src/modules/clinic/entities';
import { AppointmentStatus } from 'src/common/enums';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn()
  patient: User;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Doctor)
  @JoinColumn()
  doctor: Doctor;

  @Column({ type: 'uuid' })
  doctorId: string;

  @ManyToOne(() => Clinic, { nullable: true })
  @JoinColumn()
  clinic: Clinic;

  @Column({ type: 'uuid', nullable: true })
  clinicId: string;

  @Column({ type: 'date' })
  appointmentDate: Date;

  @Column({ type: 'time' })
  appointmentTime: string;

  @Column({ type: 'time', nullable: true })
  endTime: string;

  @Column({ type: 'enum', enum: AppointmentStatus, default: AppointmentStatus.PENDING })
  status: AppointmentStatus;

  @Column({ type: 'text', nullable: true })
  reason: string; // Qabul sababi

  @Column({ type: 'text', nullable: true })
  patientNotes: string; // Bemor izohlari

  @Column({ type: 'text', nullable: true })
  doctorNotes: string; // Shifokor izohlari

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price: number; // Qabul narxi

  @Column({ type: 'boolean', default: false })
  isPaid: boolean; // To'langanmi

  @Column({ type: 'timestamp', nullable: true })
  confirmedAt: Date; // Shifokor tasdiqlagan vaqt

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date; // Qabul tugagan vaqt

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date; // Bekor qilingan vaqt

  @Column({ type: 'text', nullable: true })
  cancellationReason: string; // Bekor qilish sababi

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
