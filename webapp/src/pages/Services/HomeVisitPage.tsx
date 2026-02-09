import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  UserCircleIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  HomeModernIcon,
} from '@heroicons/react/24/outline';
import { Header } from '../../components/layout';
import { PageLoading } from '../../components/ui';
import { doctorService, serviceService } from '../../services';
import { useAppStore, useAuthStore } from '../../store';
import type { Doctor, Service } from '../../types';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';
import { uz } from 'date-fns/locale';

const translations = {
  uz: {
    pageTitle: 'Uyga chaqiruv',
    selectDoctor: 'Shifokorni tanlang',
    enterAddress: 'Manzilingizni kiriting',
    addressPlaceholder: 'Tuman, ko\'cha, uy raqami...',
    enterPhone: 'Telefon raqam',
    phonePlaceholder: '+998 90 123 45 67',
    selectDate: 'Sanani tanlang',
    selectTime: 'Vaqtni tanlang',
    notes: 'Qo\'shimcha izoh',
    notesPlaceholder: 'Shikoyat yoki qo\'shimcha ma\'lumot...',
    price: 'Narxi',
    currency: "so'm",
    book: 'Buyurtma berish',
    success: 'Uyga chaqiruv muvaffaqiyatli yaratildi!',
    error: 'Xatolik yuz berdi',
    noDoctors: 'Uyga chaqiruv qo\'llab-quvvatlaydigan shifokorlar topilmadi',
    experience: 'yil tajriba',
    total: 'Jami',
  },
  ru: {
    pageTitle: 'Вызов на дом',
    selectDoctor: 'Выберите врача',
    enterAddress: 'Введите ваш адрес',
    addressPlaceholder: 'Район, улица, дом...',
    enterPhone: 'Номер телефона',
    phonePlaceholder: '+998 90 123 45 67',
    selectDate: 'Выберите дату',
    selectTime: 'Выберите время',
    notes: 'Дополнительные заметки',
    notesPlaceholder: 'Жалобы или дополнительная информация...',
    price: 'Цена',
    currency: 'сум',
    book: 'Заказать',
    success: 'Вызов на дом успешно создан!',
    error: 'Произошла ошибка',
    noDoctors: 'Врачи с вызовом на дом не найдены',
    experience: 'лет опыта',
    total: 'Итого',
  },
};

const timeSlots = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
];

export const HomeVisitPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useAppStore();
  const { user } = useAuthStore();
  const t = translations[language] || translations.uz;

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [homeVisitService, setHomeVisitService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [notes, setNotes] = useState('');

  const dateOptions = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i + 1));

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Load doctors and home_visit service
      const [doctorsData, servicesData] = await Promise.all([
        doctorService.getAll({ limit: 50 }),
        serviceService.getAll('home_visit' as any),
      ]);

      // Filter doctors that support home visits — ONLY homeVisitEnabled: true
      const allDoctors = doctorsData?.data || doctorsData || [];
      const hvDoctors = Array.isArray(allDoctors)
        ? allDoctors.filter((d: Doctor) => d.homeVisitEnabled === true)
        : [];
      
      setDoctors(hvDoctors);

      // Get the home_visit service for pricing
      if (Array.isArray(servicesData) && servicesData.length > 0) {
        setHomeVisitService(servicesData[0]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPrice = () => {
    if (selectedDoctor?.homeVisitPrice) return Number(selectedDoctor.homeVisitPrice);
    if (homeVisitService?.price) return Number(homeVisitService.price);
    return 0;
  };

  const handleSubmit = async () => {
    if (!address.trim()) {
      toast.error(language === 'uz' ? 'Manzilni kiriting' : 'Введите адрес');
      return;
    }
    if (!phone.trim()) {
      toast.error(language === 'uz' ? 'Telefon raqamni kiriting' : 'Введите номер телефона');
      return;
    }

    try {
      setSubmitting(true);

      if (homeVisitService) {
        // Create via service order (which auto-creates HomeVisit)
        await serviceService.createOrder({
          serviceId: homeVisitService.id,
          startDate: format(selectedDate, 'yyyy-MM-dd'),
          address: address.trim(),
          notes: notes || undefined,
          doctorId: selectedDoctor?.id,
          phone: phone.trim(),
          visitTime: selectedTime,
        } as any);
      } else {
        // Fallback: create home visit directly via driver service
        const { driverService } = await import('../../services');
        await driverService.createHomeVisit({
          address: address.trim(),
          phone: phone.trim(),
          visitDate: format(selectedDate, 'yyyy-MM-dd'),
          visitTime: selectedTime,
          reason: notes || 'Uyga chaqiruv',
          doctorId: selectedDoctor?.id,
        });
      }

      toast.success(t.success);
      navigate('/services');
    } catch (error: any) {
      console.error('Failed to create home visit:', error);
      toast.error(error.response?.data?.message || t.error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoading />;

  return (
    <div className="min-h-screen pb-32 bg-white dark:bg-black text-black dark:text-white">
      <Header title={t.pageTitle} showBack />

      <div className="p-4 space-y-5">
        {/* Select Doctor */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <UserCircleIcon className="w-5 h-5 text-orange-500" />
            {t.selectDoctor}
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {doctors.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">{t.noDoctors}</p>
            ) : (
              doctors.map((doctor) => {
                const isSelected = selectedDoctor?.id === doctor.id;
                const hvPrice = Number(doctor.homeVisitPrice) || 0;
                return (
                  <button
                    key={doctor.id}
                    onClick={() => setSelectedDoctor(isSelected ? null : doctor)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {(doctor.fullName || 'D')[0]}
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`font-medium ${isSelected ? 'text-orange-700 dark:text-orange-300' : 'text-gray-900 dark:text-white'}`}>
                        {doctor.fullName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {doctor.specialization} • {doctor.experience} {t.experience}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                        {Math.floor(Number(hvPrice)).toLocaleString('ru-RU')}
                      </p>
                      <p className="text-xs text-gray-400">{t.currency}</p>
                    </div>
                    {isSelected && <CheckCircleIcon className="w-6 h-6 text-orange-500 flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Address */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-orange-500" />
            {t.enterAddress}
          </h3>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={t.addressPlaceholder}
            className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Phone */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <PhoneIcon className="w-5 h-5 text-orange-500" />
            {t.enterPhone}
          </h3>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.phonePlaceholder}
            className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Date Selection */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-orange-500" />
            {t.selectDate}
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
            {dateOptions.map((date) => {
              const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
              return (
                <button
                  key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  className={`flex flex-col items-center p-3 rounded-xl min-w-[70px] transition-colors ${
                    isSelected
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="text-xs font-medium">
                    {format(date, 'EEE', { locale: uz })}
                  </span>
                  <span className="text-lg font-bold mt-1">
                    {format(date, 'd')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Selection */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <ClockIcon className="w-5 h-5 text-orange-500" />
            {t.selectTime}
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {timeSlots.map((time) => {
              const isSelected = selectedTime === time;
              return (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{t.notes}</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.notesPlaceholder}
            rows={3}
            className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none text-sm"
          />
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 safe-area-bottom">
        {getPrice() > 0 && (
          <div className="flex justify-between items-center mb-3">
            <span className="text-gray-600 dark:text-gray-400">{t.total}:</span>
            <span className="text-xl font-bold text-orange-600 dark:text-orange-400">
              {Math.floor(getPrice()).toLocaleString('ru-RU')} {t.currency}
            </span>
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={submitting || !address.trim() || !phone.trim()}
          className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 ${
            submitting || !address.trim() || !phone.trim()
              ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg shadow-orange-500/30'
          }`}
        >
          {submitting ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              <HomeModernIcon className="w-5 h-5" />
              {t.book}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
