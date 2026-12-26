'use client';

import React from 'react';
import { LayoutContainer, Text, Title, Tabs, TabItem } from '@/shared/ui/components';
import { SETTINGS_TEXTS } from '../../../constants/settings.constants';
import { useSettingsFeature, SettingsTabId } from '../../../hooks/settings/useSettingsFeature';
import { ThemesSettingsTab } from '../../components/settings/themes/ThemesSettingsTab';
import { GeneralSettingsTab } from '../../components/settings/general/GeneralSettingsTab';
import { SocialSettingsTab } from '../../components/settings/social/SocialSettingsTab';
import { ContactsSettingsTab } from '../../components/settings/contacts/ContactsSettingsTab';
import { StoreSettingsTab } from '../../components/settings/store/StoreSettingsTab';
import { EmailSettingsTab } from '../../components/settings/email/EmailSettingsTab';
import { EmailTemplatesTab } from '../../components/settings/email/EmailTemplatesTab';
import { BackupSettingsTab } from '../../components/settings/backup/BackupSettingsTab';

export const SettingsFeature = () => {
  const { isMounted, defaultTab, allowedTabIds, handleTabChange } = useSettingsFeature();

  const allTabs: Array<TabItem & { id: SettingsTabId }> = [
    {
      id: 'LOGO',
      label: SETTINGS_TEXTS.TAB_LOGO,
      content: (
        <LayoutContainer>
          <GeneralSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'THEME',
      label: SETTINGS_TEXTS.TAB_THEME,
      content: (
        <LayoutContainer>
          <ThemesSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'SOCIAL',
      label: SETTINGS_TEXTS.TAB_SOCIAL,
      content: (
        <LayoutContainer>
          <SocialSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'CONTACTS',
      label: SETTINGS_TEXTS.TAB_CONTACTS,
      content: (
        <LayoutContainer>
          <ContactsSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'STORE',
      label: SETTINGS_TEXTS.TAB_STORE,
      content: (
        <LayoutContainer>
          <StoreSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'EMAIL',
      label: SETTINGS_TEXTS.TAB_EMAIL,
      content: (
        <LayoutContainer>
          <EmailSettingsTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'EMAIL_TEMPLATES',
      label: SETTINGS_TEXTS.TAB_EMAIL_TEMPLATES,
      content: (
        <LayoutContainer>
          <EmailTemplatesTab />
        </LayoutContainer>
      ),
    },
    {
      id: 'BACKUP',
      label: SETTINGS_TEXTS.TAB_BACKUP,
      content: (
        <LayoutContainer>
          <BackupSettingsTab />
        </LayoutContainer>
      ),
    },
  ];

  const tabs = allTabs.filter((tab) => allowedTabIds.includes(tab.id));

  if (!isMounted) return null;

  return (
    <LayoutContainer className="max-w-6xl mx-auto">
      <LayoutContainer className="mb-8">
        <Title level="h1" className="text-3xl font-bold text-text-primary mb-2">
          {SETTINGS_TEXTS.TITLE}
        </Title>
        <Text className="text-text-secondary">{SETTINGS_TEXTS.SUBTITLE}</Text>
      </LayoutContainer>

      <Tabs tabs={tabs} defaultTab={defaultTab} onChange={handleTabChange} />
    </LayoutContainer>
  );
};
