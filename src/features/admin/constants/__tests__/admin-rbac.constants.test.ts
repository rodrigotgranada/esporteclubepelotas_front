import {
  canAccessAdminRoute,
  hasAdminPanelAccess,
  hasModulePermissionForUser,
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

  it('allows custom role with store.update permission to access /gestao/settings store tab only', () => {
    const storeManager = {
      role: 'USER',
      roles: ['USER'],
      canAccessAdmin: true,
      permissions: ['store.update'],
    };

    expect(canAccessAdminRoute(storeManager, '/gestao/settings')).toBe(true);
    expect(hasModulePermissionForUser(storeManager, 'store')).toBe(true);
    expect(hasModulePermissionForUser(storeManager, 'settings')).toBe(false);
  });

  it('grants full access to OWNER and ADMIN across all management routes', () => {
    const owner = {
      role: 'OWNER',
      roles: ['OWNER'],
      canAccessAdmin: true,
      permissions: ['*'],
    };

    expect(canAccessAdminRoute(owner, '/gestao/modules')).toBe(true);
    expect(canAccessAdminRoute(owner, '/gestao/roles')).toBe(true);
    expect(canAccessAdminRoute(owner, '/gestao/settings')).toBe(true);
  });
});
