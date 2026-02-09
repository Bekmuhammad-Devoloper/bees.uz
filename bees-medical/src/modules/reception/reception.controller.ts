import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReceptionService } from './reception.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Qabulxona')
@Controller('reception')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.RECEPTION, Role.ADMIN)
@ApiBearerAuth('JWT-auth')
export class ReceptionController {
  constructor(private readonly receptionService: ReceptionService) {}

  // ==================== TODAY'S APPOINTMENTS ====================

  @Get('today')
  @ApiOperation({ summary: 'Bugungi qabullar ro\'yxati' })
  @ApiResponse({ status: 200, description: 'Bugungi qabullar' })
  getTodayAppointments(@CurrentUser('id') userId: string) {
    return this.receptionService.getTodayAppointments(userId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Statistika (davr bo\'yicha)' })
  @ApiQuery({ name: 'period', required: false, type: String, description: 'day | week | month' })
  @ApiResponse({ status: 200, description: 'Statistika' })
  getTodayStats(
    @CurrentUser('id') userId: string,
    @Query('period') period?: string,
  ) {
    return this.receptionService.getTodayStats(userId, period);
  }

  // ==================== PATIENT VISIT MANAGEMENT ====================

  @Post('arrival/:appointmentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bemor keldi - ro\'yxatga olish' })
  @ApiResponse({ status: 200, description: 'Bemor ro\'yxatga olindi' })
  registerArrival(
    @CurrentUser('id') userId: string,
    @Param('appointmentId', ParseUUIDPipe) appointmentId: string,
  ) {
    return this.receptionService.registerArrival(userId, appointmentId);
  }

  @Patch('visit/:visitId/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni boshlash' })
  @ApiResponse({ status: 200, description: 'Qabul boshlandi' })
  startVisit(
    @CurrentUser('id') userId: string,
    @Param('visitId', ParseUUIDPipe) visitId: string,
  ) {
    return this.receptionService.startVisit(userId, visitId);
  }

  @Patch('visit/:visitId/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Qabulni tugallash' })
  @ApiResponse({ status: 200, description: 'Qabul tugallandi' })
  completeVisit(
    @CurrentUser('id') userId: string,
    @Param('visitId', ParseUUIDPipe) visitId: string,
  ) {
    return this.receptionService.completeVisit(userId, visitId);
  }

  @Patch('no-show/:appointmentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bemor kelmadi deb belgilash' })
  @ApiResponse({ status: 200, description: 'Belgilandi' })
  markNoShow(
    @CurrentUser('id') userId: string,
    @Param('appointmentId', ParseUUIDPipe) appointmentId: string,
  ) {
    return this.receptionService.markNoShow(userId, appointmentId);
  }

  // ==================== HISTORY ====================

  @Get('history')
  @ApiOperation({ summary: 'Qabullar tarixi' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'dateFrom', required: false, type: String })
  @ApiQuery({ name: 'dateTo', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Tarix' })
  getHistory(
    @CurrentUser('id') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.receptionService.getVisitHistory(userId, page || 1, limit || 20, dateFrom, dateTo);
  }
}
