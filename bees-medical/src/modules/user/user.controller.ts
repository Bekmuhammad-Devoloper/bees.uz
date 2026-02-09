import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from './entities';

@ApiTags('Foydalanuvchilar')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ==================== PUBLIC ENDPOINTS (Test uchun) ====================

  @Post()
  @Public()
  @ApiOperation({ summary: 'Yangi foydalanuvchi yaratish' })
  @ApiResponse({ status: 201, description: 'Foydalanuvchi yaratildi' })
  @ApiResponse({ status: 409, description: 'Telefon raqami allaqachon mavjud' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha foydalanuvchilar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Foydalanuvchilar ro\'yxati' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.userService.findAll(page || 1, limit || 10, search);
  }

  // ==================== USER ENDPOINTS ====================

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Joriy foydalanuvchi ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi ma\'lumotlari' })
  @ApiResponse({ status: 401, description: 'Token noto\'g\'ri' })
  getMe(@CurrentUser() user: User) {
    return this.userService.findOne(user.id);
  }

  // ==================== ADMIN ENDPOINTS ====================

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Foydalanuvchi ma\'lumotlari (Admin)' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi topildi' })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.userService.findOne(id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'O\'z profilini tahrirlash' })
  @ApiResponse({ status: 200, description: 'Profil yangilandi' })
  @ApiResponse({ status: 401, description: 'Token noto\'g\'ri' })
  updateMe(@CurrentUser() user: User, @Body() updateUserDto: UpdateUserDto) {
    // Foydalanuvchi o'z rolini yoki statusini o'zgartira olmaydi
    const { role, status, isVerified, ...allowedUpdates } = updateUserDto;
    return this.userService.update(user.id, allowedUpdates);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Foydalanuvchini tahrirlash (Admin)' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi yangilandi' })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Foydalanuvchini o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'Foydalanuvchi o\'chirildi' })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.userService.remove(id);
  }
}
