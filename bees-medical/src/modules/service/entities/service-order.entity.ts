import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Service } from './service.entity';

export enum ServiceOrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('service_orders')
export class ServiceOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn()
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Service)
  @JoinColumn()
  service: Service;

  @Column({ type: 'uuid' })
  serviceId: string;

  @Column({ type: 'enum', enum: ServiceOrderStatus, default: ServiceOrderStatus.PENDING })
  status: ServiceOrderStatus;

  @Column({ type: 'date' })
  startDate: Date; // Boshlanish sanasi

  @Column({ type: 'date', nullable: true })
  endDate: Date; // Tugash sanasi

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number; // Umumiy narx

  @Column({ type: 'boolean', default: false })
  isPaid: boolean;

  @Column({ type: 'text', nullable: true })
  address: string; // Manzil (uy xizmatlari uchun)

  @Column({ type: 'text', nullable: true })
  notes: string; // Izohlar

  @Column({ type: 'uuid', nullable: true })
  assignedToId: string; // Tayinlangan xodim

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
