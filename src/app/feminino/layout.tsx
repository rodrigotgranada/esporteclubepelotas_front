import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function FemininoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('female');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="female" moduleName="Futebol Feminino">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
