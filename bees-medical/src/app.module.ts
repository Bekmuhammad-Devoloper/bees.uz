import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { configuration } from './common/config';
import { JwtAuthGuard, RolesGuard } from './common/guards';
import { AllExceptionsFilter } from './common/filters';
import { TransformInterceptor } from './common/interceptors';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { SmsModule } from './modules/sms/sms.module';
import { CategoryModule } from './modules/category/category.module';
import { DoctorModule } from './modules/doctor/doctor.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { ServiceModule } from './modules/service/service.module';
import { NotificationModule } from './modules/notification/notification.module';
import { ReceptionModule } from './modules/reception/reception.module';
import { DriverModule } from './modules/driver/driver.module';
import { AdminModule } from './modules/admin/admin.module';
import { ClinicModule } from './modules/clinic/clinic.module';
import { LaboratoryModule } from './modules/laboratory/laboratory.module';
import { SettingsModule } from './modules/settings/settings.module';
import { RoleRequestModule } from './modules/role-request/role-request.module';

// Entities
import { User } from './modules/user/entities';
import { Doctor, DoctorSchedule } from './modules/doctor/entities';
import { Clinic } from './modules/clinic/entities';
import { Laboratory, LabTest, LabOrder, LabOrderItem } from './modules/laboratory/entities';
import { Appointment } from './modules/appointment/entities';
import { MedicalCard } from './modules/medical-card/entities';
import { Notification } from './modules/notification/entities';
import { Category } from './modules/category/entities';
import { Service, ServiceOrder } from './modules/service/entities';
import { Receptionist, PatientVisit } from './modules/reception/entities';
import { Driver, HomeVisit } from './modules/driver/entities';
import { AppSetting } from './modules/settings/entities';
import { RoleRequest } from './modules/role-request/entities';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DATABASE_HOST', 'localhost'),
        port: configService.get<number>('DATABASE_PORT', 5432),
        username: configService.get<string>('DATABASE_USERNAME', 'postgres'),
        password: configService.get<string>('DATABASE_PASSWORD', ''),
        database: configService.get<string>('DATABASE_NAME', 'bees_medical'),
        entities: [
          User,
          Doctor,
          DoctorSchedule,
          Clinic,
          Laboratory,
          LabTest,
          LabOrder,
          LabOrderItem,
          Appointment,
          MedicalCard,
          Notification,
          Category,
          Service,
          ServiceOrder,
          Receptionist,
          PatientVisit,
          Driver,
          HomeVisit,
          AppSetting,
          RoleRequest,
        ],
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
        logging: configService.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    AuthModule,
    UserModule,
    SmsModule,
    CategoryModule,
    DoctorModule,
    AppointmentModule,
    ServiceModule,
    NotificationModule,
    ReceptionModule,
    DriverModule,
    AdminModule,
    ClinicModule,
    LaboratoryModule,
    SettingsModule,
    RoleRequestModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}
