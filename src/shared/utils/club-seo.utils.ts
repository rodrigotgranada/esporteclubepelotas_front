import type { Settings } from '@/store/useSettingsStore';
import { resolveMediaUrl } from './media-url.utils';

const DEFAULT_SITE_URL = 'https://esporteclubepelotas.com.br';
const WIKIPEDIA_EC_PELOTAS_URL = 'https://pt.wikipedia.org/wiki/Esporte_Clube_Pelotas';
const DEFAULT_POSTAL_CODE = '96015-140';
const DEFAULT_TELEPHONE = '+55 53 3305-1908';

function extractPostalCode(address?: string | null): string {
  if (!address) return DEFAULT_POSTAL_CODE;
  const match = address.match(/(\d{5})-?(\d{3})/);
  return match ? `${match[1]}-${match[2]}` : DEFAULT_POSTAL_CODE;
}

function resolveTelephone(settings: Settings | null): string {
  const firstPhone = settings?.contactPhones?.find((item) => item?.number?.trim())?.number?.trim();
  if (!firstPhone) return DEFAULT_TELEPHONE;
  const digits = firstPhone.replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) {
    return `+55 ${firstPhone}`;
  }
  return firstPhone;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

function isHttpUrl(url?: string | null): url is string {
  return Boolean(url && /^https?:\/\/.+/i.test(url.trim()));
}

export function collectOfficialSocialUrls(settings: Settings | null): string[] {
  const urls: string[] = [];
  const pushUnique = (raw?: string | null) => {
    if (!isHttpUrl(raw)) return;
    const normalized = raw.trim();
    if (!urls.includes(normalized)) {
      urls.push(normalized);
    }
  };

  if (Array.isArray(settings?.socialLinks)) {
    settings.socialLinks.forEach((item) => pushUnique(item?.url));
  }

  if (settings?.socialMedia) {
    Object.values(settings.socialMedia).forEach((group) => {
      if (Array.isArray(group)) {
        group.forEach((item) => pushUnique(item));
      }
    });
  }

  pushUnique(WIKIPEDIA_EC_PELOTAS_URL);
  return urls;
}

export function buildSportsTeamJsonLd(settings: Settings | null, siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '');
  const clubName = settings?.clubName?.trim() || 'Esporte Clube Pelotas';
  const rawLogo = resolveMediaUrl(settings?.clubLogoUrl);
  const logoUrl = rawLogo
    ? rawLogo.startsWith('http://') || rawLogo.startsWith('https://')
      ? rawLogo
      : `${base}${rawLogo.startsWith('/') ? '' : '/'}${rawLogo}`
    : `${base}/icons/icon-512x512.png`;

  const stadiumName = settings?.stadiumName?.trim();
  const stadiumAddress = settings?.stadiumAddress?.trim();
  const postalCode = extractPostalCode(stadiumAddress);
  const telephone = resolveTelephone(settings);
  const postalAddress = {
    '@type': 'PostalAddress',
    ...(stadiumAddress ? { streetAddress: stadiumAddress } : {}),
    addressLocality: 'Pelotas',
    addressRegion: 'RS',
    postalCode,
    addressCountry: 'BR',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    '@id': `${base}/#sportsteam`,
    name: clubName,
    alternateName: ['EC Pelotas', 'Pelotas', 'Pelotas Futebol', 'Áureo-Cerúleo', 'Lobo'],
    sport: 'Soccer',
    url: base,
    logo: {
      '@type': 'ImageObject',
      url: logoUrl,
      width: 512,
      height: 512,
    },
    sameAs: collectOfficialSocialUrls(settings),
    address: postalAddress,
    ...(stadiumName
      ? {
          homeLocation: {
            '@type': 'StadiumOrArena',
            name: stadiumName,
            image: [`${base}/hero-bg.jpg`, logoUrl],
            telephone,
            priceRange: '$$',
            address: postalAddress,
          },
        }
      : {}),
  };
}

export function buildWebSiteJsonLd(settings: Settings | null, siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '');
  const clubName = settings?.clubName?.trim() || 'Esporte Clube Pelotas';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: clubName,
    alternateName: ['EC Pelotas', 'Pelotas Futebol', 'Portal Esporte Clube Pelotas'],
    url: base,
    inLanguage: 'pt-BR',
  };
}

export function serializeJsonLd(payload: unknown): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}
