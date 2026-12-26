import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function IdolosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('idols');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="idols" moduleName="Ídolos & Memorial">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
