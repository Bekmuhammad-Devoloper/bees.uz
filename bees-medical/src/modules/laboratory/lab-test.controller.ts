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
import { LabTestService } from './lab-test.service';
import { CreateLabTestDto, UpdateLabTestDto } from './dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { Role } from 'src/common/enums';

@ApiTags('Tahlil turlari')
@Controller('lab-tests')
export class LabTestController {
  constructor(private readonly labTestService: LabTestService) {}

  // ==================== ADMIN ENDPOINTS ====================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi tahlil turi yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Tahlil turi yaratildi' })
  create(@Body() createLabTestDto: CreateLabTestDto) {
    return this.labTestService.create(createLabTestDto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Barcha tahlil turlari ro\'yxati' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  @ApiResponse({ status: 200, description: 'Tahlil turlari ro\'yxati' })
  findAll(@Query('includeInactive') includeInactive?: boolean) {
    return this.labTestService.findAll(includeInactive);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Bitta tahlil turi ma\'lumotlari' })
  @ApiResponse({ status: 200, description: 'Tahlil turi topildi' })
  @ApiResponse({ status: 404, description: 'Tahlil turi topilmadi' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.labTestService.findOne(id);
  }

  @Get('category/:categoryId')
  @Public()
  @ApiOperation({ summary: 'Kategoriya bo\'yicha tahlillar' })
  @ApiResponse({ status: 200, description: 'Tahlil turlari ro\'yxati' })
  findByCategory(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.labTestService.findByCategory(categoryId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tahlil turini yangilash (Admin)' })
  @ApiResponse({ status: 200, description: 'Tahlil turi yangilandi' })
  @ApiResponse({ status: 404, description: 'Tahlil turi topilmadi' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateLabTestDto: UpdateLabTestDto,
  ) {
    return this.labTestService.update(id, updateLabTestDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tahlil turini o\'chirish (Admin)' })
  @ApiResponse({ status: 200, description: 'Tahlil turi o\'chirildi' })
  @ApiResponse({ status: 404, description: 'Tahlil turi topilmadi' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.labTestService.remove(id);
  }
}
