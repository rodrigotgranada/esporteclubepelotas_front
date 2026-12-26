'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { getUserRoleNames, hasModulePermissionForUser } from '../../constants/admin-rbac.constants';

export type SettingsTabId = 'LOGO' | 'THEME' | 'SOCIAL' | 'CONTACTS' | 'STORE' | 'EMAIL' | 'EMAIL_TEMPLATES' | 'BACKUP';

export const useSettingsFeature = () => {
  const { user } = useAuthStore();
  const isOwner = useMemo(
    () => getUserRoleNames(user).includes('OWNER'),
    [user],
  );
  const canManageGlobalSettings = useMemo(
    () => hasModulePermissionForUser(user, 'settings'),
    [user],
  );
  const canManageStore = useMemo(
    () => canManageGlobalSettings || hasModulePermissionForUser(user, 'store'),
    [canManageGlobalSettings, user],
  );

  const allowedTabIds = useMemo<SettingsTabId[]>(() => {
    const ids: SettingsTabId[] = [];
    if (canManageGlobalSettings) {
      ids.push('LOGO', 'THEME', 'SOCIAL', 'CONTACTS');
    }
    if (canManageStore) {
      ids.push('STORE');
    }
    if (isOwner) {
      ids.push('EMAIL', 'EMAIL_TEMPLATES', 'BACKUP');
    }
    return ids;
  }, [canManageGlobalSettings, canManageStore, isOwner]);

  const fallbackTab: SettingsTabId = allowedTabIds[0] || 'STORE';
  const [defaultTab, setDefaultTab] = useState<SettingsTabId>(fallbackTab);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get('tab')?.toUpperCase() as SettingsTabId | undefined;
    if (params.has('tab')) {
      params.delete('tab');
      const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : '');
      window.history.replaceState(null, '', newUrl);
    }

    if (requestedTab && allowedTabIds.includes(requestedTab)) {
      localStorage.setItem('ecp_settings_tab', requestedTab);
      setDefaultTab(requestedTab);
      setIsMounted(true);
      return;
    }

    const savedTab = localStorage.getItem('ecp_settings_tab') as SettingsTabId | null;
    if (savedTab && allowedTabIds.includes(savedTab)) {
      setDefaultTab(savedTab);
    } else {
      setDefaultTab(fallbackTab);
    }
    setIsMounted(true);
  }, [allowedTabIds, fallbackTab]);

  const handleTabChange = (tabId: string) => {
    localStorage.setItem('ecp_settings_tab', tabId);
  };

  return {
    isMounted,
    defaultTab,
    allowedTabIds,
    handleTabChange,
  };
};
