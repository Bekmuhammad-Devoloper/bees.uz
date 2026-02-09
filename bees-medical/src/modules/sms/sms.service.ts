import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly apiUrl: string;
  private readonly email: string;
  private readonly password: string;
  private token: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(private configService: ConfigService) {
    this.apiUrl = process.env.SMS_API_URL || 'https://notify.eskiz.uz/api';
    this.email = process.env.SMS_EMAIL || '';
    this.password = process.env.SMS_PASSWORD || '';
  }

  // Eskiz.uz dan token olish
  private async getToken(): Promise<string> {
    // Agar token mavjud va muddati o'tmagan bo'lsa
    if (this.token && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.token;
    }

    try {
      const formData = new URLSearchParams();
      formData.append('email', this.email);
      formData.append('password', this.password);

      this.logger.log(`Eskiz login: email=${this.email}`);

      const response = await fetch(`${this.apiUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      const data = await response.json();
      this.logger.log(`Eskiz login response: ${JSON.stringify(data)}`);

      if (data.data?.token) {
        this.token = data.data.token;
        // Token 30 kun amal qiladi, biz 29 kun qilamiz xavfsizlik uchun
        this.tokenExpiry = new Date(Date.now() + 29 * 24 * 60 * 60 * 1000);
        return this.token as string;
      }

      this.logger.error(`Eskiz login xatolik: ${JSON.stringify(data)}`);
      throw new Error('Token olishda xatolik');
    } catch (error) {
      this.logger.error('Eskiz token olishda xatolik:', error);
      throw error;
    }
  }

  // SMS yuborish
  async sendSms(phone: string, message: string): Promise<boolean> {
    // Development rejimida va SEND_REAL_SMS=false bo'lsa haqiqiy SMS yubormaslik
    if (!process.env.SEND_REAL_SMS || process.env.SEND_REAL_SMS === 'false') {
      this.logger.log(`📱 [DEV] SMS: ${phone} - ${message}`);
      return true;
    }

    try {
      const token = await this.getToken();

      // Telefon raqamni formatlash (998XXXXXXXXX formatida)
      const formattedPhone = phone.replace(/\+/g, '').replace(/\s/g, '');

      const formData = new URLSearchParams();
      formData.append('mobile_phone', formattedPhone);
      formData.append('message', message);
      formData.append('from', '4546');

      const response = await fetch(`${this.apiUrl}/message/sms/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Bearer ${token}`,
        },
        body: formData.toString(),
      });

      const data = await response.json();
      this.logger.log(`Eskiz SMS response: ${JSON.stringify(data)}`);

      // Muvaffaqiyatli yuborilgan
      if (data.status === 'waiting' || data.status === 'success') {
        this.logger.log(`✅ SMS yuborildi: ${phone}`);
        return true;
      }

      // Xatolik (moderatsiya va boshqa)
      this.logger.warn(`⚠️ SMS xatolik: ${data.message || JSON.stringify(data)}`);
      return false;
    } catch (error) {
      this.logger.error('SMS yuborishda xatolik:', error);
      return false;
    }
  }

  // OTP kodi yuborish
  async sendOtp(phone: string, code: string): Promise<boolean> {
    // Eskiz.uz da tasdiqlangan shablon formatida yuborish
    const message = `Bees ilovasi uchun bir martalik kod: ${code}`;
    return this.sendSms(phone, message);
  }
}
