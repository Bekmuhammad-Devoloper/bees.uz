import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Doctor } from 'src/modules/doctor/entities';
import { Clinic } from 'src/modules/clinic/entities';

@Entity('receptionists')
export class Receptionist {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn()
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Clinic, { nullable: true })
  @JoinColumn()
  clinic: Clinic;

  @Column({ type: 'uuid', nullable: true })
  clinicId: string;

  @Column({ type: 'uuid', array: true, default: [] })
  assignedDoctorIds: string[]; // Tayinlangan shifokorlar

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
