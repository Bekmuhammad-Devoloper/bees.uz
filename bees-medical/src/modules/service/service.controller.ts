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
import { ServiceService } from './service.service';
import { CreateServiceDto, CreateServiceOrderDto, UpdateServiceDto } from './dto';
import { ServiceOrderStatus } from './entities';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role, ServiceType } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Xizmatlar')
@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  // ==================== PUBLIC ENDPOINTS ====================

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha xizmatlar' })
  @ApiQuery({ name: 'type', required: false, enum: ServiceType })
  @ApiResponse({ status: 200, description: 'Xizmatlar ro\'yxati' })
  findAllServices(@Query('type') type?: ServiceType) {
    return this.serviceService.findAllServices(type);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Xizmat tafsilotlari' })
  @ApiResponse({ status: 200, description: 'Xizmat topildi' })
  findServiceById(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.findServiceById(id);
  }

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi xizmat qo\'shish (Admin)' })
  @ApiResponse({ status: 201, description: 'Xizmat yaratildi' })
  createService(@Body() createDto: CreateServiceDto) {
    return this.serviceService.createService(createDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Xizmatni yangilash (Admin)' })
  updateService(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateServiceDto,
  ) {
    return this.serviceService.updateService(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Xizmatni o\'chirish (Admin)' })
  deleteService(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.deleteService(id);
  }

  // ==================== USER ORDER ENDPOINTS ====================

  @Post('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Xizmatga buyurtma berish' })
  @ApiResponse({ status: 201, description: 'Buyurtma yaratildi' })
  createOrder(
    @CurrentUser('id') userId: string,
    @Body() createDto: CreateServiceOrderDto,
  ) {
    return this.serviceService.createOrder(userId, createDto);
  }

  @Get('orders/my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mening buyurtmalarim' })
  @ApiQuery({ name: 'status', required: false, enum: ServiceOrderStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getMyOrders(
    @CurrentUser('id') userId: string,
    @Query('status') status?: ServiceOrderStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.serviceService.getUserOrders(userId, status, page || 1, limit || 10);
  }

  @Patch('orders/my/:id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buyurtmani bekor qilish' })
  cancelMyOrder(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.serviceService.cancelOrder(userId, id);
  }

  // ==================== ADMIN/RECEPTION ENDPOINTS ====================

  @Get('orders/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Barcha buyurtmalar (Admin/Reception)' })
  @ApiQuery({ name: 'status', required: false, enum: ServiceOrderStatus })
  @ApiQuery({ name: 'serviceType', required: false, enum: ServiceType })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getAllOrders(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ServiceOrderStatus,
    @Query('serviceType') serviceType?: ServiceType,
  ) {
    return this.serviceService.getAllOrders(page || 1, limit || 10, status, serviceType);
  }

  @Get('orders/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Buyurtma tafsilotlari (Admin/Reception)' })
  getOrderById(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.getOrderById(id);
  }

  @Patch('orders/:id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buyurtmani xodimga tayinlash' })
  assignOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('assignedToId') assignedToId: string,
  ) {
    return this.serviceService.assignOrder(id, assignedToId);
  }

  @Patch('orders/:id/complete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buyurtmani tugallash' })
  completeOrder(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.completeOrder(id);
  }

  @Patch('orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.RECEPTION)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buyurtma holatini o\'zgartirish' })
  updateOrderStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: ServiceOrderStatus,
  ) {
    return this.serviceService.updateOrderStatus(id, status);
  }
}
