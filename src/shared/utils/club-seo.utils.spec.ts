import {
  buildSportsTeamJsonLd,
  buildWebSiteJsonLd,
  collectOfficialSocialUrls,
  resolveClubFaviconConfig,
  serializeJsonLd,
  syncDocumentFavicons,
} from './club-seo.utils';
import { DEFAULT_CLUB_LOGO, type Settings } from '@/store/useSettingsStore';

describe('club-seo.utils', () => {
  it('builds SportsTeam JSON-LD with alternateName, square logo, address and social sameAs links', () => {
    const settings: Settings = {
      clubName: 'Esporte Clube Pelotas',
      clubLogoUrl: '/uploads/settings/escudo.png',
      stadiumName: 'Estádio Boca do Lobo',
      stadiumAddress: 'Av. Bento Gonçalves, CEP 96015-140',
      contactPhones: [{ label: 'Secretaria', number: '(53) 3305-1908' }],
      socialLinks: [
        { platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/ecpelotas/' },
        { platform: 'x', label: 'X', url: 'javascript:alert(1)' },
      ],
    };

    const schema = buildSportsTeamJsonLd(settings, 'https://ecpelotas.com.br');

    expect(schema['@type']).toBe('SportsTeam');
    expect(schema.name).toBe('Esporte Clube Pelotas');
    expect(schema.alternateName).toContain('Pelotas Futebol');
    expect(schema.alternateName).toContain('EC Pelotas');
    expect(schema.logo.url).toMatch(/\/uploads\/settings\/escudo\.png$/);
    expect(schema.address.postalCode).toBe('96015-140');
    expect(schema.sameAs).toEqual([
      'https://www.instagram.com/ecpelotas/',
      'https://pt.wikipedia.org/wiki/Esporte_Clube_Pelotas',
    ]);
    expect(schema.homeLocation?.name).toBe('Estádio Boca do Lobo');
    expect(schema.homeLocation?.telephone).toBe('+55 (53) 3305-1908');
    expect(schema.homeLocation?.priceRange).toBe('$$');
    expect(schema.homeLocation?.image).toContain('https://ecpelotas.com.br/hero-bg.jpg');
  });

  it('falls back to /icons/icon-512x512.png and builds WebSite schema cleanly', () => {
    const team = buildSportsTeamJsonLd(null, 'https://ecpelotas.com.br/');
    const site = buildWebSiteJsonLd(null, 'https://ecpelotas.com.br/');

    expect(team.logo.url).toBe('https://ecpelotas.com.br/icons/icon-512x512.png');
    expect(site['@type']).toBe('WebSite');
    expect(site.url).toBe('https://ecpelotas.com.br');
    expect(collectOfficialSocialUrls(null)).toEqual([
      'https://pt.wikipedia.org/wiki/Esporte_Clube_Pelotas',
    ]);
  });

  it('escapes angle brackets when serializing JSON-LD against XSS', () => {
    expect(serializeJsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<');
  });

  it('uses default Pelotas favicon package when clubLogoUrl is empty, temporary or default', () => {
    const emptyConfig = resolveClubFaviconConfig(null, 'https://ecpelotas.com.br');
    const defaultConfig = resolveClubFaviconConfig(
      { clubName: 'EC Pelotas', clubLogoUrl: DEFAULT_CLUB_LOGO },
      'https://ecpelotas.com.br',
    );
    const blobConfig = resolveClubFaviconConfig(
      { clubName: 'EC Pelotas', clubLogoUrl: 'blob:https://ecpelotas.com.br/123' },
      'https://ecpelotas.com.br',
    );

    [emptyConfig, defaultConfig, blobConfig].forEach((cfg) => {
      expect(cfg.isCustom).toBe(false);
      expect(cfg.shortcutUrl).toBe('/favicon.ico?v=2');
      expect(cfg.appleUrl).toBe('/icons/icon-192x192.png');
      expect(cfg.iconEntries[0]).toEqual({ url: '/favicon.ico?v=2', sizes: 'any' });
      expect(cfg.ogImageUrl).toBe('https://ecpelotas.com.br/icons/icon-512x512.png');
    });
  });

  it('prioritizes custom clubLogoUrl exclusively as favicon when configured in Gestão', () => {
    const customConfig = resolveClubFaviconConfig(
      { clubName: 'EC Pelotas', clubLogoUrl: '/uploads/settings/escudo-natal.png' },
      'https://ecpelotas.com.br',
    );

    expect(customConfig.isCustom).toBe(true);
    expect(customConfig.primaryUrl).toMatch(/\/uploads\/settings\/escudo-natal\.png$/);
    expect(customConfig.iconEntries).toEqual([{ url: customConfig.primaryUrl }]);
    expect(customConfig.shortcutUrl).toBe(customConfig.primaryUrl);
    expect(customConfig.appleUrl).toBe(customConfig.primaryUrl);
    expect(customConfig.ogImageUrl).toBe(customConfig.primaryUrl);
  });

  it('synchronizes document.head favicon links dynamically when club logo changes and reverts', () => {
    document.head.innerHTML = `
      <link rel="shortcut icon" href="/favicon.ico?v=2" />
      <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
      <link rel="icon" href="/icons/icon-192x192.png" type="image/png" sizes="192x192" />
      <link rel="icon" href="/icons/icon-512x512.png" type="image/png" sizes="512x512" />
      <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
    `;

    const initialIcons = Array.from(document.head.querySelectorAll('link[rel="icon"]'));
    syncDocumentFavicons(
      resolveClubFaviconConfig({ clubName: 'EC Pelotas', clubLogoUrl: DEFAULT_CLUB_LOGO }),
      document,
    );
    expect(Array.from(document.head.querySelectorAll('link[rel="icon"]'))[0]).toBe(initialIcons[0]);

    const customConfig = resolveClubFaviconConfig({
      clubName: 'EC Pelotas',
      clubLogoUrl: 'https://api.esporteclubepelotas.com.br/uploads/settings/escudo-retro.png',
    });
    syncDocumentFavicons(customConfig, document);

    const updatedIcons = Array.from(document.head.querySelectorAll('link[rel="icon"]'));
    expect(updatedIcons.map((el) => el.getAttribute('href'))).toEqual([
      'https://api.esporteclubepelotas.com.br/uploads/settings/escudo-retro.png',
    ]);
    expect(document.head.querySelector('link[rel="shortcut icon"]')?.getAttribute('href')).toBe(
      'https://api.esporteclubepelotas.com.br/uploads/settings/escudo-retro.png',
    );
    expect(document.head.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')).toBe(
      'https://api.esporteclubepelotas.com.br/uploads/settings/escudo-retro.png',
    );

    syncDocumentFavicons(
      resolveClubFaviconConfig({ clubName: 'EC Pelotas', clubLogoUrl: DEFAULT_CLUB_LOGO }),
      document,
    );
    expect(
      Array.from(document.head.querySelectorAll('link[rel="icon"]')).map((el) => el.getAttribute('href')),
    ).toEqual(['/favicon.ico?v=2', '/icons/icon-192x192.png', '/icons/icon-512x512.png']);
  });
});
