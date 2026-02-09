import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppSetting } from './entities/app-setting.entity';
import { ThemeType } from '../../common/enums/theme.enum';

@Injectable()
export class SettingsService implements OnModuleInit {
  constructor(
    @InjectRepository(AppSetting)
    private readonly settingsRepository: Repository<AppSetting>,
  ) {}

  // Dastur ishga tushganda default theme yaratish
  async onModuleInit() {
    await this.ensureDefaultTheme();
  }

  private async ensureDefaultTheme() {
    const existingTheme = await this.settingsRepository.findOne({
      where: { key: 'theme' },
    });

    if (!existingTheme) {
      const defaultTheme = this.settingsRepository.create({
        key: 'theme',
        value: ThemeType.DARK,
      });
      await this.settingsRepository.save(defaultTheme);
    }
  }

  async getTheme(): Promise<{ theme: ThemeType }> {
    const setting = await this.settingsRepository.findOne({
      where: { key: 'theme' },
    });

    return {
      theme: (setting?.value as ThemeType) || ThemeType.DARK,
    };
  }

  async updateTheme(theme: ThemeType): Promise<{ theme: ThemeType; message: string }> {
    let setting = await this.settingsRepository.findOne({
      where: { key: 'theme' },
    });

    if (setting) {
      setting.value = theme;
      await this.settingsRepository.save(setting);
    } else {
      setting = this.settingsRepository.create({
        key: 'theme',
        value: theme,
      });
      await this.settingsRepository.save(setting);
    }

    return {
      theme,
      message: 'Theme updated successfully',
    };
  }

  // Boshqa sozlamalar uchun universal metodlar
  async getSetting(key: string): Promise<string | null> {
    const setting = await this.settingsRepository.findOne({
      where: { key },
    });
    return setting?.value || null;
  }

  async setSetting(key: string, value: string): Promise<AppSetting> {
    let setting = await this.settingsRepository.findOne({
      where: { key },
    });

    if (setting) {
      setting.value = value;
    } else {
      setting = this.settingsRepository.create({ key, value });
    }

    return this.settingsRepository.save(setting);
  }

  async getAllSettings(): Promise<AppSetting[]> {
    return this.settingsRepository.find();
  }
}
