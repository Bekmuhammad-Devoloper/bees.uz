import api from './api';

export interface GlobalSettings {
  theme: 'light' | 'dark' | 'system';
  language?: string;
}

export const settingsService = {
  // Global sozlamalarni olish (Public) - backend faqat theme endpointi bor
  getGlobalSettings: async (): Promise<GlobalSettings> => {
    const response = await api.get('/settings/theme');
    const data = response.data?.data || response.data;
    return {
      theme: data?.theme || 'system',
    };
  },

  // Temani olish (Public)
  getTheme: async (): Promise<string> => {
    const response = await api.get('/settings/theme');
    const data = response.data?.data || response.data;
    return data?.theme || 'system';
  },

  // Global sozlamalarni saqlash (Admin) - backend faqat theme endpointi bor
  saveGlobalSettings: async (settings: GlobalSettings): Promise<GlobalSettings> => {
    const response = await api.post('/settings/theme', { theme: settings.theme });
    const data = response.data?.data || response.data;
    return {
      theme: data?.theme || settings.theme,
    };
  },

  // Temani o'zgartirish (Admin)
  setTheme: async (theme: string): Promise<string> => {
    const response = await api.post('/settings/theme', { theme });
    const data = response.data?.data || response.data;
    return data?.theme || theme;
  },
};
