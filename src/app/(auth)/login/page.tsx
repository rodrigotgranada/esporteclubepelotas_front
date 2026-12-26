import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { LoginFeature } from '@/features/auth/ui';
import { fetchPublicServerJson } from '@/shared/utils/seo-fetch';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const settings = await fetchPublicServerJson<{ publicAuthEnabled?: boolean }>('/settings', 30, 2000);
  if (settings?.publicAuthEnabled === false) {
    notFound();
  }

  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <LoginFeature mode="public" />
    </Suspense>
  );
}
