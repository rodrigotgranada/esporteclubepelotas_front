import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getServerApiUrl } from './server-api-url';

interface ServerSystemModule {
  slug?: string;
  isActive?: boolean;
  active?: boolean;
}

export const fetchModuleStatusMapServer = cache(
  async (): Promise<Map<string, boolean> | null> => {
    try {
      const apiUrl = getServerApiUrl();
      const hasOnDemandRevalidate = Boolean(process.env.REVALIDATE_SECRET);
      const res = await fetch(`${apiUrl}/system-modules`, {
        ...(hasOnDemandRevalidate
          ? { next: { revalidate: 30, tags: ['system-modules'] } }
          : { cache: 'no-store' }),
        signal: AbortSignal.timeout(2000),
      });
      if (!res.ok) return null;

      const modules = (await res.json()) as ServerSystemModule[];
      if (!Array.isArray(modules) || modules.length === 0) {
        return null;
      }

      const map = new Map<string, boolean>();
      for (const mod of modules) {
        const slug = (mod.slug || '').trim().toLowerCase();
        if (!slug) continue;
        const isActive = mod.isActive ?? mod.active;
        map.set(slug, isActive !== undefined ? Boolean(isActive) : true);
      }
      return map;
    } catch {
      return null;
    }
  },
);

export async function assertModuleActiveServer(slugOrSlugs: string | string[]): Promise<void> {
  const map = await fetchModuleStatusMapServer();
  if (!map) return;

  const targets = Array.isArray(slugOrSlugs) ? slugOrSlugs : [slugOrSlugs];
  const anyActive = targets.some((rawSlug) => {
    const slug = rawSlug.trim().toLowerCase();
    return map.get(slug) !== false;
  });

  if (!anyActive) {
    notFound();
  }
}
