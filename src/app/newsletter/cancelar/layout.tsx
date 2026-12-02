import React from 'react';
import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { ModuleGuard } from '@/shared/ui/components';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function NewsletterCancelarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('newsletter');
  return (
    <PublicLayout>
      <ModuleGuard moduleSlug="newsletter" moduleName="Newsletter Oficial">
        {children}
      </ModuleGuard>
    </PublicLayout>
  );
}
