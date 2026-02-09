import { Controller, Post, Body, Get, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, SendOtpDto, VerifyOtpDto, RefreshTokenDto, CreateAdminDto } from './dto';
import { Public, GetUser } from 'src/common/decorators';
import { JwtAuthGuard } from 'src/common/guards';
import { User } from '../user/entities';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Ro\'yxatdan o\'tish - 1-bosqich (OTP yuborish)' })
  @ApiResponse({ status: 201, description: 'OTP yuborildi' })
  @ApiResponse({ status: 400, description: 'Xatolik' })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('register-verify')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Ro\'yxatdan o\'tish - 2-bosqich (OTP tasdiqlash va user yaratish)' })
  @ApiResponse({ status: 201, description: 'Muvaffaqiyatli ro\'yxatdan o\'tdi' })
  @ApiResponse({ status: 400, description: 'Xatolik' })
  @ApiResponse({ status: 401, description: 'OTP noto\'g\'ri' })
  verifyRegister(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyRegister(verifyOtpDto);
  }

  @Public()
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'OTP yuborish' })
  @ApiResponse({ status: 200, description: 'OTP yuborildi' })
  @ApiResponse({ status: 400, description: 'Xatolik' })
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtp(sendOtpDto);
  }

  @Public()
  @Post('login-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tizimga kirish uchun OTP yuborish (faqat ro\'yxatdan o\'tgan foydalanuvchilar)' })
  @ApiResponse({ status: 200, description: 'OTP yuborildi' })
  @ApiResponse({ status: 400, description: 'Foydalanuvchi topilmadi' })
  sendLoginOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtpToExistingUser(sendOtpDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tizimga kirish (OTP bilan)' })
  @ApiResponse({ status: 200, description: 'Muvaffaqiyatli kirdi' })
  @ApiResponse({ status: 400, description: 'Kod noto\'g\'ri yoki muddati o\'tgan' })
  @ApiResponse({ status: 401, description: 'Avtorizatsiya xatosi' })
  login(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.login(verifyOtpDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tokenlarni yangilash' })
  @ApiResponse({ status: 200, description: 'Tokenlar yangilandi' })
  @ApiResponse({ status: 401, description: 'Refresh token noto\'g\'ri' })
  refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tizimdan chiqish' })
  @ApiResponse({ status: 200, description: 'Tizimdan chiqildi' })
  logout(@GetUser() user: User) {
    return this.authService.logout(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Profil ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Profil ma\'lumotlari' })
  @ApiResponse({ status: 401, description: 'Token noto\'g\'ri' })
  getProfile(@GetUser() user: User) {
    return {
      message: 'Profil ma\'lumotlari',
      data: user,
    };
  }

  @Public()
  @Post('create-admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Admin yaratish (maxfiy kalit bilan)' })
  @ApiResponse({ status: 201, description: 'Admin yaratildi' })
  @ApiResponse({ status: 400, description: 'Noto\'g\'ri maxfiy kalit' })
  createAdmin(@Body() createAdminDto: CreateAdminDto) {
    return this.authService.createAdmin(
      createAdminDto.phone,
      createAdminDto.name,
      createAdminDto.secretKey,
    );
  }
}
