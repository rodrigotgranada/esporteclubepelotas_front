export const ADMIN_LOGIN_PATH = '/adm/login';
export const PUBLIC_LOGIN_PATH = '/login';

export function isPublicAuthActive(
  settings?: { publicAuthEnabled?: boolean | null } | null,
): boolean {
  return settings?.publicAuthEnabled !== false;
}

export function resolveLoginPath(options?: {
  publicAuthEnabled?: boolean | null;
  pathname?: string | null;
}): string {
  if (options?.publicAuthEnabled === false || options?.pathname?.startsWith('/gestao')) {
    return ADMIN_LOGIN_PATH;
  }
  return PUBLIC_LOGIN_PATH;
}
