import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratory } from './entities';
import { CreateLaboratoryDto, UpdateLaboratoryDto } from './dto';

@Injectable()
export class LaboratoryService {
  constructor(
    @InjectRepository(Laboratory)
    private laboratoryRepository: Repository<Laboratory>,
  ) {}

  async create(createLaboratoryDto: CreateLaboratoryDto): Promise<Laboratory> {
    const laboratory = this.laboratoryRepository.create(createLaboratoryDto);
    return this.laboratoryRepository.save(laboratory);
  }

  async findAll(includeInactive: boolean = false): Promise<Laboratory[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.laboratoryRepository.find({
      where,
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Laboratory> {
    const laboratory = await this.laboratoryRepository.findOne({
      where: { id },
    });

    if (!laboratory) {
      throw new NotFoundException('Laboratoriya topilmadi');
    }

    return laboratory;
  }

  async update(id: string, updateLaboratoryDto: UpdateLaboratoryDto): Promise<Laboratory> {
    const laboratory = await this.findOne(id);
    Object.assign(laboratory, updateLaboratoryDto);
    return this.laboratoryRepository.save(laboratory);
  }

  async remove(id: string): Promise<void> {
    const laboratory = await this.findOne(id);
    // Soft delete
    laboratory.isActive = false;
    await this.laboratoryRepository.save(laboratory);
  }

  async toggle(id: string): Promise<Laboratory> {
    const laboratory = await this.findOne(id);
    laboratory.isActive = !laboratory.isActive;
    return this.laboratoryRepository.save(laboratory);
  }
}
