import type { Metadata } from 'next';
import { TermsOfUseFeature } from '@/features/legal/ui/pages/TermsOfUseFeature';
import { TERMS_OF_USE_DOCUMENT } from '@/features/legal/constants/legal.constants';

export const metadata: Metadata = {
  title: `${TERMS_OF_USE_DOCUMENT.title} | Esporte Clube Pelotas`,
  description: TERMS_OF_USE_DOCUMENT.subtitle,
  alternates: {
    canonical: '/termos-de-uso',
  },
};

export default function TermsOfUsePage() {
  return <TermsOfUseFeature />;
}
