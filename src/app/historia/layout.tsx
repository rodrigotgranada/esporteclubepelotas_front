import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function HistoriaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('history');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="history" moduleName="História & Linha do Tempo">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
