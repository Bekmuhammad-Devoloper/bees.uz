import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { LabOrderService } from './lab-order.service';
import { CreateLabOrderDto, UpdateLabResultDto, UpdateLabOrderStatusDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from 'src/modules/user/entities';
import { Role, LabOrderStatus } from 'src/common/enums';

@ApiTags('Tahlil buyurtmalari')
@Controller('lab-orders')
export class LabOrderController {
  constructor(private readonly labOrderService: LabOrderService) {}

  // ==================== USER ENDPOINTS ====================

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi tahlil buyurtmasi' })
  @ApiResponse({ status: 201, description: 'Buyurtma yaratildi' })
  create(@CurrentUser() user: User, @Body() createLabOrderDto: CreateLabOrderDto) {
    return this.labOrderService.create(user.id, createLabOrderDto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mening tahlillarim' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Tahlillar ro\'yxati' })
  findMyOrders(
    @CurrentUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.labOrderService.findByUser(user.id, page || 1, limit || 10);
  }

  @Get('my/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tahlil tafsilotlari' })
  @ApiResponse({ status: 200, description: 'Tahlil topildi' })
  @ApiResponse({ status: 404, description: 'Tahlil topilmadi' })
  findMyOrder(@Param('id', ParseUUIDPipe) id: string) {
    return this.labOrderService.findOne(id);
  }

  @Patch('my/:id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tahlilni bekor qilish' })
  @ApiResponse({ status: 200, description: 'Tahlil bekor qilindi' })
  cancelOrder(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason?: string,
  ) {
    return this.labOrderService.cancel(id, user.id, reason);
  }

  // ==================== ADMIN/LAB ENDPOINTS ====================

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Barcha buyurtmalar (Admin/Lab)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: LabOrderStatus })
  @ApiResponse({ status: 200, description: 'Buyurtmalar ro\'yxati' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: LabOrderStatus,
  ) {
    return this.labOrderService.findAll(page || 1, limit || 10, status);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Umumiy statistika' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  getStats() {
    return this.labOrderService.getStats();
  }

  @Get('stats/daily')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Kunlik statistika' })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Kunlik statistika' })
  getDailyStats(@Query('date') date?: string) {
    return this.labOrderService.getDailyStats(date ? new Date(date) : undefined);
  }

  @Get('stats/by-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tahlil turlari bo\'yicha statistika' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  getStatsByTest() {
    return this.labOrderService.getStatsByTest();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Buyurtma tafsilotlari' })
  @ApiResponse({ status: 200, description: 'Buyurtma topildi' })
  @ApiResponse({ status: 404, description: 'Buyurtma topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.labOrderService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Status o\'zgartirish' })
  @ApiResponse({ status: 200, description: 'Status yangilandi' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateLabOrderStatusDto,
  ) {
    return this.labOrderService.updateStatus(id, updateStatusDto);
  }

  @Patch(':id/results')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Natijalarni kiritish' })
  @ApiResponse({ status: 200, description: 'Natijalar kiritildi' })
  updateResults(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateResultDto: UpdateLabResultDto,
  ) {
    return this.labOrderService.updateResults(id, updateResultDto);
  }

  @Post(':id/upload-result')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Natija faylini yuklash' })
  @ApiResponse({ status: 200, description: 'Fayl yuklandi' })
  uploadResultFile(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('fileUrl') fileUrl: string,
  ) {
    return this.labOrderService.uploadResultFile(id, fileUrl);
  }
}
