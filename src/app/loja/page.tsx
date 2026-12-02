import { notFound, redirect } from 'next/navigation';
import { assertModuleActiveServer } from '@/shared/utils/module-guard.server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7998';

export const dynamic = 'force-dynamic';

export default async function LojaPage() {
  await assertModuleActiveServer('store');

  let redirectTarget: string | null = null;

  try {
    const res = await fetch(`${API_URL}/settings`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(2000),
    });

    if (res.ok) {
      const settings = (await res.json()) as {
        storeIsOnlineActive?: boolean;
        storeExternalUrl?: string | null;
      };
      const rawUrl = (settings?.storeExternalUrl || '').trim();
      if (settings?.storeIsOnlineActive && /^https?:\/\/.+/i.test(rawUrl)) {
        redirectTarget = rawUrl;
      }
    }
  } catch {
    redirectTarget = null;
  }

  if (redirectTarget) {
    redirect(redirectTarget);
  }

  notFound();
}
