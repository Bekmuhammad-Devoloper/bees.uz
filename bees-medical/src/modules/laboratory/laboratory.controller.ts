import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LaboratoryService } from './laboratory.service';
import { CreateLaboratoryDto, UpdateLaboratoryDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from 'src/common/enums';

@ApiTags('Laboratoriyalar')
@Controller('laboratories')
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi laboratoriya yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Laboratoriya yaratildi' })
  create(@Body() createLaboratoryDto: CreateLaboratoryDto) {
    return this.laboratoryService.create(createLaboratoryDto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha laboratoriyalar ro\'yxati' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Laboratoriyalar ro\'yxati' })
  findAll(@Query('includeInactive') includeInactive?: boolean) {
    return this.laboratoryService.findAll(includeInactive);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Bitta laboratoriya ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Laboratoriya topildi' })
  @ApiResponse({ status: 404, description: 'Laboratoriya topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.laboratoryService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Laboratoriyani yangilash (Admin)' })
  @ApiResponse({ status: 200, description: 'Laboratoriya yangilandi' })
  @ApiResponse({ status: 404, description: 'Laboratoriya topilmadi' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLaboratoryDto: UpdateLaboratoryDto,
  ) {
    return this.laboratoryService.update(id, updateLaboratoryDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Laboratoriyani o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'Laboratoriya o\'chirildi' })
  @ApiResponse({ status: 404, description: 'Laboratoriya topilmadi' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.laboratoryService.remove(id);
  }

  @Patch(':id/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Laboratoriyani yoqish/o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'Laboratoriya holati o\'zgartirildi' })
  toggle(@Param('id', ParseUUIDPipe) id: string) {
    return this.laboratoryService.toggle(id);
  }
}
