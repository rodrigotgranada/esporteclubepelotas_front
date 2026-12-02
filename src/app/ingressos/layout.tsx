import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function IngressosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('tickets');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="tickets" moduleName="Ingressos & Bilheteria">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
