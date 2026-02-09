import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';
import { JwtAuthGuard, RolesGuard } from 'src/common/guards';
import { Roles, Public } from 'src/common/decorators';
import { Role } from 'src/common/enums';

@ApiTags('Categories')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // ============ PUBLIC ENDPOINTS ============

  @Public()
  @Get()
  @ApiOperation({ summary: 'Barcha faol kategoriyalar (Public)' })
  @ApiResponse({ status: 200, description: 'Kategoriyalar ro\'yxati' })
  findAll() {
    return this.categoryService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Bitta kategoriya (Public)' })
  @ApiResponse({ status: 200, description: 'Kategoriya topildi' })
  @ApiResponse({ status: 404, description: 'Kategoriya topilmadi' })
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  // ============ ADMIN ENDPOINTS ============

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/all')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Barcha kategoriyalar (Admin)' })
  findAllAdmin() {
    return this.categoryService.findAllAdmin();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi kategoriya yaratish (Admin)' })
  @ApiResponse({ status: 201, description: 'Kategoriya yaratildi' })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Kategoriyani yangilash (Admin)' })
  update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/toggle')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Kategoriyani yoqish/o\'chirish (Admin)' })
  toggleActive(@Param('id') id: string) {
    return this.categoryService.toggleActive(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Kategoriyani o\'chirish (Admin)' })
  remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }
}
