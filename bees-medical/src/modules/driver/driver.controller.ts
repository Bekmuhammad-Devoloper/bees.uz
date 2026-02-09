import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { DriverService } from './driver.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateDriverDto, UpdateDriverDto, UpdateAvailabilityDto, CreateHomeVisitDto, AssignDriverDto } from './dto';

@ApiTags('Haydovchi (Driver)')
@Controller('driver')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  // ==================== DRIVER PANEL (aniq route'lar birinchi) ====================

  @Get('my-visits')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Mening uyga chaqiruvlarim (Driver) / Barcha chaqiruvlar (Admin)' })
  @ApiResponse({ status: 200, description: 'Ro\'yxat' })
  getMyVisits(@CurrentUser('id') userId: string, @CurrentUser('role') role: string) {
    if (role === Role.ADMIN) {
      return this.driverService.getAllHomeVisits();
    }
    return this.driverService.getMyHomeVisits(userId);
  }

  @Get('today')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Bugungi chaqiruvlar' })
  @ApiResponse({ status: 200, description: 'Bugungi ro\'yxat' })
  getTodayVisits(@CurrentUser('id') userId: string, @CurrentUser('role') role: string) {
    if (role === Role.ADMIN) {
      return this.driverService.getAllTodayHomeVisits();
    }
    return this.driverService.getTodayHomeVisits(userId);
  }

  @Get('stats')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @ApiOperation({ summary: 'Statistika' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  getStats(@CurrentUser('id') userId: string, @CurrentUser('role') role: string) {
    if (role === Role.ADMIN) {
      return this.driverService.getAllDriverStats();
    }
    return this.driverService.getDriverStats(userId);
  }

  @Get('available')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiOperation({ summary: 'Bo\'sh haydovchilar' })
  getAvailableDrivers() {
    return this.driverService.getAvailableDrivers();
  }

  @Get('all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Barcha haydovchilar (Admin)' })
  getAllDrivers() {
    return this.driverService.getAllDrivers();
  }

  @Get('home-visits/pending')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiOperation({ summary: 'Kutilayotgan uyga chaqiruvlar' })
  getPendingHomeVisits() {
    return this.driverService.getPendingHomeVisits();
  }

  @Get('my-home-visits')
  @UseGuards(RolesGuard)
  @Roles(Role.USER, Role.ADMIN, Role.DOCTOR)
  @ApiOperation({ summary: 'Mening uyga chaqiruvlarim (Bemor)' })
  @ApiResponse({ status: 200, description: 'Bemor uyga chaqiruvlari ro\'yxati' })
  getPatientHomeVisits(@CurrentUser('id') userId: string) {
    return this.driverService.getPatientHomeVisits(userId);
  }

  @Get('doctor-home-visits')
  @UseGuards(RolesGuard)
  @Roles(Role.DOCTOR, Role.ADMIN)
  @ApiOperation({ summary: 'Shifokorga tegishli uyga chaqiruvlar' })
  @ApiResponse({ status: 200, description: 'Shifokor uyga chaqiruvlari ro\'yxati' })
  getDoctorHomeVisits(@CurrentUser('id') userId: string) {
    return this.driverService.getDoctorHomeVisits(userId);
  }

  @Patch('home-visits/:id/cancel-by-user')
  @UseGuards(RolesGuard)
  @Roles(Role.USER, Role.ADMIN, Role.DOCTOR)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bemor tomonidan uyga chaqiruvni bekor qilish' })
  cancelHomeVisitByUser(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.driverService.cancelHomeVisitByPatient(userId, id);
  }

  // ==================== ADMIN CRUD ====================

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Yangi haydovchi yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Haydovchi yaratildi' })
  createDriver(@Body() createDriverDto: CreateDriverDto) {
    return this.driverService.createDriver(createDriverDto.userId, createDriverDto);
  }

  // ==================== DRIVER ACTIONS (aniq PATCH route'lar :id dan oldin) ====================

  @Patch('availability')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Band/Bo\'sh holatini o\'zgartirish (Driver o\'zi uchun, Admin driver ID bilan)' })
  @ApiBody({ type: UpdateAvailabilityDto })
  updateAvailability(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: string,
    @Body() updateAvailabilityDto: UpdateAvailabilityDto,
  ) {
    // Admin driver ID orqali update qiladi
    if (role === Role.ADMIN && updateAvailabilityDto.driverId) {
      return this.driverService.updateDriverAvailabilityById(
        updateAvailabilityDto.driverId,
        updateAvailabilityDto.isAvailable,
      );
    }
    // Driver o'zi uchun update qiladi
    return this.driverService.updateAvailability(userId, updateAvailabilityDto.isAvailable);
  }

  @Patch('visit/:id/start')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Yo\'lga chiqish' })
  startTrip(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.driverService.startTrip(userId, id);
  }

  @Patch('visit/:id/arrived')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manzilga yetib keldim' })
  arrived(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.driverService.arrivedAtDestination(userId, id);
  }

  @Patch('visit/:id/complete')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tugallash' })
  complete(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.driverService.completeHomeVisit(userId, id);
  }

  @Patch('visit/:id/cancel')
  @UseGuards(RolesGuard)
  @Roles(Role.DRIVER, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bekor qilish' })
  cancel(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.driverService.cancelHomeVisit(userId, id);
  }

  @Patch('home-visits/:id/assign')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Haydovchini tayinlash' })
  @ApiBody({ type: AssignDriverDto })
  assignDriver(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignDriverDto: AssignDriverDto,
  ) {
    return this.driverService.assignDriver(id, assignDriverDto.driverId, userId);
  }

  @Post('home-visits')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION, Role.USER, Role.DOCTOR)
  @ApiOperation({ summary: 'Uyga chaqiruv yaratish' })
  @ApiBody({ type: CreateHomeVisitDto })
  createHomeVisit(
    @CurrentUser('id') userId: string,
    @Body() createHomeVisitDto: CreateHomeVisitDto,
  ) {
    return this.driverService.createHomeVisit(
      createHomeVisitDto.patientId || userId,
      createHomeVisitDto.address,
      createHomeVisitDto.phone,
      createHomeVisitDto.visitDate,
      createHomeVisitDto.visitTime,
      createHomeVisitDto.reason,
      createHomeVisitDto.landmark,
      createHomeVisitDto.doctorId,
    );
  }

  // ==================== PARAMETRLI ROUTE'LAR ENG OXIRIDA ====================

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Haydovchi ma\'lumotlari (Admin)' })
  @ApiResponse({ status: 200, description: 'Haydovchi topildi' })
  getDriver(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverService.getDriverById(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Haydovchi ma\'lumotlarini yangilash (Admin)' })
  @ApiResponse({ status: 200, description: 'Yangilandi' })
  updateDriver(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDriverDto: UpdateDriverDto,
  ) {
    return this.driverService.updateDriver(id, updateDriverDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Haydovchini o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'O\'chirildi' })
  deleteDriver(@Param('id', ParseUUIDPipe) id: string) {
    return this.driverService.deleteDriver(id);
  }
}
