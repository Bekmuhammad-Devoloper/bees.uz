import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  CalendarDaysIcon,
  ChartBarIcon,
  ClockIcon,
  UserIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  BellIcon,
  ArrowLeftOnRectangleIcon,
  HomeModernIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store';
import { useThemeStore } from '../../store/themeStore';
import { useTranslation } from 'react-i18next';
import { notificationService } from '../../services';

const menuItems = [
  { nameKey: 'doctor.sidebar.dashboard', path: '/doctor/dashboard', icon: ChartBarIcon },
  { nameKey: 'doctor.sidebar.todayAppointments', path: '/doctor/today', icon: CalendarDaysIcon },
  { nameKey: 'doctor.sidebar.allAppointments', path: '/doctor/appointments', icon: ClockIcon },
  { nameKey: 'doctor.sidebar.schedule', path: '/doctor/schedule', icon: CalendarDaysIcon },
  { nameKey: 'doctor.sidebar.homeVisits', path: '/doctor/home-visits', icon: HomeModernIcon },
  { nameKey: 'doctor.sidebar.profile', path: '/doctor/profile', icon: UserIcon },
  { nameKey: 'doctor.sidebar.settings', path: '/doctor/settings', icon: Cog6ToothIcon },
];

export const DoctorLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadUnreadCount = async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count || 0);
    } catch (error) {
      console.error('Failed to load unread count:', error);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div 
      className="min-h-screen bg-white dark:bg-black text-black dark:text-white"
    >
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full bg-gray-100 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 z-40 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <img src="/logo.jpg" alt="Bee's Medical" className="w-8 h-8 object-contain rounded-lg" />
              <span className="text-lg font-bold text-black dark:text-white">{t('doctor.sidebar.title')}</span>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title={t('doctor.sidebar.collapse')}
          >
            <ChevronLeftIcon
              className={`w-5 h-5 text-gray-600 dark:text-gray-400 transition-transform ${
                sidebarCollapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Menu */}
        <nav className="p-2 flex-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all mb-1 ${
                  isActive
                    ? 'bg-primary-500 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-black dark:hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium">{t(item.nameKey)}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="p-2 border-t border-gray-200 dark:border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && (
              <span className="text-sm font-medium">{t('doctor.sidebar.logout')}</span>
            )}
          </button>
        </div>
      </aside>

      {/* Header */}
      <header
        className={`fixed top-0 right-0 h-16 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-30 transition-all duration-300 flex items-center justify-between px-6 ${
          sidebarCollapsed ? 'left-16' : 'left-64'
        }`}
      >
        <div>
          <h1 className="text-lg font-semibold text-black dark:text-white">{t('doctor.panel')}</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">{user?.name || t('doctor.sidebar.title')}</p>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/doctor/notifications')}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg relative transition-colors" 
            title={t('doctor.settings.notifications')}
          >
            <BellIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 rounded-full text-[10px] text-white flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0) || 'D'}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 pt-20 min-h-screen bg-white dark:bg-black ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
