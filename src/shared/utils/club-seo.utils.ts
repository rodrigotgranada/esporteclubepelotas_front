import { DEFAULT_CLUB_LOGO, type Settings } from '@/store/useSettingsStore';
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

export interface ClubFaviconEntry {
  url: string;
  type?: string;
  sizes?: string;
}

export interface ClubFaviconConfig {
  isCustom: boolean;
  primaryUrl: string;
  iconEntries: ClubFaviconEntry[];
  shortcutUrl: string;
  appleUrl: string;
  ogImageUrl: string;
}

function isCustomClubLogoPath(rawUrl?: string | null): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return false;
  }
  return trimmed !== DEFAULT_CLUB_LOGO && !trimmed.endsWith(DEFAULT_CLUB_LOGO);
}

/**
 * Resolve os ícones da aba do navegador (favicon / apple-touch-icon / OG image):
 * - Quando há um distintivo customizado salvo em Gestão > Logo e Identidade,
 *   ele assume prioridade exclusiva para substituir o ícone padrão na aba.
 * - Caso contrário, usa o pacote padrão oficial do Esporte Clube Pelotas.
 */
export function resolveClubFaviconConfig(
  settings: Settings | null | undefined,
  siteUrl?: string,
): ClubFaviconConfig {
  const base = (siteUrl || getSiteUrl()).replace(/\/+$/, '');
  const rawLogo = settings?.clubLogoUrl;

  if (isCustomClubLogoPath(rawLogo)) {
    const resolvedUrl = resolveMediaUrl(rawLogo);
    if (resolvedUrl) {
      return {
        isCustom: true,
        primaryUrl: resolvedUrl,
        iconEntries: [{ url: resolvedUrl }],
        shortcutUrl: resolvedUrl,
        appleUrl: resolvedUrl,
        ogImageUrl: resolvedUrl,
      };
    }
  }

  return {
    isCustom: false,
    primaryUrl: '/favicon.ico?v=2',
    iconEntries: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/icons/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcutUrl: '/favicon.ico?v=2',
    appleUrl: '/icons/icon-192x192.png',
    ogImageUrl: `${base}/icons/icon-512x512.png`,
  };
}

function listCurrentHrefValues(head: HTMLHeadElement, selector: string): string[] {
  return Array.from(head.querySelectorAll(selector))
    .map((el) => el.getAttribute('href') || '')
    .filter(Boolean);
}

/**
 * Sincroniza as tags `<link rel="icon">`, `<link rel="shortcut icon">` e
 * `<link rel="apple-touch-icon">` no `<head>` quando as configurações são carregadas
 * ou atualizadas em tempo real pelo painel Gestão.
 */
export function syncDocumentFavicons(
  config: ClubFaviconConfig,
  doc: Document | null = typeof document !== 'undefined' ? document : null,
): void {
  if (!doc?.head) return;

  const head = doc.head;
  const expectedIcons = config.iconEntries.map((entry) => entry.url);
  const currentIcons = listCurrentHrefValues(head, 'link[rel="icon"]');
  const currentShortcuts = listCurrentHrefValues(head, 'link[rel="shortcut icon"]');
  const currentApples = listCurrentHrefValues(head, 'link[rel="apple-touch-icon"]');

  const matchesIcons =
    currentIcons.length === expectedIcons.length &&
    currentIcons.every((href, idx) => href === expectedIcons[idx]);
  const matchesShortcut =
    currentShortcuts.length === 1 && currentShortcuts[0] === config.shortcutUrl;
  const matchesApple =
    currentApples.length === 1 && currentApples[0] === config.appleUrl;

  if (matchesIcons && matchesShortcut && matchesApple) {
    return;
  }

  head
    .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]')
    .forEach((node) => node.remove());

  const shortcutLink = doc.createElement('link');
  shortcutLink.rel = 'shortcut icon';
  shortcutLink.href = config.shortcutUrl;
  head.appendChild(shortcutLink);

  config.iconEntries.forEach((entry) => {
    const iconLink = doc.createElement('link');
    iconLink.rel = 'icon';
    iconLink.href = entry.url;
    if (entry.type) iconLink.type = entry.type;
    if (entry.sizes) iconLink.setAttribute('sizes', entry.sizes);
    head.appendChild(iconLink);
  });

  const appleLink = doc.createElement('link');
  appleLink.rel = 'apple-touch-icon';
  appleLink.href = config.appleUrl;
  head.appendChild(appleLink);
}
