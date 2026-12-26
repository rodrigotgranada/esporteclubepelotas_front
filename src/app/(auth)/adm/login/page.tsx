import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginFeature } from '@/features/auth/ui';

export const metadata: Metadata = {
  title: 'Acesso Administrativo | Esporte Clube Pelotas',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <LoginFeature mode="admin" />
    </Suspense>
  );
}
