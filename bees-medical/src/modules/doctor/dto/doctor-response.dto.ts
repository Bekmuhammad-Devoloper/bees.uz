import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Doctor } from '../entities';

export class DoctorUserResponseDto {
  @ApiProperty({ description: 'Foydalanuvchi ID' })
  id: string;

  @ApiProperty({ description: 'Foydalanuvchi ismi' })
  name: string;

  @ApiProperty({ description: 'Telefon raqami' })
  phone: string;

  @ApiPropertyOptional({ description: 'Avatar rasmi' })
  avatar: string | null;

  @ApiPropertyOptional({ description: 'Manzil' })
  address: string | null;
}

export class DoctorCategoryResponseDto {
  @ApiProperty({ description: 'Kategoriya ID' })
  id: string;

  @ApiProperty({ description: 'Kategoriya nomi' })
  name: string;

  @ApiPropertyOptional({ description: 'Kategoriya ikonkasi' })
  icon: string | null;
}

export class DoctorClinicResponseDto {
  @ApiProperty({ description: 'Klinika ID' })
  id: string;

  @ApiProperty({ description: 'Klinika nomi' })
  name: string;

  @ApiPropertyOptional({ description: 'Klinika manzili' })
  address: string | null;

  @ApiPropertyOptional({ description: 'Klinika telefoni' })
  phone: string | null;
}

export class DoctorScheduleResponseDto {
  @ApiProperty({ description: 'Jadval ID' })
  id: string;

  @ApiProperty({ description: 'Hafta kuni' })
  dayOfWeek: string;

  @ApiProperty({ description: 'Ish boshlanish vaqti' })
  startTime: string;

  @ApiProperty({ description: 'Ish tugash vaqti' })
  endTime: string;

  @ApiPropertyOptional({ description: 'Tanaffus boshlanish vaqti' })
  breakStartTime: string | null;

  @ApiPropertyOptional({ description: 'Tanaffus tugash vaqti' })
  breakEndTime: string | null;

  @ApiProperty({ description: 'Slot davomiyligi (daqiqa)' })
  slotDuration: number;

  @ApiProperty({ description: 'Faol holati' })
  isActive: boolean;
}

export class DoctorResponseDto {
  @ApiProperty({ description: 'Shifokor ID' })
  id: string;

  @ApiProperty({ description: 'To\'liq ism' })
  fullName: string;

  @ApiProperty({ description: 'Telefon raqami' })
  phone: string;

  @ApiProperty({ description: 'Mutaxassislik' })
  specialization: string;

  @ApiPropertyOptional({ description: 'Biografiya' })
  bio: string | null;

  @ApiPropertyOptional({ description: 'Rasm' })
  photo: string | null;

  @ApiProperty({ description: 'Tajriba (yil)' })
  experience: number;

  @ApiProperty({ description: 'Konsultatsiya narxi' })
  consultationPrice: number;

  @ApiProperty({ description: 'Uyga chaqiruv narxi' })
  homeVisitPrice: number;

  @ApiProperty({ description: 'Uyga chaqiruv yoqilganmi' })
  homeVisitEnabled: boolean;

  @ApiProperty({ description: 'Reyting' })
  rating: number;

  @ApiProperty({ description: 'Sharhlar soni' })
  reviewsCount: number;

  @ApiProperty({ description: 'Bemorlar soni' })
  patientsCount: number;

  @ApiProperty({ description: 'Tasdiqlangan' })
  isApproved: boolean;

  @ApiProperty({ description: 'Faol' })
  isActive: boolean;

  @ApiPropertyOptional({ description: 'Klinika ID' })
  clinicId: string | null;

  @ApiPropertyOptional({ type: DoctorUserResponseDto, description: 'Foydalanuvchi ma\'lumotlari' })
  user: DoctorUserResponseDto | null;

  @ApiPropertyOptional({ type: DoctorCategoryResponseDto, description: 'Kategoriya ma\'lumotlari' })
  category: DoctorCategoryResponseDto | null;

  @ApiPropertyOptional({ type: DoctorClinicResponseDto, description: 'Klinika ma\'lumotlari' })
  clinic: DoctorClinicResponseDto | null;

  @ApiProperty({ type: [DoctorScheduleResponseDto], description: 'Ish jadvali' })
  schedules: DoctorScheduleResponseDto[];

  @ApiProperty({ description: 'Yaratilgan sana' })
  createdAt: Date;

  @ApiProperty({ description: 'Yangilangan sana' })
  updatedAt: Date;

  static fromEntity(doctor: Doctor): DoctorResponseDto {
    return {
      id: doctor.id,
      fullName: doctor.fullName,
      phone: doctor.phone,
      specialization: doctor.specialization,
      bio: doctor.bio || null,
      photo: doctor.photo || null,
      experience: doctor.experience,
      consultationPrice: Number(doctor.consultationPrice),
      homeVisitPrice: Number(doctor.homeVisitPrice) || 0,
      homeVisitEnabled: doctor.homeVisitEnabled || false,
      rating: Number(doctor.rating),
      reviewsCount: doctor.reviewsCount,
      patientsCount: doctor.patientsCount,
      isApproved: doctor.isApproved,
      isActive: doctor.isActive,
      clinicId: doctor.clinicId || null,
      user: doctor.user ? {
        id: doctor.user.id,
        name: doctor.user.name,
        phone: doctor.user.phone,
        avatar: doctor.user.avatar || null,
        address: doctor.user.address || null,
      } : null,
      category: doctor.category ? {
        id: doctor.category.id,
        name: doctor.category.name,
        icon: doctor.category.icon || null,
      } : null,
      clinic: doctor.clinic ? {
        id: doctor.clinic.id,
        name: doctor.clinic.name,
        address: doctor.clinic.address || null,
        phone: doctor.clinic.phone || null,
      } : null,
      schedules: doctor.schedules?.map(s => ({
        id: s.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        breakStartTime: s.breakStartTime || null,
        breakEndTime: s.breakEndTime || null,
        slotDuration: s.slotDuration,
        isActive: s.isActive,
      })) || [],
      createdAt: doctor.createdAt,
      updatedAt: doctor.updatedAt,
    } as DoctorResponseDto;
  }
}
