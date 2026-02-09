import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Appointment } from 'src/modules/appointment/entities';

export enum VisitStatus {
  WAITING = 'waiting',      // Kutmoqda
  IN_PROGRESS = 'in_progress', // Qabulda
  COMPLETED = 'completed',  // Tugallangan
  NO_SHOW = 'no_show',      // Kelmadi
}

@Entity('patient_visits')
export class PatientVisit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Appointment)
  @JoinColumn()
  appointment: Appointment;

  @Column({ type: 'uuid' })
  appointmentId: string;

  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.WAITING })
  status: VisitStatus;

  @Column({ type: 'timestamp', nullable: true })
  arrivedAt: Date; // Kelgan vaqti

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date; // Qabul boshlangan vaqt

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date; // Qabul tugagan vaqt

  @Column({ type: 'uuid', nullable: true })
  registeredById: string; // Qabulxona xodimi

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'registeredById' })
  registeredBy: User;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
