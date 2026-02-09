import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Clinic } from '../entities';

export class ClinicResponseDto {
  @ApiProperty({ description: 'Klinika ID' })
  id: string;

  @ApiProperty({ description: 'Klinika nomi' })
  name: string;

  @ApiProperty({ description: 'Manzil' })
  address: string;

  @ApiProperty({ description: 'Telefon raqami' })
  phone: string;

  @ApiPropertyOptional({ description: 'Email' })
  email: string | null;

  @ApiPropertyOptional({ description: 'Tavsif' })
  description: string | null;

  @ApiPropertyOptional({ description: 'Logo URL' })
  logo: string | null;

  @ApiPropertyOptional({ description: 'Rasmlar', type: [String] })
  photos: string[] | null;

  @ApiPropertyOptional({ description: 'Ish vaqti' })
  workingHours: string | null;

  @ApiPropertyOptional({ description: 'Kenglik (latitude)' })
  latitude: number | null;

  @ApiPropertyOptional({ description: 'Uzunlik (longitude)' })
  longitude: number | null;

  @ApiProperty({ description: 'Faol holati' })
  isActive: boolean;

  @ApiProperty({ description: 'Shifokorlar soni' })
  doctorsCount: number;

  @ApiProperty({ description: 'Yaratilgan sana' })
  createdAt: Date;

  @ApiProperty({ description: 'Yangilangan sana' })
  updatedAt: Date;

  static fromEntity(clinic: Clinic, doctorsCount?: number): ClinicResponseDto {
    return {
      id: clinic.id,
      name: clinic.name,
      address: clinic.address,
      phone: clinic.phone,
      email: clinic.email || null,
      description: clinic.description || null,
      logo: clinic.logo || null,
      photos: clinic.photos || null,
      workingHours: clinic.workingHours || null,
      latitude: clinic.latitude ? Number(clinic.latitude) : null,
      longitude: clinic.longitude ? Number(clinic.longitude) : null,
      isActive: clinic.isActive,
      doctorsCount: doctorsCount ?? clinic.doctors?.length ?? 0,
      createdAt: clinic.createdAt,
      updatedAt: clinic.updatedAt,
    } as ClinicResponseDto;
  }
}
