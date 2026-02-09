import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from 'src/modules/user/entities';
import { Clinic } from 'src/modules/clinic/entities';
import { Category } from 'src/modules/category/entities';
import { DoctorSchedule } from './doctor-schedule.entity';

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User)
  @JoinColumn()
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 100 })
  specialization: string;

  @ManyToOne(() => Category, { nullable: true })
  @JoinColumn()
  category: Category;

  @Column({ type: 'uuid', nullable: true })
  categoryId: string;

  @Column({ type: 'int', default: 0 })
  experience: number; // Tajriba yillari

  @Column({ type: 'varchar', nullable: true })
  licenseNumber: string;

  @Column({ type: 'text', nullable: true })
  bio: string; // Qisqacha ma'lumot

  @Column({ type: 'varchar', nullable: true })
  photo: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  consultationPrice: number; // Qabul narxi

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  homeVisitPrice: number; // Uyga chaqiruv narxi

  @Column({ type: 'boolean', default: false })
  homeVisitEnabled: boolean; // Uyga chaqiruvni qo'llab-quvvatlaydi

  @ManyToOne(() => Clinic, clinic => clinic.doctors, { nullable: true })
  clinic: Clinic;

  @Column({ type: 'uuid', nullable: true })
  clinicId: string;

  @Column({ type: 'boolean', default: false })
  isApproved: boolean; // Admin tomonidan tasdiqlangan

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0 })
  rating: number; // Reyting (0-5)

  @Column({ type: 'int', default: 0 })
  reviewsCount: number; // Sharhlar soni

  @Column({ type: 'int', default: 0 })
  patientsCount: number; // Bemorlar soni

  @OneToMany(() => DoctorSchedule, schedule => schedule.doctor)
  schedules: DoctorSchedule[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
