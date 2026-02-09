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
import { DoctorService } from './doctor.service';
import { CreateDoctorDto, UpdateDoctorDto, CreateScheduleDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Shifokorlar')
@Controller('doctors')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  // ==================== PUBLIC ENDPOINTS ====================

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha shifokorlar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Shifokorlar ro\'yxati' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
  ) {
    return this.doctorService.findAll(page || 1, limit || 10, categoryId, search);
  }

  // ==================== DOCTOR PANEL ENDPOINTS ====================
  // ME endpointlari :id dan oldin bo'lishi kerak!

  @Get('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Shifokor o\'z profili' })
  @ApiResponse({ status: 200, description: 'Profil ma\'lumotlari' })
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.doctorService.findByUserId(userId);
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Shifokor o\'z profilini yangilash' })
  @ApiResponse({ status: 200, description: 'Profil yangilandi' })
  async updateMyProfile(
    @CurrentUser('id') userId: string,
    @Body() updateDoctorDto: UpdateDoctorDto,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.doctorService.update(doctor.id, updateDoctorDto);
  }

  @Get('me/statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Shifokor statistikasi' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  async getMyStatistics(@CurrentUser('id') userId: string) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.doctorService.getStatistics(doctor.id);
  }

  @Patch('me/schedule/:scheduleId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Ish jadvalini yangilash' })
  @ApiResponse({ status: 200, description: 'Jadval yangilandi' })
  async updateMySchedule(
    @CurrentUser('id') userId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Body() updateData: Partial<CreateScheduleDto>,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    return this.doctorService.updateSchedule(doctor.id, scheduleId, updateData);
  }

  @Post('me/schedule')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi ish kuni qo\'shish' })
  @ApiResponse({ status: 201, description: 'Ish kuni qo\'shildi' })
  async createMySchedule(
    @CurrentUser('id') userId: string,
    @Body() scheduleData: CreateScheduleDto,
  ) {
    const doctor = await this.doctorService.findByUserId(userId);
    const result = await this.doctorService.createSchedules(doctor.id, [scheduleData]);
    return result[0];
  }

  // ==================== PUBLIC ENDPOINTS (with :id) ====================

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Shifokor ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Shifokor topildi' })
  @ApiResponse({ status: 404, description: 'Shifokor topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.doctorService.findOne(id);
  }

  @Get(':id/schedule')
  @Public()
  @ApiOperation({ summary: 'Shifokor ish jadvali' })
  @ApiResponse({ status: 200, description: 'Ish jadvali' })
  getSchedule(@Param('id', ParseUUIDPipe) id: string) {
    return this.doctorService.getSchedule(id);
  }

  @Get(':id/available-slots')
  @Public()
  @ApiOperation({ summary: 'Bo\'sh vaqtlar' })
  @ApiQuery({ name: 'date', required: true, type: String, description: 'YYYY-MM-DD formatda' })
  @ApiResponse({ status: 200, description: 'Bo\'sh vaqtlar ro\'yxati' })
  getAvailableSlots(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('date') date: string,
  ) {
    return this.doctorService.getAvailableSlots(id, new Date(date));
  }

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @Public()
  @ApiOperation({ summary: 'Yangi shifokor qo\'shish' })
  @ApiResponse({ status: 201, description: 'Shifokor yaratildi' })
  create(@Body() createDoctorDto: CreateDoctorDto) {
    return this.doctorService.create(createDoctorDto);
  }

  @Patch(':id')
  @Public()
  @ApiOperation({ summary: 'Shifokor ma\'lumotlarini yangilash' })
  @ApiResponse({ status: 200, description: 'Yangilandi' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDoctorDto: UpdateDoctorDto,
  ) {
    return this.doctorService.update(id, updateDoctorDto);
  }

  @Delete(':id')
  @Public()
  @ApiOperation({ summary: 'Shifokorni o\'chirish' })
  @ApiResponse({ status: 200, description: 'O\'chirildi' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.doctorService.remove(id);
  }
}
