'use client';

import { useSettingsStore } from '@/store/useSettingsStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { sanitizeSafeUrl } from '@/shared/utils';

export interface StoreLinkInfo {
  isActive: boolean;
  url: string | null;
  target: '_blank';
  rel: 'noopener noreferrer';
}

export const useStoreLink = (): StoreLinkInfo => {
  const { settings } = useSettingsStore();
  const { isModuleActive } = useSystemModulesStore();

  const rawUrl = settings?.storeExternalUrl?.trim() || '';
  const safeUrl = rawUrl ? sanitizeSafeUrl(rawUrl) : null;
  const validHttpUrl =
    safeUrl && (safeUrl.startsWith('http://') || safeUrl.startsWith('https://'))
      ? safeUrl
      : null;

  const isActive = Boolean(isModuleActive('store') && settings?.storeIsOnlineActive && validHttpUrl);

  return {
    isActive,
    url: validHttpUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
  };
};
