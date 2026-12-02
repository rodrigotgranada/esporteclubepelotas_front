import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function SocioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('membership');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="membership" moduleName="Quadro Social (Sócios)">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
