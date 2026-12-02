import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function EstadioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('stadium');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="stadium" moduleName="Estádio Boca do Lobo">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
