interface OtpData {
  code: string;
  expiresAt: Date;
}

interface RegisterData {
  phone: string;
  name: string;
  address?: string;
  code: string;
  expiresAt: Date;
}

export class OtpStorage {
  private static storage = new Map<string, OtpData>();
  private static registerStorage = new Map<string, RegisterData>();

  static save(phone: string, code: string, expiresInMinutes: number = 5): void {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);

    this.storage.set(phone, { code, expiresAt });
  }

  static verify(phone: string, code: string): boolean {
    const data = this.storage.get(phone);

    if (!data) {
      return false;
    }

    if (new Date() > data.expiresAt) {
      this.storage.delete(phone);
      return false;
    }

    if (data.code !== code) {
      return false;
    }

    this.storage.delete(phone);
    return true;
  }

  static clear(phone: string): void {
    this.storage.delete(phone);
  }

  // Register uchun ma'lumotlarni saqlash
  static saveRegisterData(phone: string, name: string, code: string, address?: string, expiresInMinutes: number = 5): void {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);

    this.registerStorage.set(phone, { phone, name, address, code, expiresAt });
  }

  // Register ma'lumotlarini olish va tekshirish
  static verifyAndGetRegisterData(phone: string, code: string): RegisterData | null {
    const data = this.registerStorage.get(phone);

    if (!data) {
      return null;
    }

    if (new Date() > data.expiresAt) {
      this.registerStorage.delete(phone);
      return null;
    }

    if (data.code !== code) {
      return null;
    }

    this.registerStorage.delete(phone);
    return data;
  }

  // Register ma'lumotlarini tozalash
  static clearRegisterData(phone: string): void {
    this.registerStorage.delete(phone);
  }
}
