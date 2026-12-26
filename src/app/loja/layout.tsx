import React from 'react';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

export default async function LojaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await assertModuleActiveServer('store');
  return <>{children}</>;
}
