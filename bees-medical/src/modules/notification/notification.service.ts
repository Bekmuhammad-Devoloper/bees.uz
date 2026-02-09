import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  // ==================== CREATE NOTIFICATIONS ====================

  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType = NotificationType.SYSTEM,
    data?: Record<string, any>,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      title,
      message,
      type,
      data,
    });
    return this.notificationRepository.save(notification);
  }

  // Qabul yaratildi - Shifokorga xabar
  async notifyDoctorNewAppointment(
    doctorUserId: string,
    patientName: string,
    appointmentDate: string,
    appointmentTime: string,
    appointmentId: string,
  ): Promise<Notification> {
    return this.createNotification(
      doctorUserId,
      'Yangi qabul',
      `${patientName} ${appointmentDate} kuni soat ${appointmentTime} ga qabul yozildi`,
      NotificationType.APPOINTMENT_CREATED,
      { appointmentId },
    );
  }

  // Qabul tasdiqlandi - Bemorga xabar
  async notifyPatientAppointmentConfirmed(
    patientId: string,
    doctorName: string,
    appointmentDate: string,
    appointmentTime: string,
    appointmentId: string,
  ): Promise<Notification> {
    return this.createNotification(
      patientId,
      'Qabul tasdiqlandi',
      `${doctorName} ${appointmentDate} kuni soat ${appointmentTime} dagi qabulni tasdiqladi`,
      NotificationType.APPOINTMENT_CONFIRMED,
      { appointmentId },
    );
  }

  // Qabul bekor qilindi - Bemorga xabar
  async notifyPatientAppointmentCancelled(
    patientId: string,
    doctorName: string,
    reason: string,
    appointmentId: string,
  ): Promise<Notification> {
    return this.createNotification(
      patientId,
      'Qabul bekor qilindi',
      `${doctorName} qabulni bekor qildi. Sabab: ${reason}`,
      NotificationType.APPOINTMENT_CANCELLED,
      { appointmentId },
    );
  }

  // Qabul eslatmasi
  async sendAppointmentReminder(
    userId: string,
    message: string,
    appointmentId: string,
  ): Promise<Notification> {
    return this.createNotification(
      userId,
      'Qabul eslatmasi',
      message,
      NotificationType.APPOINTMENT_REMINDER,
      { appointmentId },
    );
  }

  // Xizmat buyurtmasi tasdiqlandi
  async notifyServiceOrderConfirmed(
    userId: string,
    serviceName: string,
    orderId: string,
  ): Promise<Notification> {
    return this.createNotification(
      userId,
      'Buyurtma tasdiqlandi',
      `"${serviceName}" xizmati uchun buyurtmangiz tasdiqlandi`,
      NotificationType.SERVICE_ORDER_CONFIRMED,
      { orderId },
    );
  }

  // ==================== GET NOTIFICATIONS ====================

  // ==================== GET ALL NOTIFICATIONS (ADMIN) ====================

  async getAllNotifications(
    page: number = 1,
    limit: number = 20,
    userId?: string,
  ): Promise<{ notifications: Notification[]; total: number }> {
    const queryBuilder = this.notificationRepository.createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user');

    if (userId) {
      queryBuilder.where('notification.userId = :userId', { userId });
    }

    queryBuilder
      .orderBy('notification.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [notifications, total] = await queryBuilder.getManyAndCount();

    return { notifications, total };
  }

  // ==================== GET USER NOTIFICATIONS ====================

  async getUserNotifications(
    userId: string,
    page: number = 1,
    limit: number = 20,
    unreadOnly: boolean = false,
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
    const queryBuilder = this.notificationRepository.createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId });

    if (unreadOnly) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead: false });
    }

    queryBuilder
      .orderBy('notification.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [notifications, total] = await queryBuilder.getManyAndCount();

    // O'qilmagan xabarlar soni
    const unreadCount = await this.notificationRepository.count({
      where: { userId, isRead: false },
    });

    return { notifications, total, unreadCount };
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, isRead: false },
    });
  }

  // ==================== MARK AS READ ====================

  async markAsRead(userId: string, notificationId: string): Promise<Notification | null> {
    await this.notificationRepository.update(
      { id: notificationId, userId },
      { isRead: true },
    );
    return this.notificationRepository.findOne({ where: { id: notificationId } });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }

  // ==================== DELETE ====================

  async deleteNotification(userId: string, notificationId: string): Promise<void> {
    await this.notificationRepository.delete({ id: notificationId, userId });
  }

  async clearAllNotifications(userId: string): Promise<void> {
    await this.notificationRepository.delete({ userId });
  }
}
