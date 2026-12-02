import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function SimbolosLayout({ children }: { children: React.ReactNode }) {
  await assertModuleActiveServer('symbols');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="symbols" moduleName="Símbolos & Mascote">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
