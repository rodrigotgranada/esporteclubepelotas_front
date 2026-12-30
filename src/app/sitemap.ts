import type { MetadataRoute } from 'next';
import { fetchPublicServerJson } from '@/shared/utils/seo-fetch';
import { fetchModuleStatusMapServer } from '@/shared/utils/module-guard.server';
import { resolveModuleSlugForPath } from '@/shared/constants/module-routes.constants';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://esporteclubepelotas.com.br';

const STATIC_ROUTES = [
  '/',
  '/noticias',
  '/elenco',
  '/jogos',
  '/base',
  '/base/elencos',
  '/base/materias',
  '/feminino',
  '/feminino/elencos',
  '/feminino/materias',
  '/estadio',
  '/idolos',
  '/historia',
  '/hino',
  '/simbolos',
  '/uniformes',
  '/socio',
  '/transparencia',
  '/politica-de-privacidade',
  '/termos-de-uso',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const moduleMap = await fetchModuleStatusMapServer();
  const isActive = (slug: string) => (moduleMap ? moduleMap.get(slug) !== false : true);

  const activeStaticRoutes = STATIC_ROUTES.filter((route) => {
    const slug = resolveModuleSlugForPath(route);
    return !slug || isActive(slug);
  });

  const entries: MetadataRoute.Sitemap = activeStaticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/noticias' ? 'hourly' : 'weekly',
    priority: route === '/' ? 1 : 0.7,
  }));

  const anyFootballActive = isActive('football') || isActive('female') || isActive('youth');

  const [newsRes, idolsRes, athletesRes] = await Promise.all([
    isActive('news')
      ? fetchPublicServerJson<{
          data?: Array<{
            slug?: string;
            updatedAt?: string;
            publishedAt?: string;
            isFemale?: boolean;
            isYouth?: boolean;
          }>;
        }>('/news?limit=50', 300)
      : Promise.resolve(null),
    isActive('idols')
      ? fetchPublicServerJson<{ data?: Array<{ slug?: string; updatedAt?: string }> }>(
          '/idols?limit=50',
          300,
        )
      : Promise.resolve(null),
    anyFootballActive
      ? fetchPublicServerJson<{
          data?: Array<{
            slug?: string;
            athleteType?: string;
            gender?: string;
          }>;
        }>('/athletes?limit=100', 300)
      : Promise.resolve(null),
  ]);

  if (newsRes?.data) {
    newsRes.data.forEach((article) => {
      if (!article.slug) return;
      if (article.isFemale && !isActive('female')) return;
      if (article.isYouth && !isActive('youth')) return;
      entries.push({
        url: `${SITE_URL}/noticias/${article.slug}`,
        lastModified: article.updatedAt
          ? new Date(article.updatedAt)
          : article.publishedAt
            ? new Date(article.publishedAt)
            : now,
        changeFrequency: 'daily',
        priority: 0.8,
      });
    });
  }

  if (idolsRes?.data) {
    idolsRes.data.forEach((idol) => {
      if (!idol.slug) return;
      entries.push({
        url: `${SITE_URL}/idolos/${idol.slug}`,
        lastModified: idol.updatedAt ? new Date(idol.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    });
  }

  if (athletesRes?.data) {
    athletesRes.data.forEach((athlete) => {
      if (!athlete.slug) return;
      const scopeSlug =
        athlete.athleteType === 'YOUTH'
          ? 'youth'
          : athlete.gender === 'FEMALE'
            ? 'female'
            : 'football';
      if (!isActive(scopeSlug)) return;
      entries.push({
        url: `${SITE_URL}/elenco/${athlete.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    });
  }

  return entries;
}
