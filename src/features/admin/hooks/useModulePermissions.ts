'use client';

import { useMemo } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import {
  getModuleCapabilities,
  type ModuleCapabilities,
} from '../constants/admin-rbac.constants';

/**
 * Hook declarativo para consultar em qualquer tela do Painel de Gestão
 * quais ações (read, create, update, delete, write) o usuário possui no módulo.
 */
export const useModulePermissions = (moduleSlug: string): ModuleCapabilities => {
  const user = useAuthStore((state) => state.user);

  return useMemo(() => getModuleCapabilities(user, moduleSlug), [user, moduleSlug]);
};
