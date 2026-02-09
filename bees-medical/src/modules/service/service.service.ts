import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service, ServiceOrder, ServiceOrderStatus } from './entities';
import { CreateServiceDto, CreateServiceOrderDto, UpdateServiceDto } from './dto';
import { ServiceType } from 'src/common/enums';
import { HomeVisit } from '../driver/entities';
import { HomeVisitStatus } from 'src/common/enums';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
    @InjectRepository(ServiceOrder)
    private orderRepository: Repository<ServiceOrder>,
    @InjectRepository(HomeVisit)
    private homeVisitRepository: Repository<HomeVisit>,
  ) {}

  // ==================== SERVICE CRUD ====================

  async createService(createDto: CreateServiceDto): Promise<Service> {
    const service = this.serviceRepository.create(createDto);
    return this.serviceRepository.save(service);
  }

  async findAllServices(type?: ServiceType): Promise<Service[]> {
    const where: any = { isActive: true };
    if (type) {
      where.type = type;
    }
    return this.serviceRepository.find({
      where,
      order: { name: 'ASC' },
    });
  }

  async findServiceById(id: string): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Xizmat topilmadi');
    }
    return service;
  }

  async updateService(id: string, updateDto: UpdateServiceDto): Promise<Service> {
    await this.findServiceById(id);
    await this.serviceRepository.update(id, updateDto);
    return this.findServiceById(id);
  }

  async deleteService(id: string): Promise<void> {
    await this.findServiceById(id);
    await this.serviceRepository.update(id, { isActive: false });
  }

  // ==================== SERVICE ORDERS ====================

  async createOrder(userId: string, createDto: CreateServiceOrderDto): Promise<ServiceOrder> {
    const service = await this.findServiceById(createDto.serviceId);

    // Umumiy narxni hisoblash
    let totalPrice = Number(service.price);
    let endDate: Date | undefined = undefined;

    if (createDto.duration && service.durationUnit === 'day') {
      totalPrice = totalPrice * createDto.duration;
      endDate = new Date(createDto.startDate);
      endDate.setDate(endDate.getDate() + createDto.duration);
    }

    const order = this.orderRepository.create({
      userId,
      serviceId: createDto.serviceId,
      startDate: new Date(createDto.startDate),
      endDate,
      totalPrice,
      address: createDto.address,
      notes: createDto.notes,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Agar xizmat turi "uyga chaqiruv" bo'lsa, HomeVisit ham yaratamiz
    if (service.type === ServiceType.HOME_VISIT && createDto.address) {
      const homeVisit = this.homeVisitRepository.create({
        patientId: userId,
        doctorId: createDto.doctorId || undefined,
        address: createDto.address,
        phone: createDto.phone || '',
        visitDate: new Date(createDto.startDate),
        visitTime: createDto.visitTime || '10:00',
        reason: createDto.notes || 'Uyga chaqiruv xizmati',
        price: totalPrice,
        serviceOrderId: savedOrder.id,
        status: HomeVisitStatus.PENDING,
      });
      await this.homeVisitRepository.save(homeVisit);
    }

    return savedOrder;
  }

  async getUserOrders(
    userId: string,
    status?: ServiceOrderStatus,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: ServiceOrder[]; total: number }> {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.service', 'service')
      .where('order.userId = :userId', { userId });

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async getOrderById(id: string): Promise<ServiceOrder> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['service', 'user', 'assignedTo'],
    });
    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }
    return order;
  }

  async cancelOrder(userId: string, orderId: string): Promise<ServiceOrder> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
    });
    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    if (order.status === ServiceOrderStatus.COMPLETED) {
      throw new NotFoundException('Tugallangan buyurtmani bekor qilib bo\'lmaydi');
    }

    order.status = ServiceOrderStatus.CANCELLED;
    return this.orderRepository.save(order);
  }

  // ==================== ADMIN/RECEPTION ====================

  async getAllOrders(
    page: number = 1,
    limit: number = 10,
    status?: ServiceOrderStatus,
    serviceType?: ServiceType,
  ): Promise<{ data: ServiceOrder[]; total: number }> {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.service', 'service')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.assignedTo', 'assignedTo');

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (serviceType) {
      queryBuilder.andWhere('service.type = :serviceType', { serviceType });
    }

    queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();
    return { data, total };
  }

  async updateOrderStatus(orderId: string, status: ServiceOrderStatus): Promise<ServiceOrder> {
    const order = await this.getOrderById(orderId);
    order.status = status;
    return this.orderRepository.save(order);
  }

  async assignOrder(orderId: string, assignedToId: string): Promise<ServiceOrder> {
    const order = await this.getOrderById(orderId);
    order.assignedToId = assignedToId;
    order.status = ServiceOrderStatus.CONFIRMED;
    return this.orderRepository.save(order);
  }

  async completeOrder(orderId: string): Promise<ServiceOrder> {
    const order = await this.getOrderById(orderId);
    order.status = ServiceOrderStatus.COMPLETED;
    return this.orderRepository.save(order);
  }
}
