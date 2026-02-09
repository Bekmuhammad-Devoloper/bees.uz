import React, { useEffect, useState } from 'react';
import {
  MapPinIcon,
  PhoneIcon,
  ClockIcon,
  CalendarDaysIcon,
  HomeModernIcon,
  UserCircleIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface HomeVisitItem {
  id: string;
  address: string;
  phone: string;
  visitDate: string;
  visitTime: string;
  status: string;
  reason?: string;
  price?: number;
  landmark?: string;
  patient?: {
    id: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
  driver?: {
    id: string;
    user?: {
      name?: string;
      phone?: string;
    };
  };
  createdAt: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  assigned: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  on_the_way: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400',
  arrived: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
};

const statusLabels: Record<string, Record<string, string>> = {
  uz: {
    pending: 'Kutilmoqda',
    assigned: 'Haydovchi tayinlandi',
    on_the_way: "Yo'lda",
    arrived: 'Yetib keldi',
    completed: 'Tugallangan',
    cancelled: 'Bekor qilindi',
  },
  ru: {
    pending: 'Ожидание',
    assigned: 'Водитель назначен',
    on_the_way: 'В пути',
    arrived: 'Прибыл',
    completed: 'Завершено',
    cancelled: 'Отменено',
  },
};

export const DoctorHomeVisits: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ru' ? 'ru' : 'uz';

  const [visits, setVisits] = useState<HomeVisitItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

  useEffect(() => {
    loadVisits();
  }, []);

  const loadVisits = async () => {
    try {
      setLoading(true);
      const response = await api.get('/driver/doctor-home-visits');
      const data = response.data?.data || response.data || [];
      setVisits(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load doctor home visits:', error);
      setVisits([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'uz-UZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getPatientName = (visit: HomeVisitItem) => {
    if (visit.patient?.name) return visit.patient.name;
    if (visit.patient?.firstName || visit.patient?.lastName) {
      return `${visit.patient.firstName || ''} ${visit.patient.lastName || ''}`.trim();
    }
    return lang === 'ru' ? 'Неизвестный пациент' : "Noma'lum bemor";
  };

  const getDriverName = (visit: HomeVisitItem) => {
    if (visit.driver?.user?.name) return visit.driver.user.name;
    return null;
  };

  const filteredVisits = visits.filter((v) => {
    const status = v.status?.toLowerCase();
    if (filter === 'active') return !['completed', 'cancelled'].includes(status);
    if (filter === 'completed') return status === 'completed';
    if (filter === 'cancelled') return status === 'cancelled';
    return true;
  });

  const activeCount = visits.filter((v) => !['completed', 'cancelled'].includes(v.status?.toLowerCase())).length;
  const completedCount = visits.filter((v) => v.status?.toLowerCase() === 'completed').length;
  const cancelledCount = visits.filter((v) => v.status?.toLowerCase() === 'cancelled').length;

  const labels = {
    uz: {
      title: 'Uyga chaqiruvlar',
      subtitle: 'Sizga tegishli uyga chaqiruvlar',
      empty: 'Uyga chaqiruvlar topilmadi',
      emptyDesc: 'Hozircha sizga tegishli uyga chaqiruvlar mavjud emas',
      all: 'Barchasi',
      active: 'Faol',
      completed: 'Tugallangan',
      cancelled: 'Bekor qilingan',
      patient: 'Bemor',
      driver: 'Haydovchi',
      reason: 'Sabab',
      landmark: "Mo'ljal",
      currency: "so'm",
      total: 'Jami',
    },
    ru: {
      title: 'Вызовы на дом',
      subtitle: 'Ваши вызовы на дом',
      empty: 'Вызовы на дом не найдены',
      emptyDesc: 'На данный момент нет вызовов, связанных с вами',
      all: 'Все',
      active: 'Активные',
      completed: 'Завершённые',
      cancelled: 'Отменённые',
      patient: 'Пациент',
      driver: 'Водитель',
      reason: 'Причина',
      landmark: 'Ориентир',
      currency: 'сум',
      total: 'Всего',
    },
  };

  const l = labels[lang];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{l.title}</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">{l.subtitle}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">{l.total}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{visits.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">{l.active}</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{activeCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">{l.completed}</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{completedCount}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">{l.cancelled}</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{cancelledCount}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filter === f
                ? 'bg-primary-500 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {l[f]} {f === 'all' ? `(${visits.length})` : f === 'active' ? `(${activeCount})` : f === 'completed' ? `(${completedCount})` : `(${cancelledCount})`}
          </button>
        ))}
      </div>

      {/* Visit List */}
      {filteredVisits.length === 0 ? (
        <div className="text-center py-16">
          <HomeModernIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{l.empty}</h3>
          <p className="text-gray-500 dark:text-gray-400">{l.emptyDesc}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredVisits.map((visit) => {
            const status = visit.status?.toLowerCase();
            return (
              <div
                key={visit.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
              >
                {/* Top row: patient + status */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                      <UserCircleIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {getPatientName(visit)}
                      </h3>
                      {visit.patient?.phone && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{visit.patient.phone}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                    {statusLabels[lang]?.[status] || status}
                  </span>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <CalendarDaysIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{formatDate(visit.visitDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <ClockIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{visit.visitTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPinIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{visit.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <PhoneIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{visit.phone}</span>
                  </div>
                </div>

                {/* Additional info */}
                <div className="mt-3 space-y-2">
                  {visit.reason && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">{l.reason}:</span> {visit.reason}
                    </p>
                  )}
                  {visit.landmark && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">{l.landmark}:</span> {visit.landmark}
                    </p>
                  )}
                  {getDriverName(visit) && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">{l.driver}:</span> {getDriverName(visit)}
                    </p>
                  )}
                </div>

                {/* Price */}
                {visit.price && Number(visit.price) > 0 && (
                  <div className="mt-3 flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <CurrencyDollarIcon className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                      {Math.floor(Number(visit.price)).toLocaleString()} {l.currency}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
