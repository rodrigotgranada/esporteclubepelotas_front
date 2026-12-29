import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { resolveModuleSlugForPath } from '@/shared/constants/module-routes.constants';
import { hasManagementAccessFromToken } from '@/shared/utils/proxy-auth';
import { getServerApiUrl } from '@/shared/utils/server-api-url';

interface ProxySettingsSnapshot {
  storeIsOnlineActive?: boolean;
  storeExternalUrl?: string | null;
  publicAuthEnabled?: boolean;
  comingSoonEnabled?: boolean;
}

function fetchTagOptions(tag: string): RequestInit {
  const hasOnDemandRevalidate = Boolean(process.env.REVALIDATE_SECRET);
  return {
    ...(hasOnDemandRevalidate
      ? { next: { revalidate: 30, tags: [tag] } }
      : { cache: 'no-store' }),
    signal: AbortSignal.timeout(1500),
  };
}

async function fetchProxySettings(): Promise<ProxySettingsSnapshot | null> {
  try {
    const res = await fetch(`${getServerApiUrl()}/settings`, fetchTagOptions('settings'));
    if (!res.ok) return null;
    return (await res.json()) as ProxySettingsSnapshot;
  } catch {
    return null;
  }
}

async function isPublicRouteModuleActive(pathname: string): Promise<boolean> {
  const matchedSlug = resolveModuleSlugForPath(pathname);
  if (!matchedSlug) return true;

  const requiredSlugs =
    matchedSlug === 'football' && pathname.startsWith('/elenco/')
      ? ['football', 'female', 'youth']
      : [matchedSlug];

  try {
    const res = await fetch(`${getServerApiUrl()}/system-modules`, fetchTagOptions('system-modules'));
    if (!res.ok) return true;

    const modules = (await res.json()) as Array<{ slug?: string; isActive?: boolean; active?: boolean }>;
    if (!Array.isArray(modules) || modules.length === 0) return true;

    return requiredSlugs.some((targetSlug) => {
      const mod = modules.find((m) => (m.slug || '').trim().toLowerCase() === targetSlug);
      if (!mod) return true;
      const active = mod.isActive ?? mod.active;
      return active !== undefined ? Boolean(active) : true;
    });
  } catch {
    return true;
  }
}

async function resolveStoreRedirectUrl(): Promise<{ enabled: boolean; url: string | null }> {
  try {
    const apiUrl = getServerApiUrl();
    const [modulesRes, settings] = await Promise.all([
      fetch(`${apiUrl}/system-modules`, fetchTagOptions('system-modules')),
      fetchProxySettings(),
    ]);

    if (modulesRes.ok) {
      const modules = (await modulesRes.json()) as Array<{ slug?: string; isActive?: boolean; active?: boolean }>;
      const storeMod = Array.isArray(modules)
        ? modules.find((m) => (m.slug || '').trim().toLowerCase() === 'store')
        : null;
      if (storeMod && (storeMod.isActive ?? storeMod.active) === false) {
        return { enabled: false, url: null };
      }
    }

    if (!settings) {
      return { enabled: false, url: null };
    }
    const rawUrl = (settings.storeExternalUrl || '').trim();
    const isValidHttp = /^https?:\/\/.+/i.test(rawUrl);
    if (!settings.storeIsOnlineActive || !isValidHttp) {
      return { enabled: false, url: null };
    }
    return { enabled: true, url: rawUrl };
  } catch {
    return { enabled: false, url: null };
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/gestao')) {
    const accessToken = request.cookies.get('ecp_access_token')?.value;

    if (!hasManagementAccessFromToken(accessToken)) {
      request.nextUrl.pathname = '/404';
      return NextResponse.rewrite(request.nextUrl);
    }
    return NextResponse.next();
  }

  if (pathname === '/adm/login' || pathname.startsWith('/adm/login/')) {
    return NextResponse.next();
  }

  const settings = await fetchProxySettings();
  if (settings?.comingSoonEnabled) {
    if (pathname === '/') {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/', request.url), 307);
  }

  if (
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/register' ||
    pathname.startsWith('/register/') ||
    pathname === '/profile' ||
    pathname.startsWith('/profile/')
  ) {
    if (settings?.publicAuthEnabled === false) {
      request.nextUrl.pathname = '/404';
      return NextResponse.rewrite(request.nextUrl);
    }
  } else if (pathname === '/loja' || pathname.startsWith('/loja/')) {
    const storeState = await resolveStoreRedirectUrl();
    if (storeState.enabled && storeState.url) {
      return NextResponse.redirect(storeState.url, 307);
    }
    request.nextUrl.pathname = '/404';
    return NextResponse.rewrite(request.nextUrl);
  } else {
    const active = await isPublicRouteModuleActive(pathname);
    if (!active) {
      request.nextUrl.pathname = '/404';
      return NextResponse.rewrite(request.nextUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|robots.txt|sitemap.xml|icons/|images/|sw.js|workbox-).*)',
  ],
};
