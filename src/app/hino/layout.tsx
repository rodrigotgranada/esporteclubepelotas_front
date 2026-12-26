import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function HinoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('anthem');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="anthem" moduleName="Hino Oficial">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
