import {
  ADMIN_LOGIN_PATH,
  PUBLIC_LOGIN_PATH,
  isPublicAuthActive,
  resolveLoginPath,
} from './auth-routes';

describe('auth-routes', () => {
  it('considers public auth active by default unless explicitly false', () => {
    expect(isPublicAuthActive(null)).toBe(true);
    expect(isPublicAuthActive({})).toBe(true);
    expect(isPublicAuthActive({ publicAuthEnabled: true })).toBe(true);
    expect(isPublicAuthActive({ publicAuthEnabled: false })).toBe(false);
  });

  it('resolves login path to /adm/login when public auth is disabled or inside /gestao', () => {
    expect(resolveLoginPath({ publicAuthEnabled: true, pathname: '/' })).toBe(PUBLIC_LOGIN_PATH);
    expect(resolveLoginPath({ publicAuthEnabled: true, pathname: '/gestao/settings' })).toBe(
      ADMIN_LOGIN_PATH,
    );
    expect(resolveLoginPath({ publicAuthEnabled: false, pathname: '/' })).toBe(ADMIN_LOGIN_PATH);
    expect(resolveLoginPath({ publicAuthEnabled: false, pathname: '/profile' })).toBe(
      ADMIN_LOGIN_PATH,
    );
  });
});
