import { PublicLayout } from '@/features/public/ui/layouts/PublicLayout';
import { HomeFeature } from '@/features/public/ui/pages/HomeFeature';
import { fetchPublicServerJson } from '@/shared/utils/seo-fetch';
import {
  buildSportsTeamJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
  serializeJsonLd,
} from '@/shared/utils/club-seo.utils';
import type { Settings } from '@/store/useSettingsStore';
import { Metadata } from 'next';

export const metadata: Metadata = {
  description:
    'Site oficial do Esporte Clube Pelotas (EC Pelotas). Notícias, jogos, elenco, categorias de base, quadro social e história do Lobo no futebol gaúcho e brasileiro.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Esporte Clube Pelotas | Site Oficial - EC Pelotas Futebol',
    description:
      'Acompanhe o Esporte Clube Pelotas (EC Pelotas): notícias oficiais, próximos jogos, elenco, seja sócio Áureo-Cerúleo e história da Boca do Lobo.',
    type: 'website',
    locale: 'pt_BR',
  },
};

export default async function Home() {
  const settings = await fetchPublicServerJson<Settings>('/settings', 60, 3000, ['settings']);
  const siteUrl = getSiteUrl();
  const sportsTeamSchema = buildSportsTeamJsonLd(settings, siteUrl);
  const websiteSchema = buildWebSiteJsonLd(settings, siteUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(sportsTeamSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
      />
      <PublicLayout>
        <HomeFeature />
      </PublicLayout>
    </>
  );
}
