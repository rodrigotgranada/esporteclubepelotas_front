import {
  buildSportsTeamJsonLd,
  buildWebSiteJsonLd,
  collectOfficialSocialUrls,
  serializeJsonLd,
} from './club-seo.utils';
import type { Settings } from '@/store/useSettingsStore';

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
});
