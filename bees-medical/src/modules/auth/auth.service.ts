import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities';
import { RegisterDto, SendOtpDto, VerifyOtpDto } from './dto';
import { OtpStorage } from './otp.storage';
import { Role, UserStatus } from 'src/common/enums';
import { SmsService } from '../sms/sms.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private smsService: SmsService,
  ) {}

  // Access va Refresh tokenlarni generatsiya qilish
  private generateTokens(user: User) {
    const payload = { sub: user.id, phone: user.phone, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: parseInt(process.env.JWT_ACCESS_EXPIRES || '900'), // 15 daqiqa = 900 sekund
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      expiresIn: parseInt(process.env.JWT_REFRESH_EXPIRES || '604800'), // 7 kun = 604800 sekund
    });

    return { accessToken, refreshToken };
  }

  async sendOtp(sendOtpDto: SendOtpDto) {
    const { phone } = sendOtpDto;

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // OTP ni saqlash
    OtpStorage.save(phone, code, 5);

    // Haqiqiy SMS yuborish (moderatsiya o'tguncha xato qaytarishi mumkin)
    const smsSent = await this.smsService.sendOtp(phone, code);

    console.log(`📱 SMS: ${phone} - Kod: ${code} - Status: ${smsSent ? 'OK' : 'FAILED'}`);

    return {
      message: smsSent
        ? 'Tasdiqlash kodi yuborildi'
        : 'SMS moderatsiyada. Kod quyida ko\'rsatilgan (vaqtincha)',
      phone,
      // Moderatsiya o'tguncha kodni ko'rsatamiz
      code,
    };
  }

  // Faqat database'da mavjud foydalanuvchilarga OTP yuborish
  async sendOtpToExistingUser(sendOtpDto: SendOtpDto) {
    const { phone } = sendOtpDto;

    // Foydalanuvchi mavjudligini tekshirish
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new BadRequestException('Bu telefon raqam ro\'yxatdan o\'tmagan');
    }

    // Soft-deleted user OTP ololmaydi
    if (!user.isActive || user.status === UserStatus.DELETED) {
      throw new BadRequestException('Bu hisob o\'chirilgan. Qayta ro\'yxatdan o\'ting');
    }

    // Blocked user OTP ololmaydi
    if (user.status === UserStatus.BLOCKED) {
      throw new BadRequestException('Bu hisob bloklangan');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // OTP ni saqlash
    OtpStorage.save(phone, code, 5);

    // SMS yuborish
    const smsSent = await this.smsService.sendOtp(phone, code);

    console.log(`📱 SMS (existing user): ${phone} - Kod: ${code} - Status: ${smsSent ? 'OK' : 'FAILED'}`);

    return {
      message: smsSent
        ? 'Tasdiqlash kodi yuborildi'
        : 'SMS moderatsiyada. Kod quyida ko\'rsatilgan (vaqtincha)',
      phone,
      code,
    };
  }

  async register(registerDto: RegisterDto) {
    const { phone, name, address } = registerDto;

    const existingUser = await this.userRepository.findOne({ where: { phone } });
    if (existingUser) {
      // Agar soft-deleted bo'lsa, re-register qilishga ruxsat berish
      if (!existingUser.isActive || existingUser.status === UserStatus.DELETED) {
        // OTP kod generatsiya qilish
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        OtpStorage.saveRegisterData(phone, name, code, address, 5);
        const smsSent = await this.smsService.sendOtp(phone, code);
        console.log(`📱 Re-register SMS (soft-deleted): ${phone} - Kod: ${code}`);
        return {
          message: smsSent
            ? 'Tasdiqlash kodi yuborildi'
            : 'SMS moderatsiyada. Kod quyida ko\'rsatilgan (vaqtincha)',
          phone,
          code,
        };
      }
      throw new BadRequestException('Bu telefon raqam allaqachon ro\'yxatdan o\'tgan');
    }

    // OTP kod generatsiya qilish
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Ma'lumotlarni vaqtincha saqlash (user yaratilmaydi!)
    OtpStorage.saveRegisterData(phone, name, code, address, 5);

    // SMS yuborish
    const smsSent = await this.smsService.sendOtp(phone, code);

    console.log(`📱 Register SMS: ${phone} - Kod: ${code} - Status: ${smsSent ? 'OK' : 'FAILED'}`);

    return {
      message: smsSent
        ? 'Tasdiqlash kodi yuborildi'
        : 'SMS moderatsiyada. Kod quyida ko\'rsatilgan (vaqtincha)',
      phone,
      code,
    };
  }

  // OTP tasdiqlash va user yaratish (yoki login)
  async verifyRegister(verifyOtpDto: VerifyOtpDto) {
    const { phone, code } = verifyOtpDto;

    console.log('🔵 verifyRegister called:', { phone, code });

    // Register ma'lumotlarini tekshirish va olish
    const registerData = OtpStorage.verifyAndGetRegisterData(phone, code);
    console.log('🔵 registerData:', registerData);
    
    if (!registerData) {
      console.log('❌ OTP verification failed - no registerData');
      throw new UnauthorizedException('Tasdiqlash kodi noto\'g\'ri yoki muddati o\'tgan');
    }

    // Tekshirish - agar user allaqachon bor bo'lsa, login qilish
    const existingUser = await this.userRepository.findOne({ where: { phone } });
    if (existingUser) {
      console.log('🟡 User already exists, logging in:', existingUser.id);
      
      // Soft-deleted user bo'lsa, restore qilish
      if (!existingUser.isActive || existingUser.status === UserStatus.DELETED) {
        console.log('🔄 Restoring soft-deleted user:', existingUser.id);
        existingUser.isActive = true;
        existingUser.status = UserStatus.VERIFIED;
        existingUser.isVerified = true;
        existingUser.name = registerData.name;
        if (registerData.address) existingUser.address = registerData.address;
        
        const { accessToken, refreshToken } = this.generateTokens(existingUser);
        existingUser.refreshToken = refreshToken;
        await this.userRepository.save(existingUser);

        return {
          message: 'Hisob tiklandi va tizimga kirdingiz',
          accessToken,
          refreshToken,
          user: {
            id: existingUser.id,
            name: existingUser.name,
            phone: existingUser.phone,
            address: existingUser.address,
            role: existingUser.role,
            status: existingUser.status,
            isVerified: existingUser.isVerified,
          },
        };
      }
      
      // Blocked userlarni tekshirish
      if (existingUser.status === UserStatus.BLOCKED) {
        throw new UnauthorizedException('Bu hisob bloklangan');
      }

      // Tokenlarni generatsiya qilish
      const { accessToken, refreshToken } = this.generateTokens(existingUser);
      existingUser.refreshToken = refreshToken;
      await this.userRepository.save(existingUser);

      return {
        message: 'Tizimga kirdingiz',
        accessToken,
        refreshToken,
        user: {
          id: existingUser.id,
          name: existingUser.name,
          phone: existingUser.phone,
          address: existingUser.address,
          role: existingUser.role,
          status: existingUser.status,
          isVerified: existingUser.isVerified,
        },
      };
    }

    console.log('🟢 Creating new user...');
    // Endi user yaratamiz
    const user = this.userRepository.create({
      phone: registerData.phone,
      name: registerData.name,
      address: registerData.address,
      role: Role.USER,
      status: UserStatus.VERIFIED,
      isVerified: true,
    });

    await this.userRepository.save(user);

    // Tokenlarni generatsiya qilish
    const { accessToken, refreshToken } = this.generateTokens(user);

    // Refresh tokenni user ga saqlash
    user.refreshToken = refreshToken;
    await this.userRepository.save(user);

    return {
      message: 'Muvaffaqiyatli ro\'yxatdan o\'tdingiz',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status,
        isVerified: user.isVerified,
      },
    };
  }

  async login(verifyOtpDto: VerifyOtpDto) {
    const { phone, code } = verifyOtpDto;

    const isValid = OtpStorage.verify(phone, code);
    if (!isValid) {
      throw new UnauthorizedException('Tasdiqlash kodi noto\'g\'ri yoki muddati o\'tgan');
    }

    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }

    // Soft-deleted user login qila olmaydi
    if (!user.isActive) {
      throw new UnauthorizedException('Bu hisob o\'chirilgan. Qayta ro\'yxatdan o\'ting');
    }

    // Deleted user login qila olmaydi
    if (user.status === UserStatus.DELETED) {
      throw new UnauthorizedException('Bu hisob o\'chirilgan');
    }

    // Blocked user login qila olmaydi
    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException('Bu hisob bloklangan');
    }

    // Agar foydalanuvchi hali tasdiqlanmagan bo'lsa - tasdiqlash
    if (!user.isVerified || user.status === UserStatus.PENDING) {
      user.isVerified = true;
      user.status = UserStatus.VERIFIED;
      await this.userRepository.save(user);
    }

    // Access va Refresh tokenlarni generatsiya qilish
    const { accessToken, refreshToken } = this.generateTokens(user);

    // Refresh tokenni user ga saqlash
    user.refreshToken = refreshToken;
    await this.userRepository.save(user);

    return {
      message: 'Tizimga muvaffaqiyatli kirdingiz',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status,
        isVerified: user.isVerified,
      },
    };
  }

  // Refresh token orqali yangi access token olish
  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      });

      const user = await this.userRepository.findOne({ where: { id: payload.sub } });

      if (!user) {
        throw new UnauthorizedException('Foydalanuvchi topilmadi');
      }

      // Debug: tokenlarni tekshirish
      console.log('📝 Yuborilgan token:', refreshToken.substring(0, 50) + '...');
      console.log('📝 Bazadagi token:', user.refreshToken?.substring(0, 50) + '...');
      console.log('📝 Tokenlar teng:', user.refreshToken === refreshToken);

      if (user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Refresh token noto\'g\'ri yoki eskirgan');
      }

      // Yangi tokenlarni generatsiya qilish
      const tokens = this.generateTokens(user);

      // Yangi refresh tokenni saqlash
      user.refreshToken = tokens.refreshToken;
      await this.userRepository.save(user);

      return {
        message: 'Tokenlar yangilandi',
        ...tokens,
      };
    } catch (error) {
      console.log('❌ Refresh token xatosi:', error.message);
      throw new UnauthorizedException('Refresh token noto\'g\'ri yoki muddati o\'tgan');
    }
  }

  // Logout - refresh tokenni o'chirish
  async logout(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.refreshToken = '';
      await this.userRepository.save(user);
    }
    return { message: 'Tizimdan muvaffaqiyatli chiqdingiz' };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }

    return user;
  }

  // Admin yaratish (maxfiy kalit bilan)
  async createAdmin(phone: string, name: string, secretKey: string) {
    // Maxfiy kalit tekshirish
    const ADMIN_SECRET = process.env.ADMIN_SECRET || 'bees-admin-secret-2026';
    if (secretKey !== ADMIN_SECRET) {
      throw new BadRequestException('Noto\'g\'ri maxfiy kalit');
    }

    // Mavjud foydalanuvchini tekshirish
    let user = await this.userRepository.findOne({ where: { phone } });

    if (user) {
      // Mavjud bo'lsa, admin qilish
      user.role = Role.ADMIN;
      user.status = UserStatus.VERIFIED;
      await this.userRepository.save(user);
    } else {
      // Yangi admin yaratish
      user = this.userRepository.create({
        phone,
        name,
        role: Role.ADMIN,
        status: UserStatus.VERIFIED,
        isVerified: true,
      });
      await this.userRepository.save(user);
    }

    const tokens = this.generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await this.userRepository.save(user);

    return {
      message: 'Admin muvaffaqiyatli yaratildi',
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
      },
      ...tokens,
    };
  }
}
