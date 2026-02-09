import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Raw, IsNull } from 'typeorm';
import { Driver, HomeVisit } from './entities';
import { HomeVisitStatus } from 'src/common/enums';
import { Doctor } from '../doctor/entities';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private driverRepository: Repository<Driver>,
    @InjectRepository(HomeVisit)
    private homeVisitRepository: Repository<HomeVisit>,
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
  ) {}

  // ==================== DRIVER MANAGEMENT ====================

  async createDriver(userId: string, data: Partial<Driver>): Promise<Driver> {
    const driver = this.driverRepository.create({
      userId,
      ...data,
    });
    return this.driverRepository.save(driver);
  }

  async getDriverByUserId(userId: string): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
    if (!driver) {
      throw new NotFoundException('Haydovchi topilmadi');
    }
    return driver;
  }

  // Xatolik tashlamasdan driver izlash
  private async findDriverByUserId(userId: string): Promise<Driver | null> {
    return this.driverRepository.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async updateAvailability(userId: string, isAvailable: boolean): Promise<Driver> {
    const driver = await this.getDriverByUserId(userId);
    driver.isAvailable = isAvailable;
    return this.driverRepository.save(driver);
  }

  async updateDriverAvailabilityById(driverId: string, isAvailable: boolean): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: ['user'],
    });
    if (!driver) {
      throw new NotFoundException('Haydovchi topilmadi');
    }
    driver.isAvailable = isAvailable;
    return this.driverRepository.save(driver);
  }

  async getAllDrivers(): Promise<Driver[]> {
    return this.driverRepository.find({
      where: { isActive: true },
      relations: ['user'],
    });
  }

  async getAvailableDrivers(): Promise<Driver[]> {
    return this.driverRepository.find({
      where: { isActive: true, isAvailable: true },
      relations: ['user'],
    });
  }

  // ==================== HOME VISIT - RECEPTION ====================

  async createHomeVisit(
    patientId: string,
    address: string,
    phone: string,
    visitDate: string,
    visitTime: string,
    reason?: string,
    landmark?: string,
    doctorId?: string,
  ): Promise<HomeVisit> {
    const homeVisit = this.homeVisitRepository.create({
      patientId,
      address,
      phone,
      visitDate: new Date(visitDate),
      visitTime,
      reason,
      landmark,
      doctorId: doctorId || undefined,
    });
    return this.homeVisitRepository.save(homeVisit);
  }

  async assignDriver(
    homeVisitId: string,
    driverId: string,
    assignedById: string,
  ): Promise<HomeVisit> {
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
    });

    if (!driver) {
      throw new NotFoundException('Haydovchi topilmadi');
    }

    homeVisit.driverId = driverId;
    homeVisit.assignedById = assignedById;
    homeVisit.assignedAt = new Date();
    homeVisit.status = HomeVisitStatus.ASSIGNED;

    // Haydovchini band qilish
    driver.isAvailable = false;
    await this.driverRepository.save(driver);

    return this.homeVisitRepository.save(homeVisit);
  }

  async getPendingHomeVisits(): Promise<HomeVisit[]> {
    return this.homeVisitRepository.find({
      where: { status: HomeVisitStatus.PENDING },
      relations: ['patient'],
      order: { visitDate: 'ASC', visitTime: 'ASC' },
    });
  }

  // ==================== HOME VISIT - DRIVER ====================

  async getMyHomeVisits(userId: string): Promise<HomeVisit[]> {
    const driver = await this.findDriverByUserId(userId);

    // Driver'ga tayinlangan visitlar + hali tayinlanmagan (pending) visitlar
    const qb = this.homeVisitRepository.createQueryBuilder('hv')
      .leftJoinAndSelect('hv.patient', 'patient')
      .leftJoinAndSelect('hv.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'driverUser');

    if (driver) {
      // O'ziga tayinlangan + tayinlanmagan pending visitlar
      qb.where(
        '(hv.driverId = :driverId OR (hv.driverId IS NULL AND hv.status = :pending))',
        { driverId: driver.id, pending: HomeVisitStatus.PENDING },
      );
    } else {
      // Driver entity yo'q bo'lsa, faqat tayinlanmagan pending visitlar
      qb.where('hv.driverId IS NULL AND hv.status = :pending', { pending: HomeVisitStatus.PENDING });
    }

    qb.orderBy('hv.visitDate', 'DESC').addOrderBy('hv.visitTime', 'DESC');

    return qb.getMany();
  }

  async getTodayHomeVisits(userId: string): Promise<HomeVisit[]> {
    const driver = await this.findDriverByUserId(userId);

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // 'YYYY-MM-DD'

    const qb = this.homeVisitRepository.createQueryBuilder('hv')
      .leftJoinAndSelect('hv.patient', 'patient')
      .leftJoinAndSelect('hv.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'driverUser')
      .where('hv.visitDate = :date', { date: todayStr });

    if (driver) {
      qb.andWhere(
        '(hv.driverId = :driverId OR (hv.driverId IS NULL AND hv.status = :pending))',
        { driverId: driver.id, pending: HomeVisitStatus.PENDING },
      );
    } else {
      qb.andWhere('hv.driverId IS NULL AND hv.status = :pending', { pending: HomeVisitStatus.PENDING });
    }

    qb.orderBy('hv.visitTime', 'ASC');

    return qb.getMany();
  }

  async startTrip(userId: string, homeVisitId: string): Promise<HomeVisit> {
    // Avval homeVisit ni topamiz
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    // Agar driver bo'lsa, o'ziga tegishliligini tekshiramiz
    try {
      const driver = await this.getDriverByUserId(userId);
      if (homeVisit.driverId !== driver.id) {
        throw new BadRequestException('Bu chaqiruv sizga tegishli emas');
      }
    } catch (e) {
      // Admin bo'lsa, tekshirishni o'tkazib yuboramiz
    }

    if (homeVisit.status !== HomeVisitStatus.ASSIGNED) {
      throw new BadRequestException('Bu chaqiruv boshlanmadi');
    }

    homeVisit.status = HomeVisitStatus.ON_THE_WAY;
    homeVisit.startedAt = new Date();

    return this.homeVisitRepository.save(homeVisit);
  }

  async arrivedAtDestination(userId: string, homeVisitId: string): Promise<HomeVisit> {
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    // Agar driver bo'lsa, o'ziga tegishliligini tekshiramiz
    try {
      const driver = await this.getDriverByUserId(userId);
      if (homeVisit.driverId !== driver.id) {
        throw new BadRequestException('Bu chaqiruv sizga tegishli emas');
      }
    } catch (e) {
      // Admin bo'lsa, tekshirishni o'tkazib yuboramiz
    }

    homeVisit.status = HomeVisitStatus.ARRIVED;
    homeVisit.arrivedAt = new Date();

    return this.homeVisitRepository.save(homeVisit);
  }

  async completeHomeVisit(userId: string, homeVisitId: string): Promise<HomeVisit> {
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
      relations: ['driver'],
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    // Agar driver bo'lsa, o'ziga tegishliligini tekshiramiz
    let driver;
    try {
      driver = await this.getDriverByUserId(userId);
      if (homeVisit.driverId !== driver.id) {
        throw new BadRequestException('Bu chaqiruv sizga tegishli emas');
      }
    } catch (e) {
      // Admin bo'lsa, driver ni homeVisit dan olamiz
      driver = await this.driverRepository.findOne({ where: { id: homeVisit.driverId } });
    }

    homeVisit.status = HomeVisitStatus.COMPLETED;
    homeVisit.completedAt = new Date();

    // Haydovchini bo'sh qilish
    if (driver) {
      driver.isAvailable = true;
      await this.driverRepository.save(driver);
    }

    return this.homeVisitRepository.save(homeVisit);
  }

  async cancelHomeVisit(userId: string, homeVisitId: string): Promise<HomeVisit> {
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
      relations: ['driver'],
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    let driver;
    try {
      driver = await this.getDriverByUserId(userId);
      if (homeVisit.driverId !== driver.id) {
        throw new BadRequestException('Bu chaqiruv sizga tegishli emas');
      }
    } catch (e) {
      // Admin bo'lsa, tekshirishni o'tkazib yuboramiz
      if (homeVisit.driverId) {
        driver = await this.driverRepository.findOne({ where: { id: homeVisit.driverId } });
      }
    }

    homeVisit.status = HomeVisitStatus.CANCELLED;

    // Haydovchini bo'sh qilish
    if (driver) {
      driver.isAvailable = true;
      await this.driverRepository.save(driver);
    }

    return this.homeVisitRepository.save(homeVisit);
  }

  // ==================== STATISTICS ====================

  // ==================== PATIENT HOME VISITS ====================

  async getPatientHomeVisits(patientId: string): Promise<HomeVisit[]> {
    return this.homeVisitRepository.find({
      where: { patientId },
      relations: ['patient', 'driver', 'driver.user'],
      order: { visitDate: 'DESC', visitTime: 'DESC' },
    });
  }

  async getDoctorHomeVisits(userId: string): Promise<HomeVisit[]> {
    // userId orqali doctor entity ni topamiz
    const doctor = await this.doctorRepository.findOne({
      where: { userId },
    });

    // Shifokorga tayinlangan + hali tayinlanmagan visitlar
    const qb = this.homeVisitRepository.createQueryBuilder('hv')
      .leftJoinAndSelect('hv.patient', 'patient')
      .leftJoinAndSelect('hv.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'driverUser');

    if (doctor) {
      qb.where(
        '(hv.doctorId = :doctorId OR hv.doctorId IS NULL)',
        { doctorId: doctor.id },
      );
    } else {
      // Doctor entity topilmasa, faqat tayinlanmagan visitlar
      qb.where('hv.doctorId IS NULL');
    }

    qb.orderBy('hv.visitDate', 'DESC').addOrderBy('hv.visitTime', 'DESC');

    return qb.getMany();
  }

  async cancelHomeVisitByPatient(patientId: string, homeVisitId: string): Promise<HomeVisit> {
    const homeVisit = await this.homeVisitRepository.findOne({
      where: { id: homeVisitId },
      relations: ['driver'],
    });

    if (!homeVisit) {
      throw new NotFoundException('Uyga chaqiruv topilmadi');
    }

    if (homeVisit.patientId !== patientId) {
      throw new BadRequestException('Bu chaqiruv sizga tegishli emas');
    }

    if (
      homeVisit.status !== HomeVisitStatus.PENDING &&
      homeVisit.status !== HomeVisitStatus.ASSIGNED
    ) {
      throw new BadRequestException('Bu chaqiruvni bekor qilib bo\'lmaydi');
    }

    homeVisit.status = HomeVisitStatus.CANCELLED;

    // Agar haydovchi tayinlangan bo'lsa, uni bo'sh qilish
    if (homeVisit.driver) {
      homeVisit.driver.isAvailable = true;
      await this.driverRepository.save(homeVisit.driver);
    }

    return this.homeVisitRepository.save(homeVisit);
  }

  // ==================== STATISTICS ====================

  async getDriverStats(userId: string): Promise<{
    todayVisits: number;
    completedVisits: number;
    pendingVisits: number;
    inProgressVisits: number;
    monthlyTrips: number;
  }> {
    const driver = await this.findDriverByUserId(userId);

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // 'YYYY-MM-DD'

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const startOfMonthStr = startOfMonth.toISOString().split('T')[0];

    // Driver'ga tegishli visitlar + tayinlanmagan pending visitlar
    const qb = this.homeVisitRepository.createQueryBuilder('hv');
    if (driver) {
      qb.where(
        '(hv.driverId = :driverId OR (hv.driverId IS NULL AND hv.status = :pendingStatus))',
        { driverId: driver.id, pendingStatus: HomeVisitStatus.PENDING },
      );
    } else {
      qb.where('hv.driverId IS NULL AND hv.status = :pendingStatus', { pendingStatus: HomeVisitStatus.PENDING });
    }

    const allTrips = await qb.getMany();

    const todayVisits = allTrips.filter(
      t => t.visitDate.toString().split('T')[0] === todayStr
    ).length;

    const monthlyTrips = allTrips.filter(
      t => t.visitDate.toString().split('T')[0] >= startOfMonthStr
    ).length;

    const completedVisits = allTrips.filter(
      t => t.status === HomeVisitStatus.COMPLETED
    ).length;

    const pendingVisits = allTrips.filter(
      t => t.status === HomeVisitStatus.PENDING || t.status === HomeVisitStatus.ASSIGNED
    ).length;

    const inProgressVisits = allTrips.filter(
      t => t.status === HomeVisitStatus.ON_THE_WAY || t.status === HomeVisitStatus.ARRIVED
    ).length;

    return {
      todayVisits,
      completedVisits,
      pendingVisits,
      inProgressVisits,
      monthlyTrips,
    };
  }

  // ==================== ADMIN METHODS ====================

  async getAllHomeVisits(): Promise<HomeVisit[]> {
    return this.homeVisitRepository.find({
      relations: ['patient', 'driver', 'driver.user'],
      order: { visitDate: 'DESC', visitTime: 'DESC' },
    });
  }

  async getAllTodayHomeVisits(): Promise<HomeVisit[]> {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    return this.homeVisitRepository.find({
      where: { visitDate: Raw((alias) => `${alias} = :date`, { date: todayStr }) },
      relations: ['patient', 'driver', 'driver.user'],
      order: { visitTime: 'ASC' },
    });
  }

  async getAllDriverStats(): Promise<{
    totalDrivers: number;
    availableDrivers: number;
    todayTrips: number;
    monthlyTrips: number;
    completedTrips: number;
    pendingVisits: number;
  }> {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const startOfMonthStr = startOfMonth.toISOString().split('T')[0];

    const totalDrivers = await this.driverRepository.count({ where: { isActive: true } });
    const availableDrivers = await this.driverRepository.count({ where: { isActive: true, isAvailable: true } });

    const todayTrips = await this.homeVisitRepository.count({
      where: { visitDate: Raw((alias) => `${alias} = :date`, { date: todayStr }) },
    });

    const allTrips = await this.homeVisitRepository.find();

    const monthlyTrips = allTrips.filter(
      t => t.visitDate.toString() >= startOfMonthStr
    ).length;

    const completedTrips = allTrips.filter(
      t => t.status === HomeVisitStatus.COMPLETED
    ).length;

    const pendingVisits = await this.homeVisitRepository.count({
      where: { status: HomeVisitStatus.PENDING },
    });

    return {
      totalDrivers,
      availableDrivers,
      todayTrips,
      monthlyTrips,
      completedTrips,
      pendingVisits,
    };
  }

  // ==================== ADMIN CRUD ====================

  async getDriverById(id: string): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!driver) {
      throw new NotFoundException('Haydovchi topilmadi');
    }
    return driver;
  }

  async updateDriver(id: string, data: Partial<Driver>): Promise<Driver> {
    const driver = await this.getDriverById(id);
    Object.assign(driver, data);
    return this.driverRepository.save(driver);
  }

  async deleteDriver(id: string): Promise<void> {
    const driver = await this.getDriverById(id);
    driver.isActive = false;
    await this.driverRepository.save(driver);
  }
}
