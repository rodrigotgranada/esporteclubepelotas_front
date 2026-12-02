'use client';

import React, { useEffect } from 'react';
import { notFound } from 'next/navigation';
import { LayoutContainer, Spinner } from '../atoms';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { MODULE_GUARD_TEXTS } from './ModuleGuard.constants';

export interface ModuleGuardProps {
  moduleSlug: string | string[];
  moduleName?: string;
  children: React.ReactNode;
}

export const ModuleGuard: React.FC<ModuleGuardProps> = ({
  moduleSlug,
  children,
}) => {
  const { isLoaded, isModuleActive, fetchModules } = useSystemModulesStore();

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  if (!isLoaded) {
    return (
      <LayoutContainer className="min-h-[60vh] flex items-center justify-center py-20">
        <Spinner size={32} text={MODULE_GUARD_TEXTS.LOADING} />
      </LayoutContainer>
    );
  }

  const isActive = isModuleActive(moduleSlug);

  if (!isActive) {
    notFound();
  }

  return <>{children}</>;
};
