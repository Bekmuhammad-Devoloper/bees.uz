import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { LabOrder, LabOrderItem, LabTest } from './entities';
import { CreateLabOrderDto, UpdateLabResultDto, UpdateLabOrderStatusDto } from './dto';
import { LabOrderStatus, LabOrderItemStatus } from 'src/common/enums';

@Injectable()
export class LabOrderService {
  constructor(
    @InjectRepository(LabOrder)
    private labOrderRepository: Repository<LabOrder>,
    @InjectRepository(LabOrderItem)
    private labOrderItemRepository: Repository<LabOrderItem>,
    @InjectRepository(LabTest)
    private labTestRepository: Repository<LabTest>,
  ) {}

  async create(userId: string, createLabOrderDto: CreateLabOrderDto): Promise<LabOrder> {
    const { labTestIds, laboratoryId, scheduledDate, scheduledTime, notes } = createLabOrderDto;

    // Tahlil turlarini olish va narxlarni hisoblash
    const labTests = await this.labTestRepository.findByIds(labTestIds);
    
    if (labTests.length !== labTestIds.length) {
      throw new BadRequestException('Ba\'zi tahlil turlari topilmadi');
    }

    const totalPrice = labTests.reduce((sum, test) => sum + Number(test.price), 0);

    // Buyurtma yaratish
    const order = this.labOrderRepository.create({
      userId,
      laboratoryId,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes,
      totalPrice,
      status: LabOrderStatus.PENDING,
    });

    const savedOrder = await this.labOrderRepository.save(order);

    // Buyurtma elementlarini yaratish
    const items = labTests.map(test => 
      this.labOrderItemRepository.create({
        orderId: savedOrder.id,
        labTestId: test.id,
        price: test.price,
        status: LabOrderItemStatus.PENDING,
      })
    );

    await this.labOrderItemRepository.save(items);

    return this.findOne(savedOrder.id);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    status?: LabOrderStatus,
  ): Promise<{ data: LabOrder[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.labOrderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.laboratory', 'laboratory')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.labTest', 'labTest');

    if (status) {
      queryBuilder.where('order.status = :status', { status });
    }

    queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findByUser(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: LabOrder[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.labOrderRepository.findAndCount({
      where: { userId },
      relations: ['laboratory', 'items', 'items.labTest'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<LabOrder> {
    const order = await this.labOrderRepository.findOne({
      where: { id },
      relations: ['user', 'laboratory', 'items', 'items.labTest'],
    });

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    return order;
  }

  async updateStatus(id: string, updateStatusDto: UpdateLabOrderStatusDto): Promise<LabOrder> {
    const order = await this.findOne(id);

    if (updateStatusDto.status) {
      order.status = updateStatusDto.status;

      if (updateStatusDto.status === LabOrderStatus.CONFIRMED) {
        order.confirmedAt = new Date();
      } else if (updateStatusDto.status === LabOrderStatus.COMPLETED) {
        order.completedAt = new Date();
      } else if (updateStatusDto.status === LabOrderStatus.CANCELLED) {
        order.cancelledAt = new Date();
      }
    }

    return this.labOrderRepository.save(order);
  }

  async updateResults(id: string, updateResultDto: UpdateLabResultDto): Promise<LabOrder> {
    const order = await this.findOne(id);

    // Natijalarni saqlash
    order.results = updateResultDto.results;
    if (updateResultDto.conclusion) {
      order.conclusion = updateResultDto.conclusion;
    }
    if (updateResultDto.doctorNotes) {
      order.doctorNotes = updateResultDto.doctorNotes;
    }

    // Har bir tahlil natijasini yangilash
    for (const result of updateResultDto.results) {
      const item = order.items.find(i => i.labTestId === result.testId);
      if (item) {
        item.resultValue = result.value;
        item.resultUnit = result.unit;
        item.normalRange = result.normalRange;
        item.resultStatus = result.status;
        item.status = LabOrderItemStatus.COMPLETED;
        await this.labOrderItemRepository.save(item);
      }
    }

    // Barcha natijalar kiritilganmi tekshirish
    const allCompleted = order.items.every(item => item.status === LabOrderItemStatus.COMPLETED);
    if (allCompleted) {
      order.status = LabOrderStatus.COMPLETED;
      order.completedAt = new Date();
    }

    return this.labOrderRepository.save(order);
  }

  async uploadResultFile(id: string, fileUrl: string): Promise<LabOrder> {
    const order = await this.findOne(id);
    order.resultFileUrl = fileUrl;
    return this.labOrderRepository.save(order);
  }

  async cancel(id: string, userId: string, reason?: string): Promise<LabOrder> {
    const order = await this.findOne(id);

    if (order.userId !== userId) {
      throw new BadRequestException('Faqat o\'z buyurtmangizni bekor qilishingiz mumkin');
    }

    if (order.status !== LabOrderStatus.PENDING) {
      throw new BadRequestException('Faqat kutilayotgan buyurtmalarni bekor qilish mumkin');
    }

    order.status = LabOrderStatus.CANCELLED;
    order.cancelledAt = new Date();
    if (reason) {
      order.cancellationReason = reason;
    }

    return this.labOrderRepository.save(order);
  }

  // ==================== STATISTICS ====================

  async getStats(): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
    cancelled: number;
  }> {
    const total = await this.labOrderRepository.count();
    const pending = await this.labOrderRepository.count({ where: { status: LabOrderStatus.PENDING } });
    const processing = await this.labOrderRepository.count({ where: { status: LabOrderStatus.PROCESSING } });
    const completed = await this.labOrderRepository.count({ where: { status: LabOrderStatus.COMPLETED } });
    const cancelled = await this.labOrderRepository.count({ where: { status: LabOrderStatus.CANCELLED } });

    return { total, pending, processing, completed, cancelled };
  }

  async getDailyStats(date?: Date): Promise<{
    date: string;
    total: number;
    completed: number;
    revenue: number;
  }> {
    const targetDate = date || new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await this.labOrderRepository.find({
      where: {
        createdAt: Between(startOfDay, endOfDay),
      },
    });

    const total = orders.length;
    const completed = orders.filter(o => o.status === LabOrderStatus.COMPLETED).length;
    const revenue = orders
      .filter(o => o.status === LabOrderStatus.COMPLETED)
      .reduce((sum, o) => sum + Number(o.totalPrice), 0);

    return {
      date: targetDate.toISOString().split('T')[0],
      total,
      completed,
      revenue,
    };
  }

  async getStatsByTest(): Promise<{ testId: string; testName: string; count: number; revenue: number }[]> {
    const result = await this.labOrderItemRepository
      .createQueryBuilder('item')
      .leftJoin('item.labTest', 'labTest')
      .select('item.labTestId', 'testId')
      .addSelect('labTest.name', 'testName')
      .addSelect('COUNT(item.id)', 'count')
      .addSelect('SUM(item.price)', 'revenue')
      .groupBy('item.labTestId')
      .addGroupBy('labTest.name')
      .orderBy('count', 'DESC')
      .getRawMany();

    return result;
  }
}
