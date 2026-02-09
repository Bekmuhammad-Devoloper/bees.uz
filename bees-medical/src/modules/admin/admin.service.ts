import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, DataSource } from 'typeorm';
import { User } from '../user/entities';
import { Doctor } from '../doctor/entities';
import { Appointment } from '../appointment/entities';
import { Service, ServiceOrder } from '../service/entities';
import { HomeVisit } from '../driver/entities';
import { AppointmentStatus, Role, UserStatus } from 'src/common/enums';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    @InjectRepository(ServiceOrder)
    private serviceOrderRepository: Repository<ServiceOrder>,
    @InjectRepository(HomeVisit)
    private homeVisitRepository: Repository<HomeVisit>,
    private dataSource: DataSource,
  ) {}

  // ==================== DASHBOARD STATISTICS ====================

  async getDashboardStats(): Promise<{
    users: { total: number; thisMonth: number };
    doctors: { total: number; active: number };
    appointments: { total: number; today: number; thisMonth: number };
    revenue: { today: number; thisMonth: number };
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // Users
    const totalUsers = await this.userRepository.count({
      where: { role: Role.USER },
    });

    const usersThisMonth = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: Role.USER })
      .andWhere('user.createdAt >= :startOfMonth', { startOfMonth })
      .getCount();

    // Doctors
    const totalDoctors = await this.doctorRepository.count();
    const activeDoctors = await this.doctorRepository.count({
      where: { isActive: true },
    });

    // Appointments
    const totalAppointments = await this.appointmentRepository.count();

    const todayAppointments = await this.appointmentRepository.count({
      where: { appointmentDate: today },
    });

    const appointmentsThisMonth = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .where('appointment.appointmentDate >= :startOfMonth', { startOfMonth })
      .getCount();

    // Revenue (from completed appointments)
    const todayRevenue = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .select('SUM(appointment.price)', 'total')
      .where('appointment.appointmentDate = :today', { today })
      .andWhere('appointment.status = :status', { status: AppointmentStatus.COMPLETED })
      .getRawOne();

    const monthlyRevenue = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .select('SUM(appointment.price)', 'total')
      .where('appointment.appointmentDate >= :startOfMonth', { startOfMonth })
      .andWhere('appointment.status = :status', { status: AppointmentStatus.COMPLETED })
      .getRawOne();

    return {
      users: {
        total: totalUsers,
        thisMonth: usersThisMonth,
      },
      doctors: {
        total: totalDoctors,
        active: activeDoctors,
      },
      appointments: {
        total: totalAppointments,
        today: todayAppointments,
        thisMonth: appointmentsThisMonth,
      },
      revenue: {
        today: Number(todayRevenue?.total) || 0,
        thisMonth: Number(monthlyRevenue?.total) || 0,
      },
    };
  }

  // ==================== DETAILED STATS ====================

  async getAppointmentsByStatus(): Promise<Record<string, number>> {
    const stats = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .select('appointment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('appointment.status')
      .getRawMany();

    const result: Record<string, number> = {};
    stats.forEach(s => {
      result[s.status] = Number(s.count);
    });

    return result;
  }

  async getTopDoctors(limit: number = 10): Promise<any[]> {
    return this.doctorRepository.find({
      relations: ['user', 'category'],
      order: { patientsCount: 'DESC', rating: 'DESC' },
      take: limit,
    });
  }

  async getRecentAppointments(limit: number = 20): Promise<Appointment[]> {
    return this.appointmentRepository.find({
      relations: ['patient', 'doctor', 'doctor.user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getServiceOrderStats(): Promise<{
    total: number;
    pending: number;
    completed: number;
    revenue: number;
  }> {
    const total = await this.serviceOrderRepository.count();
    const pending = await this.serviceOrderRepository.count({
      where: { status: 'pending' as any },
    });
    const completed = await this.serviceOrderRepository.count({
      where: { status: 'completed' as any },
    });

    const revenue = await this.serviceOrderRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalPrice)', 'total')
      .where('order.status = :status', { status: 'completed' })
      .getRawOne();

    return {
      total,
      pending,
      completed,
      revenue: Number(revenue?.total) || 0,
    };
  }

  async getHomeVisitStats(): Promise<{
    total: number;
    pending: number;
    completed: number;
  }> {
    const total = await this.homeVisitRepository.count();
    const pending = await this.homeVisitRepository.count({
      where: { status: 'pending' as any },
    });
    const completed = await this.homeVisitRepository.count({
      where: { status: 'completed' as any },
    });

    return { total, pending, completed };
  }

  // ==================== USER MANAGEMENT ====================

  async getAllUsers(
    page: number = 1,
    limit: number = 20,
    role?: Role,
  ): Promise<{ data: User[]; total: number }> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    // Exclude deleted users
    queryBuilder.where('user.status != :deletedStatus', { deletedStatus: UserStatus.DELETED });

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }

    queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async changeUserRole(userId: string, newRole: Role): Promise<User | null> {
    await this.userRepository.update(userId, { role: newRole });
    return this.userRepository.findOne({ where: { id: userId } });
  }

  async toggleUserStatus(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    // Toggle status between VERIFIED and BLOCKED
    user.status = user.status === UserStatus.BLOCKED ? UserStatus.VERIFIED : UserStatus.BLOCKED;
    return this.userRepository.save(user);
  }

  async deleteUser(userId: string): Promise<{ success: boolean; message: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Doctor bilan bog'liq
      const doctor = await queryRunner.query(
        'SELECT id FROM doctors WHERE "userId" = $1', [userId]
      );
      if (doctor && doctor.length > 0) {
        await queryRunner.query('DELETE FROM doctor_schedules WHERE "doctorId" = $1', [doctor[0].id]);
        await queryRunner.query('DELETE FROM appointments WHERE "doctorId" = $1', [doctor[0].id]);
        await queryRunner.query('DELETE FROM doctors WHERE "userId" = $1', [userId]);
      }

      // 2. Boshqa bog'liq jadvallar
      await queryRunner.query('DELETE FROM role_requests WHERE user_id = $1', [userId]);
      await queryRunner.query('DELETE FROM notifications WHERE "userId" = $1', [userId]);
      
      // patient_visits ni appointments o'chirishdan oldin o'chirish kerak
      await queryRunner.query(`
        DELETE FROM patient_visits 
        WHERE "appointmentId" IN (
          SELECT id FROM appointments WHERE "patientId" = $1
        )
      `, [userId]);
      
      await queryRunner.query('DELETE FROM appointments WHERE "patientId" = $1', [userId]);
      await queryRunner.query('DELETE FROM service_orders WHERE "userId" = $1', [userId]);
      await queryRunner.query('DELETE FROM home_visits WHERE "patientId" = $1', [userId]);
      await queryRunner.query('DELETE FROM medical_cards WHERE "userId" = $1', [userId]);
      await queryRunner.query('DELETE FROM drivers WHERE "userId" = $1', [userId]);
      await queryRunner.query('DELETE FROM receptionists WHERE "userId" = $1', [userId]);
      await queryRunner.query('DELETE FROM lab_orders WHERE "userId" = $1', [userId]);

      // 3. User ni o'chirish
      await queryRunner.query('DELETE FROM users WHERE id = $1', [userId]);

      await queryRunner.commitTransaction();
      console.log(`User ${userId} muvaffaqiyatli o'chirildi`);

      return {
        success: true,
        message: 'Foydalanuvchi va barcha bog\'liq ma\'lumotlar o\'chirildi',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('User o\'chirishda xatolik:', error);
      throw new BadRequestException(`Foydalanuvchini o'chirishda xatolik: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }
}
