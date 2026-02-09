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
import { ClinicService } from './clinic.service';
import { CreateClinicDto, UpdateClinicDto, ClinicResponseDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from 'src/common/enums';

@ApiTags('Klinikalar')
@Controller('clinics')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) {}

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi klinika yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Klinika yaratildi', type: ClinicResponseDto })
  @ApiResponse({ status: 409, description: 'Telefon raqami allaqachon mavjud' })
  create(@Body() createClinicDto: CreateClinicDto) {
    return this.clinicService.create(createClinicDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Klinikani tahrirlash (Admin)' })
  @ApiResponse({ status: 200, description: 'Klinika yangilandi', type: ClinicResponseDto })
  @ApiResponse({ status: 404, description: 'Klinika topilmadi' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateClinicDto: UpdateClinicDto,
  ) {
    return this.clinicService.update(id, updateClinicDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Klinikani o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'Klinika o\'chirildi' })
  @ApiResponse({ status: 404, description: 'Klinika topilmadi' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.clinicService.remove(id);
  }

  // ==================== PUBLIC ENDPOINTS ====================

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha klinikalar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Sahifa raqami' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Sahifadagi elementlar soni' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Qidiruv' })
  @ApiResponse({ status: 200, description: 'Klinikalar ro\'yxati' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.clinicService.findAll(page || 1, limit || 10, search);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Klinika ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Klinika topildi', type: ClinicResponseDto })
  @ApiResponse({ status: 404, description: 'Klinika topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.clinicService.findOne(id);
  }
}
