'use client';

import React from 'react';
import { useResolvedSettings } from '@/shared/ui/providers/SettingsProvider';
import { TERMS_OF_USE_DOCUMENT } from '../../constants/legal.constants';
import { LegalDocumentView } from '../components/LegalDocumentView';

export const TermsOfUseFeature: React.FC = () => {
  const settings = useResolvedSettings();
  const primaryEmail = settings?.contactEmails?.[0]?.email || null;

  return <LegalDocumentView document={TERMS_OF_USE_DOCUMENT} contactEmail={primaryEmail} />;
};
