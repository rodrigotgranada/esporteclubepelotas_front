import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function NoticiasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('news');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="news" moduleName="Notícias & Cobertura">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
