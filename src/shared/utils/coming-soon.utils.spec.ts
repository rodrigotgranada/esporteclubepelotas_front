import { isComingSoonActive, isRouteAllowedInComingSoon } from './coming-soon.utils';

describe('coming-soon.utils', () => {
  it('detects coming soon mode only when comingSoonEnabled is true', () => {
    expect(isComingSoonActive(null)).toBe(false);
    expect(isComingSoonActive({ comingSoonEnabled: false })).toBe(false);
    expect(isComingSoonActive({ comingSoonEnabled: true, comingSoonImageUrl: '/uploads/soon.png' })).toBe(true);
  });

  it('keeps /, /gestao, /adm/login and /api allowed while blocking public routes in coming soon mode', () => {
    expect(isRouteAllowedInComingSoon('/')).toBe(true);
    expect(isRouteAllowedInComingSoon('/gestao')).toBe(true);
    expect(isRouteAllowedInComingSoon('/gestao/settings')).toBe(true);
    expect(isRouteAllowedInComingSoon('/adm/login')).toBe(true);
    expect(isRouteAllowedInComingSoon('/api/revalidate')).toBe(true);

    expect(isRouteAllowedInComingSoon('/noticias')).toBe(false);
    expect(isRouteAllowedInComingSoon('/socio')).toBe(false);
    expect(isRouteAllowedInComingSoon('/elenco')).toBe(false);
    expect(isRouteAllowedInComingSoon('/login')).toBe(false);
  });
});
