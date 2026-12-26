export interface PublicRouteModuleRule {
  prefix: string;
  moduleSlug: string;
}

export const PUBLIC_ROUTE_MODULE_MAP: PublicRouteModuleRule[] = [
  { prefix: '/feminino', moduleSlug: 'female' },
  { prefix: '/base', moduleSlug: 'youth' },
  { prefix: '/elenco', moduleSlug: 'football' },
  { prefix: '/jogos', moduleSlug: 'matches' },
  { prefix: '/noticias', moduleSlug: 'news' },
  { prefix: '/idolos', moduleSlug: 'idols' },
  { prefix: '/historia', moduleSlug: 'history' },
  { prefix: '/estadio', moduleSlug: 'stadium' },
  { prefix: '/hino', moduleSlug: 'anthem' },
  { prefix: '/simbolos', moduleSlug: 'symbols' },
  { prefix: '/uniformes', moduleSlug: 'kits' },
  { prefix: '/loja', moduleSlug: 'store' },
  { prefix: '/socio', moduleSlug: 'membership' },
  { prefix: '/transparencia', moduleSlug: 'transparency' },
  { prefix: '/ingressos', moduleSlug: 'tickets' },
  { prefix: '/newsletter', moduleSlug: 'newsletter' },
];

export function resolveModuleSlugForPath(url: string): string | null {
  const cleanUrl = (url || '').trim().toLowerCase();
  if (!cleanUrl.startsWith('/')) return null;

  const match = PUBLIC_ROUTE_MODULE_MAP.find(
    (rule) => cleanUrl === rule.prefix || cleanUrl.startsWith(`${rule.prefix}/`),
  );
  return match ? match.moduleSlug : null;
}
