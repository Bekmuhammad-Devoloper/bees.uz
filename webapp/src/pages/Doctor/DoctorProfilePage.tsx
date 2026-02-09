import React, { useState, useEffect } from 'react';
import {
  PhoneIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  StarIcon,
  PencilIcon,
  CheckIcon,
  CurrencyDollarIcon,
  BuildingOfficeIcon,
  HomeModernIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store';
import { doctorService } from '../../services';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import type { Doctor, DoctorStats } from '../../types';

export const DoctorProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<Doctor | null>(null);
  const [stats, setStats] = useState<DoctorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    bio: '',
    specialization: '',
    experience: 0,
    consultationPrice: 0,
    homeVisitPrice: 0,
    homeVisitEnabled: false,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const [profileData, statsData] = await Promise.all([
        doctorService.getMyProfile(),
        doctorService.getMyStatistics(),
      ]);
      
      if (profileData) {
        setProfile(profileData);
        setEditForm({
          bio: profileData.bio || '',
          specialization: profileData.specialization || '',
          experience: Number(profileData.experience) || 0,
          consultationPrice: Math.floor(Number(profileData.consultationPrice)) || 0,
          homeVisitPrice: Math.floor(Number(profileData.homeVisitPrice)) || 0,
          homeVisitEnabled: profileData.homeVisitEnabled || false,
        });
      }
      
      if (statsData) {
        setStats(statsData);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      setError(t('doctor.profile.profileLoadError'));
      toast.error(t('doctor.profile.profileLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedProfile = await doctorService.updateMyProfile({
        bio: editForm.bio,
        specialization: editForm.specialization,
        experience: Number(editForm.experience) || 0,
        consultationPrice: Number(editForm.consultationPrice) || 0,
        homeVisitPrice: Number(editForm.homeVisitPrice) || 0,
        homeVisitEnabled: editForm.homeVisitEnabled,
      } as any);
      
      if (updatedProfile) {
        setProfile(updatedProfile);
      }
      
      setEditing(false);
      toast.success(t('doctor.profile.profileUpdated'));
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error(t('doctor.profile.profileUpdateError'));
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('uz-UZ').format(price) + ' ' + t('doctor.profile.currency');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-8 border border-red-500 text-center">
        <div className="text-red-500 text-lg mb-4">{error || t('doctor.profile.profileNotFound')}</div>
        <button
          onClick={loadProfile}
          className="px-6 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-all"
        >
          {t('doctor.profile.reload')}
        </button>
      </div>
    );
  }

  const doctorName = profile?.fullName || profile?.user?.name || 
    `${profile?.user?.firstName || ''} ${profile?.user?.lastName || ''}`.trim() || 
    user?.name || 
    'Shifokor';

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {doctorName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-black dark:text-white">{doctorName}</h2>
              <p className="text-primary-500">{profile?.specialization || profile?.category?.name || t('doctor.profile.specialist')}</p>
              <div className="flex items-center gap-2 mt-2">
                <StarIcon className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                <span className="text-yellow-500 font-semibold">{profile?.rating ? Number(profile.rating).toFixed(1) : '0.0'}</span>
                <span className="text-gray-500 dark:text-gray-400">({profile?.reviewCount || profile?.reviewsCount || 0} {t('doctor.profile.reviews')})</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="p-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
            title={t('doctor.profile.edit')}
          >
            <PencilIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-2xl font-bold text-primary-500">{stats?.totalAppointments || 0}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.totalAppointments')}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-2xl font-bold text-green-500">{stats?.completedAppointments || 0}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.completed')}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-2xl font-bold text-purple-500">{profile?.experience || 0} {t('doctor.profile.years')}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.experience')}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center border border-gray-200 dark:border-gray-700">
            <p className="text-2xl font-bold text-yellow-500">{profile?.patientsCount || 0}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.patients')}</p>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-black dark:text-white mb-6">
          {t('doctor.profile.personalInfo')}
        </h3>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t('doctor.profile.specialization')}</label>
              <input
                type="text"
                value={editForm.specialization}
                onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                placeholder={t('doctor.profile.specializationPlaceholder')}
                className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t('doctor.profile.experienceYears')}</label>
                <input
                  type="number"
                  value={editForm.experience}
                  onChange={(e) => setEditForm({ ...editForm, experience: parseInt(e.target.value) || 0 })}
                  placeholder="5"
                  min={0}
                  className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t('doctor.profile.consultationPrice')}</label>
                <input
                  type="number"
                  value={editForm.consultationPrice}
                  onChange={(e) => setEditForm({ ...editForm, consultationPrice: parseInt(e.target.value) || 0 })}
                  placeholder="100000"
                  min={0}
                  className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            {/* Uyga chaqiruv */}
            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <HomeModernIcon className="w-5 h-5 text-orange-500" />
                  <span className="font-medium text-gray-900 dark:text-white">
                    {t('doctor.profile.homeVisit', 'Uyga chaqiruv')}
                  </span>
                </div>
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={editForm.homeVisitEnabled}
                      onChange={(e) => setEditForm({ ...editForm, homeVisitEnabled: e.target.checked })}
                      className="sr-only peer"
                      title="Uyga chaqiruv"
                    />
                    <div className="w-10 h-6 bg-gray-300 dark:bg-gray-700 rounded-full peer-checked:bg-orange-500 transition-all"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                  </div>
                </label>
              </div>
              {editForm.homeVisitEnabled && (
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {t('doctor.profile.homeVisitPrice', 'Uyga chaqiruv narxi (so\'m)')}
                  </label>
                  <input
                    type="number"
                    value={editForm.homeVisitPrice}
                    onChange={(e) => setEditForm({ ...editForm, homeVisitPrice: parseInt(e.target.value) || 0 })}
                    placeholder="200000"
                    min={0}
                    className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t('doctor.profile.bio')}</label>
              <textarea
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                rows={3}
                placeholder={t('doctor.profile.bioPlaceholder')}
                className="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-black dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <CheckIcon className="w-4 h-4" />
                {saving ? t('doctor.profile.saving') : t('doctor.profile.save')}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-6 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
              >
                {t('doctor.profile.cancelEdit')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <PhoneIcon className="w-5 h-5 text-primary-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.phone')}</p>
                <p className="text-black dark:text-white">{profile?.user?.phone || user?.phone || '-'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <AcademicCapIcon className="w-5 h-5 text-primary-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.education')}</p>
                <p className="text-black dark:text-white">{profile?.education || '-'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <BriefcaseIcon className="w-5 h-5 text-primary-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.experience')}</p>
                <p className="text-black dark:text-white">{profile?.experience || 0} {t('doctor.profile.years')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <CurrencyDollarIcon className="w-5 h-5 text-primary-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.consultationPrice')}</p>
                <p className="text-black dark:text-white">{formatPrice(profile?.consultationPrice || 0)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
              <HomeModernIcon className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.homeVisit', 'Uyga chaqiruv')}</p>
                <p className="text-black dark:text-white">
                  {profile?.homeVisitEnabled
                    ? formatPrice(profile?.homeVisitPrice || 0)
                    : (t('doctor.profile.disabled', 'O\'chirilgan'))
                  }
                </p>
              </div>
            </div>
            {profile?.clinic && (
              <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                <BuildingOfficeIcon className="w-5 h-5 text-primary-500" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('doctor.profile.clinic')}</p>
                  <p className="text-black dark:text-white">{profile.clinic.name}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bio */}
      {!editing && profile?.bio && (
        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            {t('doctor.profile.about')}
          </h3>
          <p className="text-gray-600 dark:text-gray-300">{profile.bio}</p>
        </div>
      )}

      {/* Schedule Info */}
      {profile?.schedules && profile.schedules.length > 0 && (
        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-black dark:text-white mb-4">
            {t('doctor.profile.schedule')}
          </h3>
          <div className="space-y-2">
            {profile.schedules.filter(s => s.isActive).map((schedule) => (
              <div key={schedule.id} className="flex justify-between items-center p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                <span className="text-black dark:text-white capitalize">{schedule.dayOfWeek}</span>
                <span className="text-primary-500">{schedule.startTime} - {schedule.endTime}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
