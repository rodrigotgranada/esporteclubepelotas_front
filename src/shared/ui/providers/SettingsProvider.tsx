'use client';

import React, { createContext, useCallback, useContext, useEffect } from 'react';
import { Settings, useSettingsStore } from '@/store/useSettingsStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { settingsApi } from '@/shared/api/settings.api';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { logNonNetworkWarning } from '@/shared/utils';
import { resolveClubFaviconConfig, syncDocumentFavicons } from '@/shared/utils/club-seo.utils';

const InitialSettingsContext = createContext<Settings | null>(null);

export const useResolvedSettings = (): Settings | null => {
  const initialSettings = useContext(InitialSettingsContext);
  const storeSettings = useSettingsStore((state) => state.settings);
  const hasLoadedFromApi = useSettingsStore((state) => state.hasLoadedFromApi);

  if (hasLoadedFromApi) {
    return storeSettings;
  }
  return initialSettings ?? storeSettings;
};

export const SettingsProvider = ({
  children,
  initialSettings = null,
}: {
  children: React.ReactNode;
  initialSettings?: Settings | null;
}) => {
  const { setSettings } = useSettingsStore();
  const storeSettings = useSettingsStore((state) => state.settings);
  const hasLoadedFromApi = useSettingsStore((state) => state.hasLoadedFromApi);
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
    if (initialSettings) {
      setSettings(initialSettings);
    }
    fetchSettings();
    fetchModules();
  }, [initialSettings, setSettings, fetchSettings, fetchModules]);

  const effectiveFaviconSettings = hasLoadedFromApi ? storeSettings : initialSettings;

  useEffect(() => {
    if (!effectiveFaviconSettings) return;
    syncDocumentFavicons(resolveClubFaviconConfig(effectiveFaviconSettings));
  }, [effectiveFaviconSettings]);

  useRealtimeEvents('settings', () => {
    fetchSettings();
  });

  useRealtimeEvents('system-modules', () => {
    fetchModules(true);
  });

  return (
    <InitialSettingsContext.Provider value={initialSettings}>
      {children}
    </InitialSettingsContext.Provider>
  );
};
