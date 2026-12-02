const LEGACY_MANAGEMENT_ROLES = new Set(['ADMIN', 'OWNER', 'EDITOR']);

export interface JwtAccessPayload {
  exp?: number;
  status?: string;
  canAccessAdmin?: boolean;
  role?: { name?: string } | string | null;
  roles?: Array<{ name?: string } | string>;
}

function decodeBase64Url(base64Url: string): string {
  const normalized = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(padded, 'base64').toString('utf8');
  }

  const binary = atob(padded);
  if (typeof TextDecoder !== 'undefined') {
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  return binary;
}

export function parseJwtPayload(token?: string | null): JwtAccessPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const json = decodeBase64Url(parts[1]);
    return JSON.parse(json) as JwtAccessPayload;
  } catch {
    return null;
  }
}

export function hasManagementAccessFromToken(
  token?: string | null,
  nowMs: number = Date.now(),
): boolean {
  const payload = parseJwtPayload(token);
  if (!payload) return false;

  if (typeof payload.exp === 'number' && payload.exp * 1000 <= nowMs) {
    return false;
  }

  if (payload.status === 'PENDING') {
    return false;
  }

  if (typeof payload.canAccessAdmin === 'boolean') {
    return payload.canAccessAdmin;
  }

  const candidateRoles: string[] = [];
  if (Array.isArray(payload.roles)) {
    for (const r of payload.roles) {
      const name = typeof r === 'string' ? r : r?.name;
      if (name) candidateRoles.push(name.trim().toUpperCase());
    }
  }
  const singleRole = typeof payload.role === 'string' ? payload.role : payload.role?.name;
  if (singleRole) {
    candidateRoles.push(singleRole.trim().toUpperCase());
  }

  return candidateRoles.some((r) => LEGACY_MANAGEMENT_ROLES.has(r));
}
