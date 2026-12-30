import type { Metadata } from 'next';
import { PrivacyPolicyFeature } from '@/features/legal/ui/pages/PrivacyPolicyFeature';
import { PRIVACY_POLICY_DOCUMENT } from '@/features/legal/constants/legal.constants';

export const metadata: Metadata = {
  title: `${PRIVACY_POLICY_DOCUMENT.title} | Esporte Clube Pelotas`,
  description: PRIVACY_POLICY_DOCUMENT.subtitle,
  alternates: {
    canonical: '/politica-de-privacidade',
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyFeature />;
}
