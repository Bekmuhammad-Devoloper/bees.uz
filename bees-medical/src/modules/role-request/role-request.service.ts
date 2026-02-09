import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { RoleRequest } from './entities/role-request.entity';
import { CreateRoleRequestDto } from './dto/create-role-request.dto';
import { ReviewRoleRequestDto } from './dto/review-role-request.dto';
import { RoleRequestStatus } from '../../common/enums/role-request-status.enum';
import { Role } from '../../common/enums/role.enum';
import { User } from '../user/entities/user.entity';
import { Doctor } from '../doctor/entities/doctor.entity';
import { Driver } from '../driver/entities/driver.entity';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities';

@Injectable()
export class RoleRequestService {
  constructor(
    @InjectRepository(RoleRequest)
    private readonly roleRequestRepository: Repository<RoleRequest>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    private readonly notificationService: NotificationService,
    private readonly dataSource: DataSource,
  ) {}

  // Yangi so'rov yaratish
  async create(userId: string, createDto: CreateRoleRequestDto) {
    console.log('create called with:', { userId, createDto });
    
    // Tekshirish: allaqachon pending so'rov bormi
    const existingPending = await this.roleRequestRepository.findOne({
      where: {
        userId,
        status: RoleRequestStatus.PENDING,
      },
    });

    if (existingPending) {
      console.log('Existing pending request found:', existingPending.id);
      throw new BadRequestException(
        'Sizda allaqachon ko\'rib chiqilayotgan so\'rov mavjud',
      );
    }

    // User ning joriy rolini olish
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const roleRequest = this.roleRequestRepository.create({
      userId,
      currentRole: user.role,
      requestedRole: createDto.requestedRole,
      reason: createDto.reason,
      additionalData: createDto.additionalData,
      status: RoleRequestStatus.PENDING,
    });

    const saved = await this.roleRequestRepository.save(roleRequest);
    console.log('Role request saved:', saved.id);

    // Barcha adminlarga bildirishnoma yuborish
    try {
      const roleNames: Record<string, string> = {
        user: 'Bemor',
        doctor: 'Shifokor',
        admin: 'Admin',
        reception: 'Qabulxona',
        driver: 'Haydovchi',
        lab_technician: 'Laborant',
      };
      const requestedRoleName = roleNames[createDto.requestedRole] || createDto.requestedRole;
      
      // Barcha adminlarni topish
      const admins = await this.userRepository.find({
        where: { role: Role.ADMIN },
      });
      
      console.log(`Found ${admins.length} admins to notify`);
      
      // Har bir adminga bildirishnoma yuborish
      for (const admin of admins) {
        await this.notificationService.createNotification(
          admin.id,
          '📋 Yangi rol so\'rovi',
          `${user.name || user.phone} foydalanuvchi "${requestedRoleName}" roliga o'tish uchun so'rov yubordi.\n\nSabab: ${createDto.reason || 'Ko\'rsatilmagan'}`,
          NotificationType.SYSTEM,
          { roleRequestId: saved.id, userId: user.id, requestedRole: createDto.requestedRole },
        );
        console.log(`Notification sent to admin ${admin.id}`);
      }
    } catch (err) {
      console.error('Admin notification yuborishda xatolik:', err);
    }

    return {
      success: true,
      message: 'So\'rov muvaffaqiyatli yuborildi',
      data: saved,
    };
  }

  // Foydalanuvchining o'z so'rovlari
  async findMyRequests(userId: string) {
    const requests = await this.roleRequestRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    return {
      success: true,
      data: requests,
    };
  }

  // So'rovni bekor qilish
  async cancel(id: string, userId: string) {
    const request = await this.roleRequestRepository.findOne({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('So\'rov topilmadi');
    }

    if (request.userId !== userId) {
      throw new ForbiddenException('Bu so\'rov sizga tegishli emas');
    }

    if (request.status !== RoleRequestStatus.PENDING) {
      throw new BadRequestException(
        'Faqat kutilayotgan so\'rovlarni bekor qilish mumkin',
      );
    }

    await this.roleRequestRepository.remove(request);

    return {
      success: true,
      message: 'So\'rov bekor qilindi',
    };
  }

  // Admin: barcha so'rovlar
  async findAll(
    page: number = 1,
    limit: number = 20,
    status?: RoleRequestStatus,
  ) {
    console.log('findAll called with:', { page, limit, status });
    
    const queryBuilder = this.roleRequestRepository
      .createQueryBuilder('request')
      .leftJoinAndSelect('request.user', 'user')
      .orderBy('request.createdAt', 'DESC');

    if (status) {
      queryBuilder.where('request.status = :status', { status });
    }

    const totalItems = await queryBuilder.getCount();
    console.log('Total items found:', totalItems);

    const items = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();
    
    console.log('Items fetched:', items.length);

    return {
      success: true,
      data: {
        items,
        meta: {
          totalItems,
          itemCount: items.length,
          itemsPerPage: limit,
          totalPages: Math.ceil(totalItems / limit),
          currentPage: page,
        },
      },
    };
  }

  // Admin: kutilayotgan so'rovlar soni
  async getPendingCount() {
    const count = await this.roleRequestRepository.count({
      where: { status: RoleRequestStatus.PENDING },
    });

    return {
      success: true,
      data: { count },
    };
  }

  // Admin: so'rov tafsilotlari
  async findOne(id: string) {
    const request = await this.roleRequestRepository.findOne({
      where: { id },
      relations: ['user', 'reviewer'],
    });

    if (!request) {
      throw new NotFoundException('So\'rov topilmadi');
    }

    return {
      success: true,
      data: request,
    };
  }

  // Admin: so'rovni ko'rib chiqish (approve/reject)
  async review(id: string, adminId: string, reviewDto: ReviewRoleRequestDto) {
    console.log('=== REVIEW SERVICE CALLED ===');
    console.log('Review params:', { id, adminId, reviewDto });
    
    const request = await this.roleRequestRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    console.log('Found request:', request ? request.id : 'NOT FOUND');

    if (!request) {
      throw new NotFoundException('So\'rov topilmadi');
    }

    if (request.status !== RoleRequestStatus.PENDING) {
      throw new BadRequestException('Bu so\'rov allaqachon ko\'rib chiqilgan');
    }

    // Transaction ichida so'rovni yangilash va rolni o'zgartirish
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // So'rovni yangilash
      request.status = reviewDto.status;
      request.reviewNote = reviewDto.reviewNote || '';
      request.reviewedBy = adminId;
      request.reviewedAt = new Date();

      await queryRunner.manager.save(request);
      console.log('Request saved with status:', request.status);

      // Agar tasdiqlangan bo'lsa, rolni o'zgartirish
      if (reviewDto.status === RoleRequestStatus.APPROVED) {
        await this.approveRole(request, queryRunner);
        console.log('Role approved and changed');
      }

      await queryRunner.commitTransaction();
      console.log('Transaction committed');
    } catch (err) {
      await queryRunner.rollbackTransaction();
      console.error('=== REVIEW TRANSACTION ERROR ===');
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      throw new BadRequestException(
        `So'rovni ko'rib chiqishda xatolik: ${err.message}`,
      );
    } finally {
      await queryRunner.release();
    }

    const message =
      reviewDto.status === RoleRequestStatus.APPROVED
        ? 'So\'rov tasdiqlandi. Foydalanuvchi roli o\'zgartirildi.'
        : 'So\'rov rad etildi.';

    // Foydalanuvchiga bildirishnoma yuborish
    try {
      const roleNames: Record<string, string> = {
        user: 'Bemor',
        doctor: 'Shifokor',
        admin: 'Admin',
        reception: 'Qabulxona',
        driver: 'Haydovchi',
        lab_technician: 'Laborant',
      };
      const roleName = roleNames[request.requestedRole] || request.requestedRole;
      
      if (reviewDto.status === RoleRequestStatus.APPROVED) {
        await this.notificationService.createNotification(
          request.userId,
          '✅ Rol so\'rovingiz tasdiqlandi!',
          `Tabriklaymiz! Sizning "${roleName}" roliga o'tish so'rovingiz tasdiqlandi. Endi yangi imkoniyatlardan foydalanishingiz mumkin.${reviewDto.reviewNote ? `\n\nAdmin izohi: ${reviewDto.reviewNote}` : ''}`,
          NotificationType.SYSTEM,
          { roleRequestId: request.id, newRole: request.requestedRole },
        );
      } else {
        await this.notificationService.createNotification(
          request.userId,
          '❌ Rol so\'rovingiz rad etildi',
          `Afsuski, sizning "${roleName}" roliga o'tish so'rovingiz rad etildi.${reviewDto.reviewNote ? `\n\nSabab: ${reviewDto.reviewNote}` : ''}\n\nSavollaringiz bo'lsa, administrator bilan bog'laning.`,
          NotificationType.SYSTEM,
          { roleRequestId: request.id },
        );
      }
    } catch (err) {
      console.error('Notification yuborishda xatolik:', err.message);
    }

    return {
      success: true,
      message,
      data: {
        id: request.id,
        status: request.status,
        reviewedAt: request.reviewedAt,
        reviewedBy: adminId,
      },
    };
  }

  // Rolni tasdiqlash va tegishli jadvallarga yozuv qo'shish
  private async approveRole(request: RoleRequest, queryRunner?: any) {
    const { userId, requestedRole, additionalData } = request;
    const manager = queryRunner ? queryRunner.manager : this.userRepository.manager;

    console.log('=== APPROVE ROLE ===');
    console.log('UserId:', userId);
    console.log('RequestedRole:', requestedRole);
    console.log('AdditionalData:', JSON.stringify(additionalData));

    // User rolini yangilash
    await manager.update(User, userId, {
      role: requestedRole as Role,
    });
    console.log('User role updated to:', requestedRole);

    // Rolga qarab tegishli jadvalga yozuv qo'shish
    if (requestedRole === Role.DOCTOR) {
      // Avval mavjud doctor borligini tekshirish
      const existingDoctor = await manager.findOne(Doctor, { where: { userId } });
      if (existingDoctor) {
        console.log('Doctor already exists for this user, updating...');
        existingDoctor.fullName = additionalData?.fullName || existingDoctor.fullName;
        existingDoctor.phone = additionalData?.phone || existingDoctor.phone;
        existingDoctor.specialization = additionalData?.specialization || existingDoctor.specialization;
        existingDoctor.categoryId = additionalData?.categoryId || existingDoctor.categoryId;
        existingDoctor.experience = additionalData?.experience || existingDoctor.experience;
        existingDoctor.consultationPrice = additionalData?.consultationPrice || existingDoctor.consultationPrice;
        existingDoctor.bio = additionalData?.bio || existingDoctor.bio;
        existingDoctor.isApproved = true;
        existingDoctor.isActive = true;
        await manager.save(Doctor, existingDoctor);
        console.log('Existing doctor updated');
      } else {
        const doctorData = {
          userId,
          fullName: additionalData?.fullName || '',
          phone: additionalData?.phone || '',
          specialization: additionalData?.specialization || '',
          categoryId: additionalData?.categoryId || null,
          experience: additionalData?.experience || 0,
          consultationPrice: additionalData?.consultationPrice || 0,
          bio: additionalData?.bio || '',
          isApproved: true,
          isActive: true,
        };
        console.log('Creating new doctor with data:', JSON.stringify(doctorData));

        const doctor = manager.create(Doctor, doctorData);
        await manager.save(Doctor, doctor);
        console.log('New doctor created:', doctor.id);
      }
    } else if (requestedRole === Role.DRIVER) {
      const existingDriver = await manager.findOne(Driver, { where: { userId } });
      if (existingDriver) {
        console.log('Driver already exists for this user, updating...');
        existingDriver.phone = additionalData?.phone || existingDriver.phone;
        existingDriver.carNumber = additionalData?.carNumber || existingDriver.carNumber;
        existingDriver.carModel = additionalData?.carModel || existingDriver.carModel;
        existingDriver.isAvailable = true;
        existingDriver.isActive = true;
        await manager.save(Driver, existingDriver);
      } else {
        const driverData = {
          userId,
          phone: additionalData?.phone || '',
          carNumber: additionalData?.carNumber || '',
          carModel: additionalData?.carModel || '',
          isAvailable: true,
          isActive: true,
        };
        console.log('Creating new driver with data:', JSON.stringify(driverData));
        const driver = manager.create(Driver, driverData);
        await manager.save(Driver, driver);
        console.log('New driver created');
      }
    }
    // Reception uchun faqat rol o'zgaradi, qo'shimcha jadval yo'q
  }
}
