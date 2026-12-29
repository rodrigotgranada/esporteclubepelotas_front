export interface ComingSoonSettingsLike {
  comingSoonEnabled?: boolean | null;
  comingSoonImageUrl?: string | null;
}

export function isComingSoonActive(settings?: ComingSoonSettingsLike | null): boolean {
  return Boolean(settings?.comingSoonEnabled);
}

export function isRouteAllowedInComingSoon(pathname?: string | null): boolean {
  const cleanPath = (pathname || '/').trim();
  if (cleanPath === '/') return true;
  if (cleanPath === '/gestao' || cleanPath.startsWith('/gestao/')) return true;
  if (cleanPath === '/adm/login' || cleanPath.startsWith('/adm/login/')) return true;
  if (cleanPath.startsWith('/api/')) return true;
  return false;
}
