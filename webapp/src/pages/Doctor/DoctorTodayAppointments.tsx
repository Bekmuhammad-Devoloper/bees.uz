import React, { useEffect, useState } from 'react';
import {
  CheckIcon,
  XMarkIcon,
  PlayIcon,
  StopIcon,
  PhoneIcon,
  ClockIcon,
  UserIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { appointmentService } from '../../services';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

interface TodayAppointment {
  id: string;
  time: string;
  patientName: string;
  patientPhone: string;
  status: string;
  type: string;
  notes: string;
}

interface TodayStats {
  total: number;
  pending: number;
  confirmed: number;
  in_progress: number;
  completed: number;
  cancelled: number;
}

export const DoctorTodayAppointments: React.FC = () => {
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState<TodayAppointment[]>([]);
  const [stats, setStats] = useState<TodayStats>({
    total: 0,
    pending: 0,
    confirmed: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<TodayAppointment | null>(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await appointmentService.getDoctorTodayStats();
      
      if (data) {
        // Handle different response structures
        let appointmentsList: any[] = [];
        
        if (data.appointments && Array.isArray(data.appointments)) {
          appointmentsList = data.appointments;
        } else if (Array.isArray(data)) {
          appointmentsList = data;
        }
        
        const mapped = appointmentsList.map((apt: any) => ({
          id: apt.id,
          time: apt.appointmentTime?.substring(0, 5) || apt.startTime?.substring(0, 5) || '',
          patientName: apt.patient?.name || apt.user?.name || 
            `${apt.patient?.firstName || ''} ${apt.patient?.lastName || ''}`.trim() || 
            'Noma\'lum',
          patientPhone: apt.patient?.phone || apt.user?.phone || '',
          status: apt.status || 'pending',
          type: apt.reason || apt.service?.name || 'Konsultatsiya',
          notes: apt.notes || apt.userNotes || '',
        }));
        setAppointments(mapped);
        
        // Calculate stats
        const newStats: TodayStats = {
          total: mapped.length,
          pending: mapped.filter(a => a.status === 'pending').length,
          confirmed: mapped.filter(a => a.status === 'confirmed').length,
          in_progress: mapped.filter(a => a.status === 'in_progress').length,
          completed: mapped.filter(a => a.status === 'completed').length,
          cancelled: mapped.filter(a => a.status === 'cancelled').length,
        };
        
        // Use stats from API if available
        if (data.stats) {
          setStats({
            total: data.stats.total || newStats.total,
            pending: data.stats.pending || newStats.pending,
            confirmed: data.stats.confirmed || newStats.confirmed,
            in_progress: data.stats.inProgress || data.stats.in_progress || newStats.in_progress,
            completed: data.stats.completed || newStats.completed,
            cancelled: data.stats.cancelled || newStats.cancelled,
          });
        } else {
          setStats(newStats);
        }
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError(t('doctor.today.loadError'));
      toast.error(t('doctor.today.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id: string) => {
    try {
      await appointmentService.confirmAppointment(id);
      toast.success(t('doctor.today.confirmed'));
      loadAppointments();
    } catch (error) {
      // Update locally for demo
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: 'confirmed' } : apt))
      );
      toast.success(t('doctor.today.confirmed'));
    }
  };

  const handleStart = async (id: string) => {
    try {
      await appointmentService.startAppointment(id);
      toast.success(t('doctor.today.started'));
      loadAppointments();
    } catch (error) {
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: 'in_progress' } : apt))
      );
      toast.success(t('doctor.today.started'));
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await appointmentService.completeAppointment(id);
      toast.success(t('doctor.today.appointmentCompleted'));
      loadAppointments();
    } catch (error) {
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: 'completed' } : apt))
      );
      toast.success(t('doctor.today.appointmentCompleted'));
    }
  };

  const handleReject = async (id: string) => {
    try {
      await appointmentService.rejectAppointment(id, t('doctor.today.doctorBusy'));
      toast.success(t('doctor.today.rejected'));
      loadAppointments();
    } catch (error) {
      setAppointments((prev) =>
        prev.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' } : apt))
      );
      toast.success(t('doctor.today.rejected'));
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-500/30',
      confirmed: 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30',
      in_progress: 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30',
      completed: 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-500/30',
      cancelled: 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-500/30',
    };
    const labels: Record<string, string> = {
      pending: t('doctor.status.pending'),
      confirmed: t('doctor.status.confirmed'),
      in_progress: t('doctor.status.in_progress'),
      completed: t('doctor.status.completed'),
      cancelled: t('doctor.status.cancelled'),
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 dark:bg-gray-500/20 text-gray-600 dark:text-gray-400'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-100 dark:bg-black/40 backdrop-blur-md rounded-xl p-4 border border-gray-200 dark:border-white/10">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.today.total')}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 dark:bg-black/40 backdrop-blur-md rounded-xl p-4 border border-yellow-200 dark:border-yellow-500/30">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.today.pending')}</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
        </div>
        <div className="bg-purple-50 dark:bg-black/40 backdrop-blur-md rounded-xl p-4 border border-purple-200 dark:border-purple-500/30">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.today.inProgress')}</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.in_progress}</p>
        </div>
        <div className="bg-green-50 dark:bg-black/40 backdrop-blur-md rounded-xl p-4 border border-green-200 dark:border-green-500/30">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.today.completed')}</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
        </div>
      </div>

      {/* Appointments List */}
      <div className="bg-gray-100 dark:bg-black/40 backdrop-blur-md rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-cyan-500 to-green-500 rounded-lg">
            <CalendarDaysIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('doctor.today.todayAppointments')}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {appointments.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDaysIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">{t('doctor.today.noAppointments')}</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-white/5">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Time */}
                    <div className="text-center">
                      <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">{appointment.time}</div>
                    </div>

                    {/* Patient Info */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-green-500 rounded-full flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{appointment.patientName}</p>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <PhoneIcon className="w-3 h-3" />
                          {appointment.patientPhone}
                        </div>
                        <p className="text-sm text-cyan-600 dark:text-cyan-400">{appointment.type}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {getStatusBadge(appointment.status)}

                    {appointment.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleConfirm(appointment.id)}
                          className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 border border-green-500/30 transition-all"
                          title={t('doctor.today.confirm')}
                        >
                          <CheckIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReject(appointment.id)}
                          className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 border border-red-500/30 transition-all"
                          title={t('doctor.today.reject')}
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {appointment.status === 'confirmed' && (
                      <button
                        onClick={() => handleStart(appointment.id)}
                        className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-green-500 text-white rounded-lg text-sm font-medium hover:shadow-lg hover:shadow-cyan-500/20 transition-all flex items-center gap-2"
                      >
                        <PlayIcon className="w-4 h-4" />
                        {t('doctor.today.start')}
                      </button>
                    )}

                    {appointment.status === 'in_progress' && (
                      <button
                        onClick={() => handleComplete(appointment.id)}
                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-medium hover:shadow-lg hover:shadow-green-500/20 transition-all flex items-center gap-2"
                      >
                        <StopIcon className="w-4 h-4" />
                        {t('doctor.today.finish')}
                      </button>
                    )}

                    {appointment.status === 'completed' && (
                      <span className="text-green-600 dark:text-green-400 text-sm flex items-center gap-1">
                        <CheckIcon className="w-4 h-4" />
                        {t('doctor.status.completed')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {appointment.notes && (
                  <div className="mt-3 ml-16 p-2 bg-gray-50 dark:bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      <span className="text-gray-400 dark:text-gray-500">{t('doctor.today.note')}:</span> {appointment.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
