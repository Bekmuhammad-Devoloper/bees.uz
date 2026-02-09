import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Appointment } from './entities';
import { CreateAppointmentDto, UpdateAppointmentDto, DoctorUpdateAppointmentDto } from './dto';
import { AppointmentStatus } from 'src/common/enums';
import { DoctorService } from '../doctor/doctor.service';

@Injectable()
export class AppointmentService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    private doctorService: DoctorService,
  ) {}

  // ==================== USER ENDPOINTS ====================

  async createAppointment(userId: string, createDto: CreateAppointmentDto): Promise<Appointment> {
    // Shifokor mavjudligini tekshirish
    const doctor = await this.doctorService.findOne(createDto.doctorId);

    // Bo'sh vaqtni tekshirish
    const existingAppointment = await this.appointmentRepository.findOne({
      where: {
        doctorId: createDto.doctorId,
        appointmentDate: new Date(createDto.appointmentDate),
        appointmentTime: createDto.appointmentTime,
        status: In([AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED]),
      },
    });

    if (existingAppointment) {
      throw new BadRequestException('Bu vaqt band');
    }

    // Yangi qabul yaratish
    const appointment = this.appointmentRepository.create({
      ...createDto,
      patientId: userId,
      appointmentDate: new Date(createDto.appointmentDate),
      price: doctor.consultationPrice,
      clinicId: createDto.clinicId || doctor.clinicId || undefined,
    });

    return this.appointmentRepository.save(appointment);
  }

  async getUserAppointments(
    userId: string,
    status?: AppointmentStatus,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Appointment[]; total: number }> {
    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'doctorUser')
      .leftJoinAndSelect('doctor.category', 'category')
      .leftJoinAndSelect('appointment.clinic', 'clinic')
      .where('appointment.patientId = :userId', { userId });

    if (status) {
      queryBuilder.andWhere('appointment.status = :status', { status });
    }

    queryBuilder
      .orderBy('appointment.appointmentDate', 'DESC')
      .addOrderBy('appointment.appointmentTime', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async getUserAppointmentById(userId: string, appointmentId: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, patientId: userId },
      relations: ['doctor', 'doctor.user', 'doctor.category', 'clinic'],
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    return appointment;
  }

  async cancelAppointment(userId: string, appointmentId: string, reason?: string): Promise<Appointment> {
    const appointment = await this.getUserAppointmentById(userId, appointmentId);

    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new BadRequestException('Tugallangan qabulni bekor qilib bo\'lmaydi');
    }

    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Qabul allaqachon bekor qilingan');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    appointment.cancellationReason = reason || 'Bemor tomonidan bekor qilindi';
    appointment.cancelledAt = new Date();

    return this.appointmentRepository.save(appointment);
  }

  // ==================== DOCTOR ENDPOINTS ====================

  async getDoctorAppointments(
    doctorId: string,
    status?: AppointmentStatus,
    date?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Appointment[]; total: number }> {
    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.clinic', 'clinic')
      .where('appointment.doctorId = :doctorId', { doctorId });

    if (status) {
      queryBuilder.andWhere('appointment.status = :status', { status });
    }

    if (date) {
      queryBuilder.andWhere('appointment.appointmentDate = :date', { date: new Date(date) });
    }

    queryBuilder
      .orderBy('appointment.appointmentDate', 'ASC')
      .addOrderBy('appointment.appointmentTime', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async confirmAppointment(doctorId: string, appointmentId: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, doctorId },
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new BadRequestException('Faqat kutilayotgan qabullarni tasdiqlash mumkin');
    }

    appointment.status = AppointmentStatus.CONFIRMED;
    appointment.confirmedAt = new Date();

    return this.appointmentRepository.save(appointment);
  }

  async rejectAppointment(doctorId: string, appointmentId: string, reason: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, doctorId },
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    if (appointment.status !== AppointmentStatus.PENDING) {
      throw new BadRequestException('Faqat kutilayotgan qabullarni rad etish mumkin');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    appointment.cancellationReason = reason;
    appointment.cancelledAt = new Date();

    return this.appointmentRepository.save(appointment);
  }

  async completeAppointment(
    doctorId: string,
    appointmentId: string,
    doctorNotes?: string,
  ): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, doctorId },
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    if (appointment.status !== AppointmentStatus.CONFIRMED) {
      throw new BadRequestException('Faqat tasdiqlangan qabullarni tugallash mumkin');
    }

    appointment.status = AppointmentStatus.COMPLETED;
    appointment.completedAt = new Date();
    if (doctorNotes) {
      appointment.doctorNotes = doctorNotes;
    }

    // Shifokor statistikasini yangilash
    await this.doctorService.incrementPatientsCount(doctorId);

    return this.appointmentRepository.save(appointment);
  }

  // ==================== DOCTOR STATISTICS ====================

  async getDoctorTodayAppointments(doctorId: string): Promise<{
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await this.appointmentRepository.find({
      where: {
        doctorId,
        appointmentDate: today,
      },
    });

    return {
      total: appointments.length,
      pending: appointments.filter(a => a.status === AppointmentStatus.PENDING).length,
      confirmed: appointments.filter(a => a.status === AppointmentStatus.CONFIRMED).length,
      completed: appointments.filter(a => a.status === AppointmentStatus.COMPLETED).length,
    };
  }

  async getDoctorMonthlyStats(doctorId: string): Promise<{
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    totalEarnings: number;
  }> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    const appointments = await this.appointmentRepository.find({
      where: {
        doctorId,
        appointmentDate: Between(startOfMonth, endOfMonth),
      },
    });

    const completedAppointments = appointments.filter(a => a.status === AppointmentStatus.COMPLETED);

    return {
      totalAppointments: appointments.length,
      completedAppointments: completedAppointments.length,
      cancelledAppointments: appointments.filter(a => a.status === AppointmentStatus.CANCELLED).length,
      totalEarnings: completedAppointments.reduce((sum, a) => sum + (Number(a.price) || 0), 0),
    };
  }

  // ==================== ADMIN / RECEPTION ENDPOINTS ====================

  async getAllAppointments(
    page: number = 1,
    limit: number = 10,
    status?: AppointmentStatus,
    doctorId?: string,
    date?: string,
  ): Promise<{ data: Appointment[]; total: number }> {
    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'doctorUser')
      .leftJoinAndSelect('appointment.clinic', 'clinic');

    if (status) {
      queryBuilder.andWhere('appointment.status = :status', { status });
    }

    if (doctorId) {
      queryBuilder.andWhere('appointment.doctorId = :doctorId', { doctorId });
    }

    if (date) {
      queryBuilder.andWhere('appointment.appointmentDate = :date', { date: new Date(date) });
    }

    queryBuilder
      .orderBy('appointment.appointmentDate', 'DESC')
      .addOrderBy('appointment.appointmentTime', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async getAppointmentById(appointmentId: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId },
      relations: ['patient', 'doctor', 'doctor.user', 'doctor.category', 'clinic'],
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    return appointment;
  }

  // ==================== HELPER ====================

  async getBookedSlots(doctorId: string, date: Date): Promise<string[]> {
    const appointments = await this.appointmentRepository.find({
      where: {
        doctorId,
        appointmentDate: date,
        status: In([AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED]),
      },
      select: ['appointmentTime'],
    });

    return appointments.map(a => a.appointmentTime);
  }
}
