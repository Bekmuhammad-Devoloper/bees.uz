import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateThemeDto } from './dto/update-theme.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('theme')
  @Public()
  @ApiOperation({ summary: 'Joriy temani olish' })
  @ApiResponse({
    status: 200,
    description: 'Tema muvaffaqiyatli olindi',
    schema: {
      type: 'object',
      properties: {
        theme: {
          type: 'string',
          enum: ['light', 'dark', 'system'],
          example: 'dark',
        },
      },
    },
  })
  async getTheme() {
    return this.settingsService.getTheme();
  }

  @Post('theme')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Temani o\'zgartirish (faqat admin)' })
  @ApiResponse({
    status: 200,
    description: 'Tema muvaffaqiyatli yangilandi',
    schema: {
      type: 'object',
      properties: {
        theme: {
          type: 'string',
          enum: ['light', 'dark', 'system'],
          example: 'dark',
        },
        message: {
          type: 'string',
          example: 'Theme updated successfully',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Avtorizatsiya talab qilinadi' })
  @ApiResponse({ status: 403, description: 'Faqat admin uchun ruxsat' })
  async updateTheme(@Body() updateThemeDto: UpdateThemeDto) {
    return this.settingsService.updateTheme(updateThemeDto.theme);
  }
}
