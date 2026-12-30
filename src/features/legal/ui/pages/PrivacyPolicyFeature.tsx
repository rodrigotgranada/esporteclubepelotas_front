'use client';

import React from 'react';
import { useResolvedSettings } from '@/shared/ui/providers/SettingsProvider';
import { PRIVACY_POLICY_DOCUMENT } from '../../constants/legal.constants';
import { LegalDocumentView } from '../components/LegalDocumentView';

export const PrivacyPolicyFeature: React.FC = () => {
  const settings = useResolvedSettings();
  const primaryEmail = settings?.contactEmails?.[0]?.email || null;

  return <LegalDocumentView document={PRIVACY_POLICY_DOCUMENT} contactEmail={primaryEmail} />;
};
