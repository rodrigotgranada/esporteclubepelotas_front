import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function UniformesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('kits');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="kits" moduleName="Mantos & Uniformes">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
