import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RoleRequestService } from './role-request.service';
import { CreateRoleRequestDto } from './dto/create-role-request.dto';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Role Requests')
@Controller('role-requests')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RoleRequestController {
  constructor(private readonly roleRequestService: RoleRequestService) {}

  @Post()
  @ApiOperation({ summary: 'Rol so\'rovi yaratish' })
  @ApiResponse({
    status: 201,
    description: 'So\'rov muvaffaqiyatli yuborildi',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'So\'rov muvaffaqiyatli yuborildi' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            requestedRole: { type: 'string', example: 'doctor' },
            reason: { type: 'string' },
            additionalData: { type: 'object' },
            status: { type: 'string', example: 'pending' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Allaqachon pending so\'rov mavjud' })
  @ApiResponse({ status: 401, description: 'Avtorizatsiya talab qilinadi' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() createDto: CreateRoleRequestDto,
  ) {
    return this.roleRequestService.create(userId, createDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Mening so\'rovlarim' })
  @ApiResponse({
    status: 200,
    description: 'Foydalanuvchi so\'rovlari ro\'yxati',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              requestedRole: { type: 'string' },
              reason: { type: 'string' },
              status: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
  })
  async findMyRequests(@CurrentUser('id') userId: string) {
    return this.roleRequestService.findMyRequests(userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'So\'rovni bekor qilish' })
  @ApiResponse({
    status: 200,
    description: 'So\'rov bekor qilindi',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'So\'rov bekor qilindi' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'So\'rov topilmadi' })
  @ApiResponse({ status: 403, description: 'Bu so\'rov sizga tegishli emas' })
  @ApiResponse({ status: 400, description: 'Faqat pending so\'rovlarni bekor qilish mumkin' })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.roleRequestService.cancel(id, userId);
  }
}
