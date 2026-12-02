'use client';

import React, { useCallback, useEffect } from 'react';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { settingsApi } from '@/shared/api/settings.api';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { logNonNetworkWarning } from '@/shared/utils';

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const { setSettings } = useSettingsStore();
  const { fetchModules } = useSystemModulesStore();

  const fetchSettings = useCallback(async () => {
    try {
      const settings = await settingsApi.getSettings();
      if (settings) {
        setSettings(settings);
      }
    } catch (error: unknown) {
      logNonNetworkWarning(
        'Configurações institucionais carregadas com padrões locais:',
        error,
      );
    }
  }, [setSettings]);

  useEffect(() => {
    fetchSettings();
    fetchModules();
  }, [fetchSettings, fetchModules]);

  useRealtimeEvents('settings', () => {
    fetchSettings();
  });

  useRealtimeEvents('system-modules', () => {
    fetchModules(true);
  });

  return <>{children}</>;
};
