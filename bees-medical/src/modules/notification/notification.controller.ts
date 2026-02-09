import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateNotificationDto } from './dto';

@ApiTags('Bildirishnomalar')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Yangi bildirishnoma yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Bildirishnoma yaratildi' })
  @ApiResponse({ status: 403, description: 'Ruxsat yo\'q' })
  createNotification(@Body() createDto: CreateNotificationDto) {
    return this.notificationService.createNotification(
      createDto.userId,
      createDto.title,
      createDto.message,
      createDto.type,
      createDto.data,
    );
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Barcha bildirishnomalar (Admin)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Foydalanuvchi ID bo\'yicha filter' })
  @ApiResponse({ status: 200, description: 'Barcha bildirishnomalar' })
  getAllNotifications(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('userId') userId?: string,
  ) {
    return this.notificationService.getAllNotifications(
      page || 1,
      limit || 20,
      userId,
    );
  }

  // ==================== USER ENDPOINTS ====================

  @Get()
  @ApiOperation({ summary: 'Bildirishnomalar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'unreadOnly', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Bildirishnomalar' })
  getNotifications(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('unreadOnly') unreadOnly?: boolean,
  ) {
    // Har bir foydalanuvchi faqat o'z bildirishnomalarini ko'radi
    return this.notificationService.getUserNotifications(
      user.id,
      page || 1,
      limit || 20,
      unreadOnly || false,
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'O\'qilmagan bildirishnomalar soni' })
  @ApiResponse({ status: 200, description: 'O\'qilmagan soni' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    const count = await this.notificationService.getUnreadCount(userId);
    return { unreadCount: count };
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bildirishnomani o\'qilgan deb belgilash' })
  @ApiResponse({ status: 200, description: 'Belgilandi' })
  markAsRead(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.notificationService.markAsRead(userId, id);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Barchasini o\'qilgan deb belgilash' })
  @ApiResponse({ status: 200, description: 'Belgilandi' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    await this.notificationService.markAllAsRead(userId);
    return { message: 'Barcha bildirishnomalar o\'qilgan deb belgilandi' };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bildirishnomani o\'chirish' })
  @ApiResponse({ status: 200, description: 'O\'chirildi' })
  async deleteNotification(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.notificationService.deleteNotification(userId, id);
    return { message: 'Bildirishnoma o\'chirildi' };
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Barcha bildirishnomalarni o\'chirish' })
  @ApiResponse({ status: 200, description: 'O\'chirildi' })
  async clearAll(@CurrentUser('id') userId: string) {
    await this.notificationService.clearAllNotifications(userId);
    return { message: 'Barcha bildirishnomalar o\'chirildi' };
  }
}
