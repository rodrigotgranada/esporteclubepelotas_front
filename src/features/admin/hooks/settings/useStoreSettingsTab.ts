'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import { useSettingsStore } from '@/store/useSettingsStore';
import { settingsApi } from '@/shared/api/settings.api';
import {
  storeSettingsSchema,
  StoreSettingsFormData,
} from '@/features/admin/schemas/settings/store-settings.schema';
import { STORE_SETTINGS_TEXTS } from '../../ui/components/settings/store/StoreSettingsTab.constants';

export const useStoreSettingsTab = () => {
  const { settings, updateSettings } = useSettingsStore();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<StoreSettingsFormData>({
    resolver: zodResolver(storeSettingsSchema),
    defaultValues: {
      storeIsOnlineActive: false,
      storeExternalUrl: '',
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (settings) {
      reset({
        storeIsOnlineActive: Boolean(settings.storeIsOnlineActive),
        storeExternalUrl: settings.storeExternalUrl ?? '',
      });
    }
  }, [settings, reset]);

  const handleSave = form.handleSubmit(async (data) => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const updated = await settingsApi.updateSettings({
        storeIsOnlineActive: data.storeIsOnlineActive,
        storeExternalUrl: data.storeExternalUrl.trim(),
      });
      if (updated) {
        updateSettings(updated);
      }
      toast.success(STORE_SETTINGS_TEXTS.SAVE_SUCCESS);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        STORE_SETTINGS_TEXTS.SAVE_ERROR;
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  });

  return {
    form,
    isLoading,
    handleSave,
  };
};
