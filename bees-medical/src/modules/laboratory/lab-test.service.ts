import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LabTest } from './entities';
import { CreateLabTestDto, UpdateLabTestDto } from './dto';

@Injectable()
export class LabTestService {
  constructor(
    @InjectRepository(LabTest)
    private labTestRepository: Repository<LabTest>,
  ) {}

  async create(createLabTestDto: CreateLabTestDto): Promise<LabTest> {
    const labTest = this.labTestRepository.create(createLabTestDto);
    return this.labTestRepository.save(labTest);
  }

  async findAll(includeInactive: boolean = false): Promise<LabTest[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.labTestRepository.find({
      where,
      relations: ['category'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<LabTest> {
    const labTest = await this.labTestRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!labTest) {
      throw new NotFoundException('Tahlil turi topilmadi');
    }

    return labTest;
  }

  async findByCategory(categoryId: string): Promise<LabTest[]> {
    return this.labTestRepository.find({
      where: { categoryId, isActive: true },
      order: { name: 'ASC' },
    });
  }

  async update(id: string, updateLabTestDto: UpdateLabTestDto): Promise<LabTest> {
    const labTest = await this.findOne(id);
    Object.assign(labTest, updateLabTestDto);
    return this.labTestRepository.save(labTest);
  }

  async remove(id: string): Promise<void> {
    const labTest = await this.findOne(id);
    // Soft delete
    labTest.isActive = false;
    await this.labTestRepository.save(labTest);
  }

  async findByIds(ids: string[]): Promise<LabTest[]> {
    return this.labTestRepository.findByIds(ids);
  }
}
