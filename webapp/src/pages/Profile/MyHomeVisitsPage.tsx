import React, { useEffect, useState } from 'react';
import {
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  XMarkIcon,
  CalendarDaysIcon,
  HomeModernIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { Header } from '../../components/layout';
import { PageLoading } from '../../components/ui';
import { useAppStore } from '../../store';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface HomeVisitItem {
  id: string;
  address: string;
  phone: string;
  visitDate: string;
  visitTime: string;
  status: string;
  reason?: string;
  price?: number;
  doctor?: {
    fullName?: string;
    specialization?: string;
  };
  patient?: {
    name?: string;
    phone?: string;
  };
  createdAt: string;
}

const translations = {
  uz: {
    title: 'Uyga chaqiruvlarim',
    empty: 'Uyga chaqiruvlar topilmadi',
    emptyDesc: 'Siz hali uyga chaqiruv buyurtma bermagansiz',
    cancel: 'Bekor qilish',
    cancelSuccess: 'Uyga chaqiruv bekor qilindi',
    cancelError: 'Bekor qilishda xatolik',
    confirmCancel: 'Haqiqatan ham bekor qilmoqchimisiz?',
    registeredPhone: "Ro'yxatdan o'tgan raqam",
    orderPhone: 'Buyurtma raqami',
    status: {
      pending: 'Kutilmoqda',
      assigned: 'Haydovchi tayinlandi',
      on_the_way: "Yo'lda",
      arrived: 'Yetib keldi',
      completed: 'Tugallangan',
      cancelled: 'Bekor qilindi',
    } as Record<string, string>,
    currency: "so'm",
    doctor: 'Shifokor',
  },
  ru: {
    title: 'Мои вызовы на дом',
    empty: 'Вызовы на дом не найдены',
    emptyDesc: 'Вы ещё не заказывали вызов на дом',
    cancel: 'Отменить',
    cancelSuccess: 'Вызов на дом отменён',
    cancelError: 'Ошибка при отмене',
    confirmCancel: 'Вы уверены, что хотите отменить?',
    registeredPhone: 'Зарегистрированный номер',
    orderPhone: 'Номер в заказе',
    status: {
      pending: 'Ожидание',
      assigned: 'Водитель назначен',
      on_the_way: 'В пути',
      arrived: 'Прибыл',
      completed: 'Завершено',
      cancelled: 'Отменено',
    } as Record<string, string>,
    currency: 'сум',
    doctor: 'Врач',
  },
};

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  assigned: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  on_the_way: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400',
  arrived: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
};

export const MyHomeVisitsPage: React.FC = () => {
  const { language } = useAppStore();
  const t = translations[language] || translations.uz;
  const [visits, setVisits] = useState<HomeVisitItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVisits();
  }, []);

  const loadVisits = async () => {
    try {
      setLoading(true);
      // Foydalanuvchining o'z uyga chaqiruvlarini olish
      const response = await api.get('/driver/my-home-visits');
      const data = response.data?.data || response.data || [];
      setVisits(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load home visits:', error);
      setVisits([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm(t.confirmCancel)) return;
    try {
      await api.patch(`/driver/home-visits/${id}/cancel-by-user`);
      toast.success(t.cancelSuccess);
      loadVisits();
    } catch (error) {
      toast.error(t.cancelError);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  if (loading) return <PageLoading />;

  return (
    <div className="min-h-screen pb-20 bg-white dark:bg-black text-black dark:text-white">
      <Header title={t.title} showBack />

      <div className="p-4">
        {visits.length === 0 ? (
          <div className="text-center py-16">
            <HomeModernIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">{t.empty}</h3>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">{t.emptyDesc}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visits.map((visit) => {
              const canCancel = ['pending', 'assigned'].includes(visit.status);
              return (
                <div
                  key={visit.id}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl border border-white/40 dark:border-gray-700/40 p-4 shadow-sm"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <CalendarDaysIcon className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatDate(visit.visitDate)}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {visit.visitTime}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[visit.status] || statusColors.pending}`}>
                      {t.status[visit.status] || visit.status}
                    </span>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2 mb-2">
                    <MapPinIcon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-700 dark:text-gray-300">{visit.address}</p>
                  </div>

                  {/* Phone - registered */}
                  {visit.patient?.phone && (
                    <div className="flex items-center gap-2 mb-2">
                      <PhoneIcon className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">{t.registeredPhone}:</span>
                      <a href={`tel:${visit.patient.phone}`} className="text-sm text-green-500 hover:underline">
                        {visit.patient.phone}
                      </a>
                    </div>
                  )}

                  {/* Phone - order */}
                  <div className="flex items-center gap-2 mb-2">
                    <PhoneIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">{t.orderPhone}:</span>
                    <a href={`tel:${visit.phone}`} className="text-sm text-blue-500 hover:underline">
                      {visit.phone}
                    </a>
                  </div>

                  {/* Reason */}
                  {visit.reason && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 italic">
                      {visit.reason}
                    </p>
                  )}

                  {/* Price */}
                  {visit.price && Number(visit.price) > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                        {Math.floor(Number(visit.price)).toLocaleString('ru-RU')} {t.currency}
                      </span>
                    </div>
                  )}

                  {/* Cancel Button */}
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(visit.id)}
                      className="mt-2 w-full py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/40 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <XMarkIcon className="w-4 h-4" />
                      {t.cancel}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
