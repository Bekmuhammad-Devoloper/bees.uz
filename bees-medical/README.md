# 🏥 Bees Medical API

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeORM-FE0803?style=for-the-badge&logo=typeorm&logoColor=white" alt="TypeORM" />
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
</p>

<p align="center">
  Tibbiyot klinikasi boshqaruv tizimi uchun backend API
</p>

---

## 📋 Loyiha haqida

**Bees Medical** - bu tibbiyot muassasalari uchun to'liq funksional backend tizimi. Tizim shifokorlar, bemorlar, uchrashuvlar, uyga chaqiruvlar va boshqa tibbiy xizmatlarni boshqarish imkonini beradi.

## ✨ Asosiy imkoniyatlar

- 🔐 **Autentifikatsiya** - JWT token va OTP orqali xavfsiz kirish
- 👨‍⚕️ **Shifokorlar** - Shifokorlar profilini, jadvalini va statistikasini boshqarish
- 📅 **Uchrashuvlar** - Online navbat olish va boshqarish
- 🚗 **Uyga chaqiruv** - Haydovchilar orqali uyga tibbiy xizmat
- 🏥 **Klinikalar** - Ko'p filiallarni boshqarish
- 📱 **Bildirishnomalar** - Real-time notification tizimi
- 👑 **Admin panel** - To'liq boshqaruv paneli
- 📊 **Statistika** - Dashboard va hisobotlar

## 🛠 Texnologiyalar

| Texnologiya | Tavsif |
|-------------|--------|
| NestJS | Backend framework |
| TypeScript | Dasturlash tili |
| PostgreSQL | Ma'lumotlar bazasi |
| TypeORM | ORM |
| JWT | Autentifikatsiya |
| Swagger | API dokumentatsiya |
| Class Validator | Validatsiya |

## 📁 Loyiha tuzilishi

```
src/
├── common/              # Umumiy modullar
│   ├── config/          # Konfiguratsiya
│   ├── decorators/      # Custom dekoratorlar
│   ├── dto/             # Umumiy DTO'lar
│   ├── enums/           # Enumlar
│   ├── filters/         # Exception filterlar
│   ├── guards/          # Auth guardlar
│   └── interceptors/    # Interceptorlar
├── modules/
│   ├── admin/           # Admin boshqaruvi
│   ├── appointment/     # Uchrashuvlar
│   ├── auth/            # Autentifikatsiya
│   ├── category/        # Kategoriyalar
│   ├── clinic/          # Klinikalar
│   ├── doctor/          # Shifokorlar
│   ├── driver/          # Haydovchilar
│   ├── notification/    # Bildirishnomalar
│   ├── reception/       # Qabul bo'limi
│   ├── service/         # Xizmatlar
│   ├── sms/             # SMS xizmati
│   └── user/            # Foydalanuvchilar
└── main.ts              # Kirish nuqtasi
```

## 🚀 O'rnatish

### Talablar

- Node.js 18+
- PostgreSQL 14+
- npm yoki yarn

### Qadamlar

```bash
# Repositoryni klonlash
git clone https://github.com/Bekmuhammad-Devoloper/bees.uz.git

# Papkaga o'tish
cd bees.uz

# Paketlarni o'rnatish
npm install

# .env faylni sozlash
cp .env.example .env

# Development serverni ishga tushirish
npm run start:dev
```

### Environment sozlamalari

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=bees_medical

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

# App
PORT=3000
```

## 📚 API Dokumentatsiya

Server ishga tushgandan so'ng Swagger dokumentatsiyasini quyidagi manzilda ko'rishingiz mumkin:

```
http://localhost:3000/api/docs
```

## 🔑 API Endpointlar

### Auth
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| POST | `/api/auth/send-otp` | OTP yuborish |
| POST | `/api/auth/login` | Tizimga kirish |
| GET | `/api/auth/profile` | Profil ma'lumotlari |

### Doctors
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | `/api/doctors` | Shifokorlar ro'yxati |
| GET | `/api/doctors/:id` | Shifokor ma'lumotlari |
| GET | `/api/doctors/:id/schedule` | Shifokor jadvali |
| GET | `/api/doctors/:id/available-slots` | Bo'sh vaqtlar |

### Appointments
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | `/api/appointments` | Yangi uchrashuv |
| GET | `/api/appointments/my` | Mening uchrashuvlarim |
| PATCH | `/api/appointments/my/:id/cancel` | Bekor qilish |

### Driver (Uyga chaqiruv)
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | `/api/driver/home-visits` | Uyga chaqiruv yaratish |
| PATCH | `/api/driver/home-visits/:id/assign` | Haydovchi biriktirish |
| PATCH | `/api/driver/visit/:id/start` | Yo'lga chiqish |
| PATCH | `/api/driver/visit/:id/complete` | Yakunlash |

## 👥 Rollar

| Rol | Tavsif |
|-----|--------|
| `USER` | Oddiy foydalanuvchi (bemor) |
| `DOCTOR` | Shifokor |
| `RECEPTION` | Qabul bo'limi xodimi |
| `DRIVER` | Haydovchi |
| `ADMIN` | Administrator |

## 🧪 Testlar

```bash
# Unit testlar
npm run test

# E2E testlar
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Production

```bash
# Build qilish
npm run build

# Production serverini ishga tushirish
npm run start:prod
```

## 🤝 Hissa qo'shish

1. Fork qiling
2. Feature branch yarating (`git checkout -b feature/YangiImkoniyat`)
3. O'zgarishlarni commit qiling (`git commit -m 'Yangi imkoniyat qo'shildi'`)
4. Branch'ni push qiling (`git push origin feature/YangiImkoniyat`)
5. Pull Request yarating

## 📄 Litsenziya

MIT License - batafsil ma'lumot uchun [LICENSE](LICENSE) faylini ko'ring.

## 📞 Aloqa

**Bekmuhammad** - [@Bekmuhammad-Devoloper](https://github.com/Bekmuhammad-Devoloper)

Loyiha havolasi: [https://github.com/Bekmuhammad-Devoloper/bees.uz](https://github.com/Bekmuhammad-Devoloper/bees.uz)

---

<p align="center">
  ⭐ Agar loyiha yoqgan bo'lsa, yulduzcha qo'ying!
</p>
