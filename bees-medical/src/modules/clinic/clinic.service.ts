import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Clinic } from './entities';
import { CreateClinicDto, UpdateClinicDto, ClinicResponseDto } from './dto';

@Injectable()
export class ClinicService {
  constructor(
    @InjectRepository(Clinic)
    private clinicRepository: Repository<Clinic>,
  ) {}

  async create(createClinicDto: CreateClinicDto): Promise<ClinicResponseDto> {
    // Mavjud klinika tekshirish (telefon bo'yicha)
    const existingClinic = await this.clinicRepository.findOne({
      where: { phone: createClinicDto.phone },
    });

    if (existingClinic) {
      throw new ConflictException('Bu telefon raqamli klinika allaqachon mavjud');
    }

    const clinic = this.clinicRepository.create(createClinicDto);
    const savedClinic = await this.clinicRepository.save(clinic);
    return ClinicResponseDto.fromEntity(savedClinic);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{ data: ClinicResponseDto[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.clinicRepository.createQueryBuilder('clinic')
      .leftJoin('clinic.doctors', 'doctors')
      .addSelect('COUNT(doctors.id)', 'doctorsCount')
      .where('clinic.isActive = :isActive', { isActive: true })
      .groupBy('clinic.id');

    if (search) {
      queryBuilder.andWhere(
        '(clinic.name ILIKE :search OR clinic.address ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder
      .orderBy('clinic.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const rawResults = await queryBuilder.getRawAndEntities();
    const total = await this.clinicRepository.count({ where: { isActive: true } });

    const data = rawResults.entities.map((clinic, index) => {
      const doctorsCount = parseInt(rawResults.raw[index]?.doctorsCount || '0', 10);
      return ClinicResponseDto.fromEntity(clinic, doctorsCount);
    });

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<ClinicResponseDto> {
    const clinic = await this.clinicRepository.findOne({
      where: { id },
      relations: ['doctors'],
    });

    if (!clinic) {
      throw new NotFoundException('Klinika topilmadi');
    }

    return ClinicResponseDto.fromEntity(clinic);
  }

  async update(id: string, updateClinicDto: UpdateClinicDto): Promise<ClinicResponseDto> {
    const clinic = await this.clinicRepository.findOne({ where: { id } });

    if (!clinic) {
      throw new NotFoundException('Klinika topilmadi');
    }

    // Telefon raqami o'zgartirilayotgan bo'lsa, takrorlanmasligini tekshirish
    if (updateClinicDto.phone && updateClinicDto.phone !== clinic.phone) {
      const existingClinic = await this.clinicRepository.findOne({
        where: { phone: updateClinicDto.phone },
      });
      if (existingClinic) {
        throw new ConflictException('Bu telefon raqamli klinika allaqachon mavjud');
      }
    }

    Object.assign(clinic, updateClinicDto);
    const updatedClinic = await this.clinicRepository.save(clinic);
    return ClinicResponseDto.fromEntity(updatedClinic);
  }

  async remove(id: string): Promise<void> {
    const clinic = await this.clinicRepository.findOne({ where: { id } });

    if (!clinic) {
      throw new NotFoundException('Klinika topilmadi');
    }

    // Soft delete - faqat isActive ni false qilish
    clinic.isActive = false;
    await this.clinicRepository.save(clinic);
  }

  async hardRemove(id: string): Promise<void> {
    const clinic = await this.clinicRepository.findOne({ where: { id } });

    if (!clinic) {
      throw new NotFoundException('Klinika topilmadi');
    }

    await this.clinicRepository.remove(clinic);
  }
}
