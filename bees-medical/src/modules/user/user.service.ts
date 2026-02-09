import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';
import { Role, UserStatus } from 'src/common/enums';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Telefon raqami mavjudligini tekshirish
    const existingUser = await this.userRepository.findOne({
      where: { phone: createUserDto.phone },
    });

    if (existingUser) {
      // Agar soft-deleted bo'lsa, restore qilish
      if (!existingUser.isActive) {
        existingUser.isActive = true;
        existingUser.status = UserStatus.VERIFIED;
        Object.assign(existingUser, createUserDto);
        const restoredUser = await this.userRepository.save(existingUser);
        return UserResponseDto.fromEntity(restoredUser);
      }
      throw new ConflictException('Bu telefon raqami allaqachon ro\'yxatdan o\'tgan');
    }

    const user = this.userRepository.create(createUserDto);
    const savedUser = await this.userRepository.save(user);
    return UserResponseDto.fromEntity(savedUser);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{ data: UserResponseDto[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.userRepository.createQueryBuilder('user')
      .where('user.role = :role', { role: Role.USER })
      .andWhere('user.isActive = :isActive', { isActive: true });

    if (search) {
      queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data: data.map(user => UserResponseDto.fromEntity(user)),
      total,
      page,
      limit
    };
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    return UserResponseDto.fromEntity(user);
  }

  async findByPhone(phone: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { phone, isActive: true },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id, isActive: true } });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    // Telefon raqami o'zgartirilayotgan bo'lsa, takrorlanmasligini tekshirish
    if (updateUserDto.phone && updateUserDto.phone !== user.phone) {
      const existingUser = await this.findByPhone(updateUserDto.phone);
      if (existingUser) {
        throw new ConflictException('Bu telefon raqami allaqachon ro\'yxatdan o\'tgan');
      }
    }

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);
    return UserResponseDto.fromEntity(updatedUser);
  }

  async remove(id: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id, isActive: true } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }
    // Soft delete - isActive ni false qilish + status ni DELETED qilish
    user.isActive = false;
    user.status = UserStatus.DELETED;
    user.refreshToken = null as any;
    await this.userRepository.save(user);
  }

  async updateRefreshToken(id: string, refreshToken: string | null): Promise<void> {
    await this.userRepository.update(id, { refreshToken: refreshToken ?? undefined });
  }
}
