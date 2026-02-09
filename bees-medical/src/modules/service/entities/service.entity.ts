import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ServiceType } from 'src/common/enums';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string; // Xizmat nomi

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameUz: string; // O'zbekcha nomi

  @Column({ type: 'varchar', length: 255, nullable: true })
  nameRu: string; // Ruscha nomi

  @Column({ type: 'text', nullable: true })
  description: string; // Xizmat tavsifi

  @Column({ type: 'text', nullable: true })
  descriptionUz: string; // O'zbekcha tavsif

  @Column({ type: 'text', nullable: true })
  descriptionRu: string; // Ruscha tavsif

  @Column({ type: 'enum', enum: ServiceType })
  type: ServiceType; // Xizmat turi

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number; // Narxi (so'm)

  @Column({ type: 'int', nullable: true })
  duration: number; // Davomiyligi (daqiqa yoki kun)

  @Column({ type: 'varchar', nullable: true })
  durationUnit: string; // day, hour, session

  @Column({ type: 'varchar', nullable: true })
  image: string; // Rasm

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
