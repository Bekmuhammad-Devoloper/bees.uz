import {
  Controller,
  Get,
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
import { AdminService } from './admin.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role, RoleRequestStatus } from 'src/common/enums';
import { RoleRequestService } from '../role-request/role-request.service';
import { ReviewRoleRequestDto } from '../role-request/dto/review-role-request.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth('JWT-auth')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly roleRequestService: RoleRequestService,
  ) {}

  // ==================== DASHBOARD ====================

  @Get('dashboard')
  @ApiOperation({ summary: 'Dashboard statistikasi' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('appointments/by-status')
  @ApiOperation({ summary: 'Qabullar holati bo\'yicha' })
  getAppointmentsByStatus() {
    return this.adminService.getAppointmentsByStatus();
  }

  @Get('top-doctors')
  @ApiOperation({ summary: 'Eng yaxshi shifokorlar' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getTopDoctors(@Query('limit') limit?: number) {
    return this.adminService.getTopDoctors(limit || 10);
  }

  @Get('recent-appointments')
  @ApiOperation({ summary: 'Oxirgi qabullar' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getRecentAppointments(@Query('limit') limit?: number) {
    return this.adminService.getRecentAppointments(limit || 20);
  }

  @Get('service-orders/stats')
  @ApiOperation({ summary: 'Xizmat buyurtmalari statistikasi' })
  getServiceOrderStats() {
    return this.adminService.getServiceOrderStats();
  }

  @Get('home-visits/stats')
  @ApiOperation({ summary: 'Uyga chaqiruvlar statistikasi' })
  getHomeVisitStats() {
    return this.adminService.getHomeVisitStats();
  }

  // ==================== USER MANAGEMENT ====================

  @Get('users')
  @ApiOperation({ summary: 'Foydalanuvchilar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'role', required: false, enum: Role })
  getAllUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('role') role?: Role,
  ) {
    return this.adminService.getAllUsers(page || 1, limit || 20, role);
  }

  @Patch('users/:id/role')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Foydalanuvchi rolini o\'zgartirish' })
  @ApiQuery({ 
    name: 'role', 
    required: true, 
    enum: Role,
    description: 'Yangi rol'
  })
  changeUserRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('role') role: Role,
  ) {
    return this.adminService.changeUserRole(id, role);
  }

  @Patch('users/:id/toggle-status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Foydalanuvchini faollashtirish/o\'chirish' })
  toggleUserStatus(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.toggleUserStatus(id);
  }

  @Delete('users/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Foydalanuvchini o\'chirish' })
  @ApiResponse({
    status: 200,
    description: 'Foydalanuvchi o\'chirildi',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Foydalanuvchi o\'chirildi' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Foydalanuvchi topilmadi' })
  deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.deleteUser(id);
  }

  // ==================== ROLE REQUESTS ====================

  @Get('role-requests')
  @ApiOperation({ summary: 'Barcha rol so\'rovlari ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: RoleRequestStatus })
  @ApiResponse({
    status: 200,
    description: 'Rol so\'rovlari ro\'yxati',
  })
  getAllRoleRequests(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: RoleRequestStatus,
  ) {
    return this.roleRequestService.findAll(page || 1, limit || 20, status);
  }

  @Get('role-requests/pending-count')
  @ApiOperation({ summary: 'Kutilayotgan so\'rovlar soni' })
  @ApiResponse({
    status: 200,
    description: 'Pending so\'rovlar soni',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            count: { type: 'number', example: 5 },
          },
        },
      },
    },
  })
  getPendingCount() {
    return this.roleRequestService.getPendingCount();
  }

  @Get('role-requests/:id')
  @ApiOperation({ summary: 'So\'rov tafsilotlari' })
  @ApiResponse({
    status: 200,
    description: 'So\'rov tafsilotlari',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            currentRole: { type: 'string', example: 'patient' },
            requestedRole: { type: 'string', example: 'doctor' },
            reason: { type: 'string' },
            additionalData: { type: 'object' },
            status: { type: 'string', example: 'pending' },
            createdAt: { type: 'string', format: 'date-time' },
            user: { type: 'object' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'So\'rov topilmadi' })
  getRoleRequestById(@Param('id', ParseUUIDPipe) id: string) {
    return this.roleRequestService.findOne(id);
  }

  @Patch('role-requests/:id/review')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'So\'rovni tasdiqlash/rad etish' })
  @ApiResponse({
    status: 200,
    description: 'So\'rov ko\'rib chiqildi',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'So\'rov tasdiqlandi. Foydalanuvchi roli o\'zgartirildi.' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            status: { type: 'string', example: 'approved' },
            reviewedAt: { type: 'string', format: 'date-time' },
            reviewedBy: { type: 'string', format: 'uuid' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'So\'rov topilmadi' })
  @ApiResponse({ status: 400, description: 'So\'rov allaqachon ko\'rib chiqilgan' })
  reviewRoleRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') adminId: string,
    @Body() reviewDto: ReviewRoleRequestDto,
  ) {
    console.log('=== REVIEW ROLE REQUEST ===');
    console.log('Request ID:', id);
    console.log('Admin ID:', adminId);
    console.log('Review DTO:', JSON.stringify(reviewDto));
    return this.roleRequestService.review(id, adminId, reviewDto);
  }
}
