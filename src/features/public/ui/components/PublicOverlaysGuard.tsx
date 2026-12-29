'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useResolvedSettings } from '@/shared/ui/providers/SettingsProvider';
import { isComingSoonActive } from '@/shared/utils';

export const PublicOverlaysGuard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const settings = useResolvedSettings();
  const pathname = usePathname();

  const isAdminRoute =
    pathname?.startsWith('/gestao') || pathname?.startsWith('/adm/login');

  if (!isAdminRoute && isComingSoonActive(settings)) {
    return null;
  }

  return <>{children}</>;
};
