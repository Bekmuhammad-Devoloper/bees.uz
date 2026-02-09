import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Driver } from './driver.entity';
import { HomeVisitStatus } from 'src/common/enums';

@Entity('home_visits')
export class HomeVisit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn()
  patient: User;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid', nullable: true })
  doctorId: string; // Shifokor ID

  @ManyToOne(() => Driver, { nullable: true })
  @JoinColumn()
  driver: Driver;

  @Column({ type: 'uuid', nullable: true })
  driverId: string;

  @Column({ type: 'text' })
  address: string; // Manzil

  @Column({ type: 'varchar', nullable: true })
  landmark: string; // Mo'ljal

  @Column({ type: 'varchar' })
  phone: string; // Telefon

  @Column({ type: 'date' })
  visitDate: Date;

  @Column({ type: 'time' })
  visitTime: string;

  @Column({ type: 'enum', enum: HomeVisitStatus, default: HomeVisitStatus.PENDING })
  status: HomeVisitStatus;

  @Column({ type: 'text', nullable: true })
  reason: string; // Chaqiruv sababi

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number; // Narxi (so'm)

  @Column({ type: 'uuid', nullable: true })
  serviceOrderId: string; // Service Order bilan bog'lanish

  @Column({ type: 'timestamp', nullable: true })
  assignedAt: Date; // Tayinlangan vaqt

  @Column({ type: 'uuid', nullable: true })
  assignedById: string; // Qabulxona xodimi

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignedById' })
  assignedBy: User;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date; // Yo'lga chiqqan vaqt

  @Column({ type: 'timestamp', nullable: true })
  arrivedAt: Date; // Yetib kelgan vaqt

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date; // Tugallangan vaqt

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
