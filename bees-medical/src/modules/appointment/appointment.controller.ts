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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto, UpdateAppointmentDto, DoctorUpdateAppointmentDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role, AppointmentStatus } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { DoctorService } from '../doctor/doctor.service';

@ApiTags('Qabullar')
@Controller('appointments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class AppointmentController {
  constructor(
    private readonly appointmentService: AppointmentService,
    private readonly doctorService: DoctorService,
  ) {}

  // ==================== USER ENDPOINTS ====================

  @Post()
  @ApiOperation({ summary: 'Yangi qabul yozilish' })
  @ApiResponse({ status: 201, description: 'Qabul yaratildi' })
  @ApiResponse({ status: 400, description: 'Vaqt band' })
  create(
    @CurrentUser('id') userId: string,
    @Body() createDto: CreateAppointmentDto,
  ) {
    return this.appointmentService.createAppointment(userId, createDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Mening qabullarim' })
  @ApiQuery({ name: 'status', required: false, enum: AppointmentStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Qabullar ro\'yxati' })
  getMyAppointments(
    @CurrentUser('id') userId: string,
    @Query('status') status?: AppointmentStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.appointmentService.getUserAppointments(userId, status, page || 1, limit || 10);
  }

  @Get('my/:id')
  @ApiOperation({ summary: 'Qabul tafsilotlari' })
  @ApiResponse({ status: 200, description: 'Qabul topildi' })
  @ApiResponse({ status: 404, description: 'Qabul topilmadi' })
  getMyAppointmentById(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.appointmentService.getUserAppointmentById(userId, id);
  }

  @Patch('my/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni bekor qilish' })
  @ApiResponse({ status: 200, description: 'Qabul bekor qilindi' })
  cancelMyAppointment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.appointmentService.cancelAppointment(userId, id, reason);
  }

  // ==================== DOCTOR ENDPOINTS ====================

  @Get('doctor')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Shifokor qabullari (Doctor Panel)' })
  @ApiQuery({ name: 'status', required: false, enum: AppointmentStatus })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getDoctorAppointments(
    @CurrentUser('id') userId: string,
    @Query('status') status?: AppointmentStatus,
    @Query('date') date?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.getDoctorAppointments(doctor.id, status, date, page || 1, limit || 10);
  }

  @Get('doctor/today')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Bugungi qabullar statistikasi' })
  async getDoctorTodayStats(@CurrentUser('id') userId: string) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.getDoctorTodayAppointments(doctor.id);
  }

  @Get('doctor/monthly-stats')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiOperation({ summary: 'Oylik statistika' })
  async getDoctorMonthlyStats(@CurrentUser('id') userId: string) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.getDoctorMonthlyStats(doctor.id);
  }

  @Patch('doctor/:id/confirm')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni tasdiqlash' })
  async confirmAppointment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.confirmAppointment(doctor.id, id);
  }

  @Patch('doctor/:id/reject')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni rad etish' })
  async rejectAppointment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.rejectAppointment(doctor.id, id, reason);
  }

  @Patch('doctor/:id/complete')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni tugallash' })
  async completeAppointment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('doctorNotes') doctorNotes?: string,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.appointmentService.completeAppointment(doctor.id, id, doctorNotes);
  }

  // ==================== ADMIN / RECEPTION ENDPOINTS ====================

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiOperation({ summary: 'Barcha qabullar (Admin/Reception)' })
  @ApiQuery({ name: 'status', required: false, enum: AppointmentStatus })
  @ApiQuery({ name: 'doctorId', required: false, type: String })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getAllAppointments(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: AppointmentStatus,
    @Query('doctorId') doctorId?: string,
    @Query('date') date?: string,
  ) {
    return this.appointmentService.getAllAppointments(page || 1, limit || 10, status, doctorId, date);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiOperation({ summary: 'Qabul tafsilotlari (Admin/Reception)' })
  getAppointmentById(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentService.getAppointmentById(id);
  }
}
