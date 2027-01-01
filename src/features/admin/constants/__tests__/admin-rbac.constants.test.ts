import {
  canAccessAdminRoute,
  canWriteModuleForUser,
  getModuleCapabilities,
  hasAdminPanelAccess,
  hasModuleActionForUser,
  hasModulePermissionForUser,
  isOwnerUser,
} from '../admin-rbac.constants';

describe('admin-rbac.constants', () => {
  it('allows multi-role USER + HISTORY to access /gestao/timeline and blocks /gestao/users', () => {
    const user = {
      role: 'USER',
      roles: [
        { name: 'USER', canAccessAdmin: false, permissions: [] },
        { name: 'HISTORY', canAccessAdmin: true, permissions: ['history.read', 'history.update'] },
      ],
      canAccessAdmin: true,
    };

    expect(hasAdminPanelAccess(user)).toBe(true);
    expect(canAccessAdminRoute(user, '/gestao')).toBe(true);
    expect(canAccessAdminRoute(user, '/gestao/timeline')).toBe(true);
    expect(canAccessAdminRoute(user, '/gestao/users')).toBe(false);
    expect(canAccessAdminRoute(user, '/gestao/settings')).toBe(false);
  });

  it('distinguishes read-only from write capabilities for permission groups', () => {
    const reader = {
      role: 'USER',
      roles: [{ name: 'USER', canAccessAdmin: false, permissions: [] }],
      permissionGroups: [
        {
          name: 'AUDIT_READER',
          canAccessAdmin: true,
          permissions: ['news.read', 'audit.read'],
        },
      ],
      canAccessAdmin: true,
    };

    expect(isOwnerUser(reader)).toBe(false);
    expect(canAccessAdminRoute(reader, '/gestao/news')).toBe(true);
    expect(canAccessAdminRoute(reader, '/gestao/audit')).toBe(true);
    expect(hasModuleActionForUser(reader, 'news', 'read')).toBe(true);
    expect(hasModuleActionForUser(reader, 'news', 'create')).toBe(false);
    expect(canWriteModuleForUser(reader, 'news')).toBe(false);
    expect(getModuleCapabilities(reader, 'news')).toEqual({
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,
      canWrite: false,
    });
  });

  it('allows custom role with store.update permission to access /gestao/settings store tab only', () => {
    const storeManager = {
      role: 'USER',
      roles: ['USER'],
      canAccessAdmin: true,
      permissions: ['store.update'],
    };

    expect(canAccessAdminRoute(storeManager, '/gestao/settings')).toBe(true);
    expect(hasModulePermissionForUser(storeManager, 'store')).toBe(true);
    expect(canWriteModuleForUser(storeManager, 'store')).toBe(true);
    expect(hasModulePermissionForUser(storeManager, 'settings')).toBe(false);
  });

  it('grants full access to OWNER and ADMIN across all management routes', () => {
    const owner = {
      role: 'OWNER',
      roles: ['OWNER'],
      canAccessAdmin: true,
      permissions: ['*'],
    };

    expect(isOwnerUser(owner)).toBe(true);
    expect(canAccessAdminRoute(owner, '/gestao/modules')).toBe(true);
    expect(canAccessAdminRoute(owner, '/gestao/roles')).toBe(true);
    expect(canAccessAdminRoute(owner, '/gestao/settings')).toBe(true);
    expect(canWriteModuleForUser(owner, 'news')).toBe(true);
  });
});
