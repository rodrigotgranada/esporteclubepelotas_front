import { create } from 'zustand';
import { api } from '@/services/api';
import { logNonNetworkWarning } from '@/shared/utils';

export interface SystemModuleData {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

interface SystemModulesState {
  modules: SystemModuleData[];
  isLoading: boolean;
  isLoaded: boolean;
  hasError: boolean;
  fetchModules: (force?: boolean) => Promise<void>;
  isModuleActive: (slugOrSlugs: string | string[]) => boolean;
}

export const useSystemModulesStore = create<SystemModulesState>((set, get) => ({
  modules: [],
  isLoading: false,
  isLoaded: false,
  hasError: false,
  fetchModules: async (force?: boolean) => {
    if ((get().isLoaded && !force) || get().isLoading) return;

    set({ isLoading: true });
    try {
      const response = await api.get('/system-modules');
      const list = Array.isArray(response.data) ? response.data : [];
      set({ modules: list, isLoaded: true, hasError: false });
    } catch (error) {
      logNonNetworkWarning('Failed to fetch system modules:', error);
      set({ isLoaded: true, hasError: true });
    } finally {
      set({ isLoading: false });
    }
  },
  isModuleActive: (slugOrSlugs: string | string[]) => {
    const { modules, isLoaded, hasError } = get();
    if (!isLoaded || hasError || modules.length === 0) return true;

    const slugs = Array.isArray(slugOrSlugs) ? slugOrSlugs : [slugOrSlugs];
    return slugs.some((rawSlug) => {
      const target = rawSlug.trim().toLowerCase();
      const mod = modules.find((m) => (m.slug || '').trim().toLowerCase() === target);
      if (!mod) return true;
      const active = mod.isActive ?? (mod as { active?: boolean }).active;
      return active !== undefined ? Boolean(active) : true;
    });
  },
}));
