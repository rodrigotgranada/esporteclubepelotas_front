import { api } from '@/services/api';
import { Settings } from '@/store/useSettingsStore';
import { uploadMedia, submitMultipartWithPayload } from '@/shared/services/media-upload.service';

export const settingsApi = {
  getSettings: async (): Promise<Settings> => {
    const response = await api.get('/settings');
    return response.data;
  },

  uploadLogoMedia: async (file: File): Promise<string> => {
    const res = await uploadMedia(file, {
      endpoint: '/settings/upload-logo',
      folder: 'settings',
      legacyFieldName: 'logo',
    });
    return res.url;
  },

  uploadComingSoonImage: async (file: File): Promise<string> => {
    const res = await uploadMedia(file, {
      endpoint: '/settings/upload-coming-soon',
      folder: 'settings/coming-soon',
      prefix: 'coming-soon',
    });
    return res.url;
  },

  updateSettings: async (data: any, file?: File): Promise<Settings> => {
    if (!file) {
      const response = await api.put('/settings', data);
      return response.data;
    }
    return submitMultipartWithPayload<Settings>({
      endpoint: '/settings',
      method: 'put',
      data,
      file,
      legacyFieldName: 'logo',
      prefix: 'club-logo',
    });
  },
};
