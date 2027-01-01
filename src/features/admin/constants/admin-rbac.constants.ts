export interface RbacRoleLike {
  _id?: string;
  id?: string;
  name?: string;
  label?: string;
  canAccessAdmin?: boolean;
  permissions?: string[];
}

export interface RbacUserLike {
  role?: RbacRoleLike | string | null;
  roles?: (RbacRoleLike | string)[];
  permissionGroups?: RbacRoleLike[];
  permissions?: string[];
  canAccessAdmin?: boolean;
}

export interface AdminRouteGuardRule {
  prefix: string;
  allowedRoles?: string[];
  moduleSlugs?: string[];
  extraAuthorities?: string[];
}

export const ADMIN_ROUTE_GUARDS: AdminRouteGuardRule[] = [
  { prefix: '/gestao/news', moduleSlugs: ['news'], allowedRoles: ['NEWS'] },
  { prefix: '/gestao/jogos', moduleSlugs: ['matches'], allowedRoles: ['MATCHES'] },
  { prefix: '/gestao/clubes', moduleSlugs: ['clubs', 'matches'], allowedRoles: ['CLUBS', 'MATCHES'] },
  { prefix: '/gestao/football', moduleSlugs: ['football'], allowedRoles: ['FOOTBALL'] },
  { prefix: '/gestao/base', moduleSlugs: ['youth', 'football'], allowedRoles: ['YOUTH', 'FOOTBALL'] },
  { prefix: '/gestao/feminino', moduleSlugs: ['female', 'football'], allowedRoles: ['FEMALE', 'FOOTBALL'] },
  { prefix: '/gestao/idols', moduleSlugs: ['idols'], allowedRoles: ['IDOLS'] },
  {
    prefix: '/gestao/timeline',
    moduleSlugs: ['history'],
    allowedRoles: ['HISTORY'],
    extraAuthorities: ['timeline.manage'],
  },
  { prefix: '/gestao/hino', moduleSlugs: ['anthem'], allowedRoles: ['ANTHEM'] },
  { prefix: '/gestao/simbolos', moduleSlugs: ['symbols'], allowedRoles: ['SYMBOLS'] },
  { prefix: '/gestao/uniformes', moduleSlugs: ['kits'], allowedRoles: ['KITS'] },
  { prefix: '/gestao/stadium', moduleSlugs: ['stadium'], allowedRoles: ['STADIUM'] },
  { prefix: '/gestao/sponsors', moduleSlugs: ['sponsors'], allowedRoles: ['SPONSORS'] },
  { prefix: '/gestao/membership', moduleSlugs: ['membership'], allowedRoles: ['MEMBERSHIP'] },
  { prefix: '/gestao/transparencia', moduleSlugs: ['transparency'], allowedRoles: ['TRANSPARENCY'] },
  { prefix: '/gestao/enquetes', moduleSlugs: ['polls'], allowedRoles: ['POLLS'] },
  { prefix: '/gestao/newsletter', moduleSlugs: ['newsletter'], allowedRoles: ['NEWSLETTER'] },
  { prefix: '/gestao/promocoes', moduleSlugs: ['promotions'], allowedRoles: ['PROMOTIONS'] },
  { prefix: '/gestao/redes-sociais/configuracoes', allowedRoles: ['OWNER'] },
  { prefix: '/gestao/redes-sociais', moduleSlugs: ['social_media'], allowedRoles: ['SOCIAL_MEDIA'] },
  { prefix: '/gestao/users', moduleSlugs: ['users'], allowedRoles: ['OWNER', 'ADMIN'] },
  { prefix: '/gestao/modules', allowedRoles: ['OWNER', 'ADMIN'] },
  { prefix: '/gestao/roles', allowedRoles: ['OWNER', 'ADMIN'] },
  { prefix: '/gestao/audit', moduleSlugs: ['audit'], allowedRoles: ['OWNER', 'ADMIN'] },
  { prefix: '/gestao/settings', moduleSlugs: ['settings', 'store'], allowedRoles: ['OWNER', 'ADMIN'] },
];

const DEFAULT_ADMIN_ROLES = new Set(['OWNER', 'ADMIN', 'EDITOR', 'HISTORY']);

export function getUserRoleObjects(user?: RbacUserLike | null): RbacRoleLike[] {
  if (!user) return [];
  const map = new Map<string, RbacRoleLike>();

  const pushRole = (r: RbacRoleLike | string | null | undefined) => {
    if (!r) return;
    if (typeof r === 'string') {
      const upper = r.trim().toUpperCase();
      if (upper && !map.has(upper)) {
        map.set(upper, { id: r, name: upper });
      }
      return;
    }
    const upper = (r.name || '').trim().toUpperCase();
    const key = upper || r.id || r._id || '';
    if (key && !map.has(key)) {
      map.set(key, { ...r, name: upper || r.name });
    }
  };

  if (Array.isArray(user.roles)) {
    user.roles.forEach(pushRole);
  }
  if (user.role) {
    pushRole(user.role);
  }

  return Array.from(map.values());
}

export function getUserRoleNames(user?: RbacUserLike | null): string[] {
  return getUserRoleObjects(user)
    .map((r) => (r.name || '').trim().toUpperCase())
    .filter(Boolean);
}

export function getUserPermissions(user?: RbacUserLike | null): string[] {
  if (!user) return [];
  const perms = new Set<string>();
  if (Array.isArray(user.permissions)) {
    user.permissions.forEach((p) => {
      if (p && p.trim()) perms.add(p.trim());
    });
  }
  for (const roleObj of getUserRoleObjects(user)) {
    if (Array.isArray(roleObj.permissions)) {
      roleObj.permissions.forEach((p) => {
        if (p && p.trim()) perms.add(p.trim());
      });
    }
  }
  if (Array.isArray(user.permissionGroups)) {
    for (const groupObj of user.permissionGroups) {
      if (groupObj && Array.isArray(groupObj.permissions)) {
        groupObj.permissions.forEach((p) => {
          if (p && p.trim()) perms.add(p.trim());
        });
      }
    }
  }
  return Array.from(perms);
}

export function hasAdminPanelAccess(user?: RbacUserLike | null): boolean {
  if (!user) return false;
  if (user.canAccessAdmin === true) return true;

  const roleObjs = getUserRoleObjects(user);
  if (roleObjs.some((r) => r.canAccessAdmin === true)) {
    return true;
  }

  if (Array.isArray(user.permissionGroups) && user.permissionGroups.some((g) => g?.canAccessAdmin === true)) {
    return true;
  }

  return roleObjs.some((r) => DEFAULT_ADMIN_ROLES.has((r.name || '').toUpperCase()));
}

export function canAccessAdminRoute(user: RbacUserLike | null | undefined, pathname: string): boolean {
  if (!hasAdminPanelAccess(user)) {
    return false;
  }

  const normalizedPath = pathname === '/gestao/' ? '/gestao' : pathname;
  if (normalizedPath === '/gestao') {
    return true;
  }

  const roleNames = new Set(getUserRoleNames(user));
  if (roleNames.has('OWNER') || roleNames.has('ADMIN')) {
    return true;
  }

  const matchedRule = ADMIN_ROUTE_GUARDS.find(
    (rule) => normalizedPath === rule.prefix || normalizedPath.startsWith(`${rule.prefix}/`),
  );

  if (!matchedRule) {
    return false;
  }

  if (matchedRule.allowedRoles?.some((r) => roleNames.has(r.toUpperCase()))) {
    return true;
  }

  const permissions = new Set(getUserPermissions(user));
  if (permissions.has('*')) {
    return true;
  }

  if (matchedRule.extraAuthorities?.some((auth) => permissions.has(auth))) {
    return true;
  }

  if (matchedRule.moduleSlugs) {
    for (const slug of matchedRule.moduleSlugs) {
      const s = slug.toLowerCase();
      if (
        permissions.has(`${s}.manage`) ||
        permissions.has(`${s}.create`) ||
        permissions.has(`${s}.update`) ||
        permissions.has(`${s}.delete`) ||
        permissions.has(`${s}.read`) ||
        permissions.has(`${s}.view`)
      ) {
        return true;
      }
    }
  }

  return false;
}

export type ModuleAction = 'read' | 'create' | 'update' | 'delete';

export interface ModuleCapabilities {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canWrite: boolean;
}

export function isOwnerUser(user?: RbacUserLike | null): boolean {
  if (!user) return false;
  return getUserRoleNames(user).includes('OWNER');
}

export function hasModuleActionForUser(
  user: RbacUserLike | null | undefined,
  moduleSlug: string,
  action: ModuleAction,
): boolean {
  if (!user) return false;
  const roleNames = new Set(getUserRoleNames(user));
  if (roleNames.has('OWNER') || roleNames.has('ADMIN')) return true;

  const permissions = new Set(getUserPermissions(user));
  if (permissions.has('*')) return true;

  const s = moduleSlug.trim().toLowerCase();
  if (permissions.has(`${s}.manage`)) return true;

  if (action === 'read') {
    return (
      permissions.has(`${s}.read`) ||
      permissions.has(`${s}.view`) ||
      permissions.has(`${s}.create`) ||
      permissions.has(`${s}.update`) ||
      permissions.has(`${s}.delete`)
    );
  }

  return permissions.has(`${s}.${action}`);
}

export function canWriteModuleForUser(
  user: RbacUserLike | null | undefined,
  moduleSlug: string,
): boolean {
  return (
    hasModuleActionForUser(user, moduleSlug, 'create') ||
    hasModuleActionForUser(user, moduleSlug, 'update') ||
    hasModuleActionForUser(user, moduleSlug, 'delete')
  );
}

export function getModuleCapabilities(
  user: RbacUserLike | null | undefined,
  moduleSlug: string,
): ModuleCapabilities {
  const canCreate = hasModuleActionForUser(user, moduleSlug, 'create');
  const canUpdate = hasModuleActionForUser(user, moduleSlug, 'update');
  const canDelete = hasModuleActionForUser(user, moduleSlug, 'delete');
  const canRead = hasModuleActionForUser(user, moduleSlug, 'read');
  return {
    canRead,
    canCreate,
    canUpdate,
    canDelete,
    canWrite: canCreate || canUpdate || canDelete,
  };
}

export function hasModulePermissionForUser(
  user: RbacUserLike | null | undefined,
  moduleSlug: string,
): boolean {
  return hasModuleActionForUser(user, moduleSlug, 'read');
}
