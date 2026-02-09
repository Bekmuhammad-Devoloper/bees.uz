import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string; // Stomatolog, Kardiolog, etc

  @Column({ type: 'varchar', length: 100, nullable: true })
  nameUz: string; // O'zbekcha nomi

  @Column({ type: 'varchar', length: 100, nullable: true })
  nameRu: string; // Ruscha nomi

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  icon: string; // Kategoriya ikonkasi

  @Column({ type: 'varchar', nullable: true })
  image: string; // Kategoriya rasmi

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  sortOrder: number; // Tartib raqami

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
