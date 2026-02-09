import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { LabOrder } from './lab-order.entity';
import { LabTest } from './lab-test.entity';
import { LabOrderItemStatus, LabResultStatus } from 'src/common/enums';

@Entity('lab_order_items')
export class LabOrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  orderId: string;

  @ManyToOne(() => LabOrder, order => order.items, { onDelete: 'CASCADE' })
  @JoinColumn()
  order: LabOrder;

  @Column({ type: 'uuid' })
  labTestId: string;

  @ManyToOne(() => LabTest)
  @JoinColumn()
  labTest: LabTest;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'varchar', nullable: true })
  resultValue: string; // "14.5"

  @Column({ type: 'varchar', nullable: true })
  resultUnit: string; // "g/dL"

  @Column({ type: 'varchar', nullable: true })
  normalRange: string; // "12-16"

  @Column({ type: 'enum', enum: LabResultStatus, nullable: true })
  resultStatus: LabResultStatus; // normal, high, low, critical

  @Column({ type: 'enum', enum: LabOrderItemStatus, default: LabOrderItemStatus.PENDING })
  status: LabOrderItemStatus;
}
