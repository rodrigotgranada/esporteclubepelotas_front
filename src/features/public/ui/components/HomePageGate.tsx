'use client';

import React from 'react';
import { useResolvedSettings } from '@/shared/ui/providers/SettingsProvider';
import { isComingSoonActive } from '@/shared/utils';
import { PublicLayout } from '../layouts/PublicLayout';
import { HomeFeature } from '../pages/HomeFeature';
import { ComingSoonScreen } from './ComingSoonScreen';

export const HomePageGate: React.FC = () => {
  const settings = useResolvedSettings();

  if (isComingSoonActive(settings)) {
    return (
      <ComingSoonScreen
        imageUrl={settings?.comingSoonImageUrl}
        clubName={settings?.clubName}
      />
    );
  }

  return (
    <PublicLayout>
      <HomeFeature />
    </PublicLayout>
  );
};
