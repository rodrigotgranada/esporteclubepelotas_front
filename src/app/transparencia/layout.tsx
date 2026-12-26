import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function TransparenciaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('transparency');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="transparency" moduleName="Transparência & Governança">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
