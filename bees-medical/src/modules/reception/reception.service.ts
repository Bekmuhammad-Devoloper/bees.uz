import { Injectable, NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Receptionist, PatientVisit, VisitStatus } from './entities';
import { Appointment } from '../appointment/entities';
import { AppointmentStatus } from 'src/common/enums';
import { User } from '../user/entities';
import { Role } from 'src/common/enums';

@Injectable()
export class ReceptionService {
  constructor(
    @InjectRepository(Receptionist)
    private receptionistRepository: Repository<Receptionist>,
    @InjectRepository(PatientVisit)
    private visitRepository: Repository<PatientVisit>,
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // ==================== RECEPTIONIST MANAGEMENT ====================

  async createReceptionist(userId: string, clinicId?: string, doctorIds?: string[]): Promise<Receptionist> {
    const receptionist = this.receptionistRepository.create({
      userId,
      clinicId,
      assignedDoctorIds: doctorIds || [],
    });
    return this.receptionistRepository.save(receptionist);
  }

  async getReceptionistByUserId(userId: string): Promise<Receptionist> {
    const receptionist = await this.receptionistRepository.findOne({
      where: { userId },
      relations: ['user', 'clinic'],
    });
    if (!receptionist) {
      throw new NotFoundException('Qabulxona xodimi topilmadi');
    }
    return receptionist;
  }

  async assignDoctors(receptionistId: string, doctorIds: string[]): Promise<Receptionist> {
    const receptionist = await this.receptionistRepository.findOne({
      where: { id: receptionistId },
    });
    if (!receptionist) {
      throw new NotFoundException('Qabulxona xodimi topilmadi');
    }

    receptionist.assignedDoctorIds = doctorIds;
    return this.receptionistRepository.save(receptionist);
  }

  // ==================== TODAY'S APPOINTMENTS ====================

  async getTodayAppointments(userId: string): Promise<Appointment[]> {
    // Admin tekshirish
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const isAdmin = user?.role === Role.ADMIN;

    // Bugungi sanani O'zbekiston vaqtida olish (UTC+5)
    // Server allaqachon UTC+5 da, shuning uchun to'g'ridan-to'g'ri local sanani olamiz
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    console.log('📅 [Reception] Today (Server local):', todayStr, '| Server time:', now.toLocaleString());

    // Admin barcha qabullarni ko'radi (barcha statuslar)
    if (isAdmin) {
      return this.appointmentRepository
        .createQueryBuilder('appointment')
        .leftJoinAndSelect('appointment.patient', 'patient')
        .leftJoinAndSelect('appointment.doctor', 'doctor')
        .leftJoinAndSelect('doctor.user', 'doctorUser')
        .where('DATE(appointment.appointmentDate) = :today', { today: todayStr })
        .orderBy('appointment.appointmentTime', 'ASC')
        .getMany();
    }

    // Receptionist faqat tayinlangan shifokorlar qabullarini ko'radi
    // Agar tayinlangan shifokorlar bo'lmasa, barcha qabullarni ko'rsatadi
    let receptionist: Receptionist | null = null;
    try {
      receptionist = await this.getReceptionistByUserId(userId);
    } catch (error) {
      // Receptionist topilmadi - yangi yaratamiz
      receptionist = await this.createReceptionist(userId);
    }

    // Agar tayinlangan shifokorlar bo'lmasa, barcha qabullarni ko'rsat
    if (!receptionist.assignedDoctorIds || receptionist.assignedDoctorIds.length === 0) {
      return this.appointmentRepository
        .createQueryBuilder('appointment')
        .leftJoinAndSelect('appointment.patient', 'patient')
        .leftJoinAndSelect('appointment.doctor', 'doctor')
        .leftJoinAndSelect('doctor.user', 'doctorUser')
        .where('DATE(appointment.appointmentDate) = :today', { today: todayStr })
        .orderBy('appointment.appointmentTime', 'ASC')
        .getMany();
    }

    return this.appointmentRepository
      .createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'doctorUser')
      .where('DATE(appointment.appointmentDate) = :today', { today: todayStr })
      .andWhere('appointment.doctorId IN (:...doctorIds)', { doctorIds: receptionist.assignedDoctorIds })
      .orderBy('appointment.appointmentTime', 'ASC')
      .getMany();
  }

  // ==================== PATIENT VISIT MANAGEMENT ====================

  async registerArrival(userId: string, appointmentId: string): Promise<PatientVisit> {
    // Admin tekshirish
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const isAdmin = user?.role === Role.ADMIN;

    // Agar admin bo'lmasa, receptionist tekshirish
    let receptionist: Receptionist | null = null;
    if (!isAdmin) {
      receptionist = await this.getReceptionistByUserId(userId);
    }

    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId },
    });

    if (!appointment) {
      throw new NotFoundException('Qabul topilmadi');
    }

    // Tayinlangan shifokorlarni tekshirish (faqat receptionist uchun)
    if (!isAdmin && receptionist && !receptionist.assignedDoctorIds.includes(appointment.doctorId)) {
      throw new ForbiddenException('Bu shifokor sizga tayinlanmagan');
    }

    // Mavjud visitni tekshirish
    let visit = await this.visitRepository.findOne({
      where: { appointmentId },
    });

    if (visit) {
      visit.arrivedAt = new Date();
      visit.status = VisitStatus.WAITING;
    } else {
      visit = this.visitRepository.create({
        appointmentId,
        status: VisitStatus.WAITING,
        arrivedAt: new Date(),
        registeredById: userId,
      });
    }

    return this.visitRepository.save(visit);
  }

  async startVisit(userId: string, visitId: string): Promise<PatientVisit> {
    // Avval visit ID bo'yicha qidirish
    let visit = await this.visitRepository.findOne({
      where: { id: visitId },
      relations: ['appointment'],
    });

    // Agar topilmasa, appointmentId sifatida qidirish
    if (!visit) {
      visit = await this.visitRepository.findOne({
        where: { appointmentId: visitId },
        relations: ['appointment'],
      });
    }

    if (!visit) {
      throw new NotFoundException('Visit topilmadi');
    }

    visit.status = VisitStatus.IN_PROGRESS;
    visit.startedAt = new Date();

    return this.visitRepository.save(visit);
  }

  async completeVisit(userId: string, visitId: string): Promise<PatientVisit> {
    // Avval visit ID bo'yicha qidirish
    let visit = await this.visitRepository.findOne({
      where: { id: visitId },
      relations: ['appointment'],
    });

    // Agar topilmasa, appointmentId sifatida qidirish
    if (!visit) {
      visit = await this.visitRepository.findOne({
        where: { appointmentId: visitId },
        relations: ['appointment'],
      });
    }

    if (!visit) {
      throw new NotFoundException('Visit topilmadi');
    }

    visit.status = VisitStatus.COMPLETED;
    visit.completedAt = new Date();

    // Appointmentni ham tugallangan deb belgilash
    await this.appointmentRepository.update(visit.appointmentId, {
      status: AppointmentStatus.COMPLETED,
      completedAt: new Date(),
    });

    return this.visitRepository.save(visit);
  }

  async markNoShow(userId: string, appointmentId: string): Promise<PatientVisit> {
    try {
      // Avval appointmentni tekshirish
      const appointment = await this.appointmentRepository.findOne({
        where: { id: appointmentId },
      });

      if (!appointment) {
        throw new NotFoundException('Qabul topilmadi');
      }

      let visit = await this.visitRepository.findOne({
        where: { appointmentId },
      });

      if (!visit) {
        visit = this.visitRepository.create({
          appointmentId,
          status: VisitStatus.NO_SHOW,
          registeredById: userId,
        });
      } else {
        visit.status = VisitStatus.NO_SHOW;
      }

      // Appointmentni bekor qilish
      await this.appointmentRepository.update(appointmentId, {
        status: AppointmentStatus.CANCELLED,
        cancellationReason: 'Bemor kelmadi',
        cancelledAt: new Date(),
      });

      return this.visitRepository.save(visit);
    } catch (err) {
      // Log full error on server for debugging
      // eslint-disable-next-line no-console
      console.error('Error in markNoShow:', err);
      // Re-throw HttpException as-is (NotFoundException, etc.)
      if (err instanceof NotFoundException || err instanceof ForbiddenException) {
        throw err;
      }
      // Re-throw a HTTP exception so the global filter includes the message
      throw new InternalServerErrorException((err as any)?.message || 'Xatolik yuz berdi');
    }
  }

  // ==================== STATISTICS ====================

  async getTodayStats(userId: string, period: string = 'day'): Promise<{
    total: number;
    waiting: number;
    inProgress: number;
    completed: number;
    noShow: number;
  }> {
    // Admin tekshirish
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const isAdmin = user?.role === Role.ADMIN;

    // Bugungi sanani server local vaqtida olish (server UTC+5 da)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    // Period bo'yicha boshlanish sanasini hisoblash
    let dateFrom = todayStr;
    if (period === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFrom = `${weekAgo.getFullYear()}-${String(weekAgo.getMonth() + 1).padStart(2, '0')}-${String(weekAgo.getDate()).padStart(2, '0')}`;
    } else if (period === 'month') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFrom = `${monthAgo.getFullYear()}-${String(monthAgo.getMonth() + 1).padStart(2, '0')}-${String(monthAgo.getDate()).padStart(2, '0')}`;
    }

    console.log('📊 [Reception Stats] Period:', period, '| From:', dateFrom, '| To:', todayStr, '| Server time:', now.toLocaleString());

    let appointments: Appointment[];

    const dateCondition = period === 'day'
      ? 'DATE(appointment.appointmentDate) = :today'
      : 'DATE(appointment.appointmentDate) >= :dateFrom AND DATE(appointment.appointmentDate) <= :today';
    const dateParams = period === 'day'
      ? { today: todayStr }
      : { dateFrom, today: todayStr };

    if (isAdmin) {
      appointments = await this.appointmentRepository
        .createQueryBuilder('appointment')
        .where(dateCondition, dateParams)
        .getMany();
    } else {
      let receptionist: Receptionist | null = null;
      try {
        receptionist = await this.getReceptionistByUserId(userId);
      } catch (error) {
        receptionist = await this.createReceptionist(userId);
      }

      if (!receptionist.assignedDoctorIds || receptionist.assignedDoctorIds.length === 0) {
        appointments = await this.appointmentRepository
          .createQueryBuilder('appointment')
          .where(dateCondition, dateParams)
          .getMany();
      } else {
        appointments = await this.appointmentRepository
          .createQueryBuilder('appointment')
          .where(dateCondition, dateParams)
          .andWhere('appointment.doctorId IN (:...doctorIds)', { doctorIds: receptionist.assignedDoctorIds })
          .getMany();
      }
    }

    const appointmentIds = appointments.map(a => a.id);

    const visits = appointmentIds.length > 0 
      ? await this.visitRepository.find({
          where: { appointmentId: In(appointmentIds) },
        })
      : [];

    // Statistikani appointment statusidan hisoblash
    const pending = appointments.filter(a => a.status === AppointmentStatus.PENDING || a.status === AppointmentStatus.CONFIRMED).length;
    const completed = appointments.filter(a => a.status === AppointmentStatus.COMPLETED).length;
    const cancelled = appointments.filter(a => a.status === AppointmentStatus.CANCELLED).length;

    return {
      total: appointments.length,
      waiting: pending, // Kutilmoqda = pending + confirmed
      inProgress: visits.filter(v => v.status === VisitStatus.IN_PROGRESS).length,
      completed: completed,
      noShow: cancelled, // Kelmadi = cancelled
    };
  }

  async getVisitHistory(
    userId: string,
    page: number = 1,
    limit: number = 20,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<{ data: any[]; total: number }> {
    // Admin tekshirish
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const isAdmin = user?.role === Role.ADMIN;

    const queryBuilder = this.appointmentRepository.createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .leftJoinAndSelect('doctor.user', 'doctorUser')
      .orderBy('appointment.appointmentDate', 'DESC')
      .addOrderBy('appointment.appointmentTime', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    // Sana filtrlari
    if (dateFrom) {
      queryBuilder.andWhere('appointment.appointmentDate >= :dateFrom', { dateFrom });
    }
    if (dateTo) {
      queryBuilder.andWhere('appointment.appointmentDate <= :dateTo', { dateTo });
    }

    // Agar admin bo'lmasa, faqat tayinlangan shifokorlar uchun filter qilish
    if (!isAdmin) {
      try {
        const receptionist = await this.getReceptionistByUserId(userId);
        if (receptionist.assignedDoctorIds && receptionist.assignedDoctorIds.length > 0) {
          queryBuilder.andWhere('appointment.doctorId IN (:...doctorIds)', { doctorIds: receptionist.assignedDoctorIds });
        }
      } catch (error) {
        // Receptionist topilmasa, barcha qabullarni ko'rsat
      }
    }

    const [appointments, total] = await queryBuilder.getManyAndCount();
    
    // Frontend kutgan formatga o'girish
    const data = appointments.map(apt => ({
      id: apt.id,
      appointment: {
        id: apt.id,
        appointmentDate: apt.appointmentDate,
        appointmentTime: apt.appointmentTime,
        patient: apt.patient,
        doctor: apt.doctor,
      },
      status: apt.status,
      createdAt: apt.createdAt,
      arrivedAt: null,
      startedAt: null,
      completedAt: apt.completedAt,
    }));

    return { data, total };
  }
}
