import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor, DoctorSchedule } from './entities';
import { CreateDoctorDto, UpdateDoctorDto, CreateScheduleDto, DoctorResponseDto } from './dto';
import { DayOfWeek, Role } from 'src/common/enums';
import { User } from '../user/entities';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    @InjectRepository(DoctorSchedule)
    private scheduleRepository: Repository<DoctorSchedule>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // ==================== DOCTOR CRUD ====================

  async create(createDoctorDto: CreateDoctorDto): Promise<DoctorResponseDto> {
    const { schedules, ...doctorData } = createDoctorDto;

    // Mavjud shifokor tekshirish
    const existingDoctor = await this.doctorRepository.findOne({
      where: { userId: doctorData.userId }
    });
    if (existingDoctor) {
      throw new ConflictException('Bu foydalanuvchi allaqachon shifokor sifatida ro\'yxatdan o\'tgan');
    }

    // User mavjudligini tekshirish
    const user = await this.userRepository.findOne({
      where: { id: doctorData.userId }
    });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const doctor = this.doctorRepository.create(doctorData);
    const savedDoctor = await this.doctorRepository.save(doctor);

    // Userning rolini doctor ga o'zgartirish
    user.role = Role.DOCTOR;
    await this.userRepository.save(user);

    // Ish jadvalini saqlash
    if (schedules && schedules.length > 0) {
      await this.createSchedules(savedDoctor.id, schedules);
    }

    return this.findOne(savedDoctor.id);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    categoryId?: string,
    search?: string,
  ): Promise<{ data: DoctorResponseDto[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.doctorRepository.createQueryBuilder('doctor')
      .leftJoinAndSelect('doctor.user', 'user')
      .leftJoinAndSelect('doctor.category', 'category')
      .leftJoinAndSelect('doctor.clinic', 'clinic')
      .leftJoinAndSelect('doctor.schedules', 'schedules')
      .where('doctor.isActive = :isActive', { isActive: true })
      .andWhere('user.role = :role', { role: Role.DOCTOR });

    if (categoryId) {
      queryBuilder.andWhere('doctor.categoryId = :categoryId', { categoryId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(doctor.specialization ILIKE :search OR doctor.fullName ILIKE :search OR user.name ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    queryBuilder
      .orderBy('doctor.rating', 'DESC')
      .addOrderBy('doctor.patientsCount', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data: data.map(d => DoctorResponseDto.fromEntity(d)),
      total,
      page,
      limit
    };
  }

  async findOne(id: string): Promise<DoctorResponseDto> {
    const doctor = await this.doctorRepository.findOne({
      where: { id },
      relations: ['user', 'category', 'clinic', 'schedules'],
    });
    if (!doctor) {
      throw new NotFoundException('Shifokor topilmadi');
    }
    return DoctorResponseDto.fromEntity(doctor);
  }

  async findByUserId(userId: string): Promise<Doctor> {
    const doctor = await this.doctorRepository.findOne({
      where: { userId },
      relations: ['user', 'category', 'clinic', 'schedules'],
    });
    if (!doctor) {
      throw new NotFoundException('Shifokor topilmadi');
    }
    return doctor;
  }

  async update(id: string, updateDoctorDto: UpdateDoctorDto): Promise<DoctorResponseDto> {
    const doctor = await this.findOne(id);
    const { schedules, ...updateData } = updateDoctorDto;

    await this.doctorRepository.update(id, updateData);

    if (schedules) {
      await this.scheduleRepository.delete({ doctorId: id });
      await this.createSchedules(id, schedules);
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const doctor = await this.findOne(id);
    await this.doctorRepository.update(id, { isActive: false });
  }

  // ==================== SCHEDULE MANAGEMENT ====================

  async createSchedules(doctorId: string, schedules: CreateScheduleDto[]): Promise<DoctorSchedule[]> {
    const scheduleEntities = schedules.map(schedule =>
      this.scheduleRepository.create({
        ...schedule,
        doctorId,
      })
    );
    return this.scheduleRepository.save(scheduleEntities);
  }

  async getSchedule(doctorId: string): Promise<DoctorSchedule[]> {
    return this.scheduleRepository.find({
      where: { doctorId, isActive: true },
      order: { dayOfWeek: 'ASC' },
    });
  }

  async updateSchedule(doctorId: string, scheduleId: string, updateData: Partial<CreateScheduleDto>): Promise<DoctorSchedule | null> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId, doctorId },
    });
    if (!schedule) {
      throw new NotFoundException('Jadval topilmadi');
    }

    await this.scheduleRepository.update(scheduleId, updateData);
    return this.scheduleRepository.findOne({ where: { id: scheduleId } });
  }

  async deleteSchedule(doctorId: string, scheduleId: string): Promise<void> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId, doctorId },
    });
    if (!schedule) {
      throw new NotFoundException('Jadval topilmadi');
    }
    await this.scheduleRepository.delete(scheduleId);
  }

  // ==================== AVAILABLE SLOTS ====================

  async getAvailableSlots(doctorId: string, date: Date): Promise<string[]> {
    const dayOfWeek = this.getDayOfWeek(date);

    const schedule = await this.scheduleRepository.findOne({
      where: { doctorId, dayOfWeek, isActive: true },
    });

    if (!schedule) {
      return []; // Bu kunda shifokor ishlamaydi
    }

    const slots = this.generateTimeSlots(
      schedule.startTime,
      schedule.endTime,
      schedule.slotDuration,
      schedule.breakStartTime,
      schedule.breakEndTime,
    );

    // Band vaqtlarni olib tashlash (Appointment moduldan)
    // Bu qism Appointment service bilan integratsiya qilinadi

    return slots;
  }

  private getDayOfWeek(date: Date): DayOfWeek {
    const days = [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
    ];
    return days[date.getDay()];
  }

  private generateTimeSlots(
    startTime: string,
    endTime: string,
    slotDuration: number,
    breakStartTime?: string,
    breakEndTime?: string,
  ): string[] {
    const slots: string[] = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    while (currentMinutes + slotDuration <= endMinutes) {
      const hour = Math.floor(currentMinutes / 60);
      const minute = currentMinutes % 60;
      const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

      // Tanaffus vaqtini tekshirish
      if (!this.isBreakTime(timeSlot, breakStartTime, breakEndTime)) {
        slots.push(timeSlot);
      }

      currentMinutes += slotDuration;
    }

    return slots;
  }

  private isBreakTime(time: string, breakStartTime?: string, breakEndTime?: string): boolean {
    if (!breakStartTime || !breakEndTime) {
      return false;
    }

    const [hour, minute] = time.split(':').map(Number);
    const timeMinutes = hour * 60 + minute;

    const [startH, startM] = breakStartTime.split(':').map(Number);
    const [endH, endM] = breakEndTime.split(':').map(Number);

    const breakStartMinutes = startH * 60 + startM;
    const breakEndMinutes = endH * 60 + endM;

    return timeMinutes >= breakStartMinutes && timeMinutes < breakEndMinutes;
  }

  // ==================== STATISTICS ====================

  async updateRating(doctorId: string, newRating: number): Promise<void> {
    const doctor = await this.findOne(doctorId);
    const totalRating = doctor.rating * doctor.reviewsCount + newRating;
    const newReviewsCount = doctor.reviewsCount + 1;
    const avgRating = totalRating / newReviewsCount;

    await this.doctorRepository.update(doctorId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewsCount: newReviewsCount,
    });
  }

  async incrementPatientsCount(doctorId: string): Promise<void> {
    await this.doctorRepository.increment({ id: doctorId }, 'patientsCount', 1);
  }

  async getStatistics(doctorId: string): Promise<{
    totalPatients: number;
    rating: number;
    reviewsCount: number;
  }> {
    const doctor = await this.findOne(doctorId);
    return {
      totalPatients: doctor.patientsCount,
      rating: doctor.rating,
      reviewsCount: doctor.reviewsCount,
    };
  }
}
