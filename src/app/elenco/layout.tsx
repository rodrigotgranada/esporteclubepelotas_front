import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function ElencoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer(['football', 'female', 'youth']);
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug={['football', 'female', 'youth']} moduleName="Elencos">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
