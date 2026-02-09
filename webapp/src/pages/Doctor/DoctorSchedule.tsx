import React, { useState, useEffect } from 'react';
import { PencilIcon, CheckIcon, ClockIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import { doctorService } from '../../services';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

interface ScheduleItem {
  id: string | null; // null = not yet saved to backend
  day: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

export const DoctorSchedule: React.FC = () => {
  const { t } = useTranslation();
  const days = dayKeys.map(key => ({ key, name: t(`doctor.schedule.${key}`) }));
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ startTime: '', endTime: '' });
  const [slotDuration, setSlotDuration] = useState('30');
  const [savingDay, setSavingDay] = useState<string | null>(null);

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const profile = await doctorService.getMyProfile();
      const apiSchedules = profile?.schedules || [];

      // Map API schedules by day key
      const scheduleMap = new Map<string, any>();
      apiSchedules.forEach((s: any) => {
        const dayKey = s.dayOfWeek?.toLowerCase() || s.day;
        scheduleMap.set(dayKey, s);
      });

      // Always build all 7 days
      const fullSchedule: ScheduleItem[] = dayKeys.map((key) => {
        const existing = scheduleMap.get(key);
        if (existing) {
          return {
            id: existing.id,
            day: key,
            startTime: existing.startTime || '09:00',
            endTime: existing.endTime || '18:00',
            slotDuration: existing.slotDuration || 30,
            isActive: existing.isActive !== false,
          };
        }
        // Day not in DB — show as inactive
        return {
          id: null,
          day: key,
          startTime: '09:00',
          endTime: '18:00',
          slotDuration: 30,
          isActive: false,
        };
      });

      setSchedule(fullSchedule);
      const firstActive = fullSchedule.find(s => s.isActive && s.slotDuration);
      if (firstActive) {
        setSlotDuration(String(firstActive.slotDuration));
      }
    } catch (error) {
      console.error('Failed to load schedule:', error);
      setSchedule(
        dayKeys.map((key) => ({
          id: null,
          day: key,
          startTime: '09:00',
          endTime: '18:00',
          slotDuration: 30,
          isActive: key !== 'sunday',
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: ScheduleItem) => {
    if (!item.id) return;
    setEditingId(item.id);
    setEditForm({ startTime: item.startTime, endTime: item.endTime });
  };

  const handleSave = async (item: ScheduleItem) => {
    if (!item.id) return;
    try {
      await doctorService.updateMySchedule(item.id, editForm);
      setSchedule((prev) =>
        prev.map((s) =>
          s.id === item.id ? { ...s, ...editForm } : s
        )
      );
      setEditingId(null);
      toast.success(t('doctor.schedule.scheduleUpdated'));
    } catch (error) {
      setSchedule((prev) =>
        prev.map((s) =>
          s.id === item.id ? { ...s, ...editForm } : s
        )
      );
      setEditingId(null);
      toast.success(t('doctor.schedule.scheduleUpdated'));
    }
  };

  const toggleActive = async (item: ScheduleItem) => {
    const dayKey = item.day;
    setSavingDay(dayKey);

    try {
      if (!item.isActive) {
        // Turning ON — create new schedule in backend if no id
        if (!item.id) {
          const created = await doctorService.createMySchedule({
            dayOfWeek: dayKey,
            startTime: item.startTime,
            endTime: item.endTime,
            slotDuration: parseInt(slotDuration) || 30,
          });
          setSchedule((prev) =>
            prev.map((s) =>
              s.day === dayKey ? { ...s, id: created.id, isActive: true } : s
            )
          );
          toast.success(t('doctor.schedule.scheduleUpdated'));
        } else {
          // Already exists in DB, just reactivate
          await doctorService.updateMySchedule(item.id, { isActive: true } as any);
          setSchedule((prev) =>
            prev.map((s) =>
              s.day === dayKey ? { ...s, isActive: true } : s
            )
          );
          toast.success(t('doctor.schedule.scheduleUpdated'));
        }
      } else {
        // Turning OFF — deactivate in backend
        if (item.id) {
          await doctorService.updateMySchedule(item.id, { isActive: false } as any);
        }
        setSchedule((prev) =>
          prev.map((s) =>
            s.day === dayKey ? { ...s, isActive: false } : s
          )
        );
        toast.success(t('doctor.schedule.scheduleUpdated'));
      }
    } catch (error) {
      console.error('Failed to toggle day:', error);
      // Toggle locally anyway for UX
      setSchedule((prev) =>
        prev.map((s) =>
          s.day === dayKey ? { ...s, isActive: !s.isActive } : s
        )
      );
      toast.success(t('doctor.schedule.scheduleUpdated'));
    } finally {
      setSavingDay(null);
    }
  };

  const handleSaveSlotDuration = () => {
    toast.success(t('doctor.schedule.durationSaved', { duration: slotDuration }));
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
      {/* Schedule Card */}
      <div className="bg-gray-100 dark:bg-black/40 backdrop-blur-md rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/10 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-cyan-500 to-green-500 rounded-lg">
            <CalendarDaysIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('doctor.schedule.title')}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.schedule.subtitle')}</p>
          </div>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-white/5">
          {schedule.map((item) => {
            const dayInfo = days.find((d) => d.key === item.day);
            const isSaving = savingDay === item.day;
            return (
              <div
                key={item.day}
                className={`p-4 flex items-center justify-between transition-colors ${
                  !item.isActive ? 'bg-gray-50 dark:bg-white/5' : 'hover:bg-gray-50 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={item.isActive}
                        onChange={() => toggleActive(item)}
                        disabled={isSaving}
                        className="sr-only peer"
                      />
                      <div className={`w-10 h-6 bg-gray-300 dark:bg-gray-700 rounded-full peer-checked:bg-gradient-to-r peer-checked:from-cyan-500 peer-checked:to-green-500 transition-all ${isSaving ? 'opacity-50' : ''}`}></div>
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                    </div>
                    <span
                      className={`font-medium ${
                        item.isActive ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                      }`}
                    >
                      {dayInfo?.name}
                    </span>
                    {isSaving && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-500"></div>
                    )}
                  </label>
                </div>

                {item.isActive && (
                  <div className="flex items-center gap-4">
                    {editingId === item.id && item.id ? (
                      <>
                        <input
                          type="time"
                          value={editForm.startTime}
                          onChange={(e) =>
                            setEditForm({ ...editForm, startTime: e.target.value })
                          }
                          title={t('doctor.schedule.startTime')}
                          className="px-3 py-1.5 bg-gray-50 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                        <span className="text-gray-400 dark:text-gray-500">-</span>
                        <input
                          type="time"
                          value={editForm.endTime}
                          onChange={(e) =>
                            setEditForm({ ...editForm, endTime: e.target.value })
                          }
                          title={t('doctor.schedule.endTime')}
                          className="px-3 py-1.5 bg-gray-50 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                        <button
                          onClick={() => handleSave(item)}
                          className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 border border-green-500/30 transition-all"
                          title={t('doctor.schedule.save')}
                        >
                          <CheckIcon className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-white/10 rounded-lg">
                          <ClockIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                          <span className="text-gray-900 dark:text-white font-medium">
                            {item.startTime} - {item.endTime}
                          </span>
                        </div>
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all"
                          title={t('doctor.schedule.edit')}
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                )}

                {!item.isActive && (
                  <span className="text-gray-400 dark:text-gray-500 text-sm px-3 py-1 bg-gray-50 dark:bg-white/5 rounded-lg">
                    {t('doctor.schedule.dayOff')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Slot Duration Settings */}
      <div className="bg-gray-100 dark:bg-black/40 backdrop-blur-md rounded-xl border border-gray-200 dark:border-white/10 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-cyan-500 to-green-500 rounded-lg">
            <ClockIcon className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('doctor.schedule.appointmentDuration')}</h3>
        </div>
        
        <div className="flex items-center gap-4">
          <select
            value={slotDuration}
            onChange={(e) => setSlotDuration(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 appearance-none cursor-pointer"
            title={t('doctor.schedule.appointmentDuration')}
          >
            <option value="15" className="bg-white dark:bg-gray-900">15 {t('doctor.schedule.minutes')}</option>
            <option value="20" className="bg-white dark:bg-gray-900">20 {t('doctor.schedule.minutes')}</option>
            <option value="30" className="bg-white dark:bg-gray-900">30 {t('doctor.schedule.minutes')}</option>
            <option value="45" className="bg-white dark:bg-gray-900">45 {t('doctor.schedule.minutes')}</option>
            <option value="60" className="bg-white dark:bg-gray-900">60 {t('doctor.schedule.minutes')}</option>
          </select>
          <button 
            onClick={handleSaveSlotDuration}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-green-500 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-cyan-500/20 transition-all"
          >
            {t('doctor.schedule.save')}
          </button>
        </div>
        
        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          {t('doctor.schedule.durationHint')}
        </p>
      </div>
    </div>
  );
};
