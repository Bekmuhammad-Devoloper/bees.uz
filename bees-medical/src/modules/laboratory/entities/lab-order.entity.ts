import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Laboratory } from './laboratory.entity';
import { LabOrderItem } from './lab-order-item.entity';
import { LabOrderStatus } from 'src/common/enums';

@Entity('lab_orders')
export class LabOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn()
  user: User;

  @Column({ type: 'uuid', nullable: true })
  laboratoryId: string;

  @ManyToOne(() => Laboratory, { nullable: true })
  @JoinColumn()
  laboratory: Laboratory;

  @Column({ type: 'enum', enum: LabOrderStatus, default: LabOrderStatus.PENDING })
  status: LabOrderStatus;

  @Column({ type: 'date' })
  scheduledDate: Date;

  @Column({ type: 'time', nullable: true })
  scheduledTime: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalPrice: number;

  @Column({ type: 'jsonb', nullable: true })
  results: any; // JSON natijalar

  @Column({ type: 'varchar', nullable: true })
  resultFileUrl: string; // PDF/rasm fayl URL

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  conclusion: string; // Xulosa

  @Column({ type: 'text', nullable: true })
  doctorNotes: string; // Shifokor izohi

  @Column({ type: 'timestamp', nullable: true })
  confirmedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'text', nullable: true })
  cancellationReason: string;

  @OneToMany(() => LabOrderItem, item => item.order, { cascade: true })
  items: LabOrderItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
