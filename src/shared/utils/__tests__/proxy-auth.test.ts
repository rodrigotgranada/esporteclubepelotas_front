import { hasManagementAccessFromToken, parseJwtPayload } from '../proxy-auth';

function buildJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature`;
}

describe('proxy-auth helpers', () => {
  const futureExp = Math.floor(Date.now() / 1000) + 3600;
  const pastExp = Math.floor(Date.now() / 1000) - 60;

  it('grants management access when canAccessAdmin is explicitly true even with USER+HISTORY roles', () => {
    const token = buildJwt({
      exp: futureExp,
      status: 'ACTIVE',
      role: 'USER',
      roles: ['USER', 'HISTORY'],
      canAccessAdmin: true,
    });

    expect(hasManagementAccessFromToken(token)).toBe(true);
  });

  it('denies management access when canAccessAdmin is explicitly false even for EDITOR role', () => {
    const token = buildJwt({
      exp: futureExp,
      status: 'ACTIVE',
      role: 'EDITOR',
      roles: ['EDITOR'],
      canAccessAdmin: false,
    });

    expect(hasManagementAccessFromToken(token)).toBe(false);
  });

  it('falls back to legacy roles array when canAccessAdmin claim is absent', () => {
    const token = buildJwt({
      exp: futureExp,
      status: 'ACTIVE',
      role: 'USER',
      roles: ['USER', 'EDITOR'],
    });

    expect(hasManagementAccessFromToken(token)).toBe(true);
  });

  it('denies expired, pending, or malformed tokens', () => {
    expect(hasManagementAccessFromToken(null)).toBe(false);
    expect(hasManagementAccessFromToken('not-a-jwt')).toBe(false);
    expect(parseJwtPayload('invalid.@@@.sig')).toBeNull();

    expect(
      hasManagementAccessFromToken(
        buildJwt({ exp: pastExp, status: 'ACTIVE', canAccessAdmin: true }),
      ),
    ).toBe(false);

    expect(
      hasManagementAccessFromToken(
        buildJwt({ exp: futureExp, status: 'PENDING', canAccessAdmin: true }),
      ),
    ).toBe(false);
  });
});
