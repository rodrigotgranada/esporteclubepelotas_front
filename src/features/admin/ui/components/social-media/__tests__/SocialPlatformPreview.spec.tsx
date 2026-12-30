import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SocialPlatformPreview } from '../SocialPlatformPreview';
import { buildPreviewCaptionForPlatform } from '@/features/admin/hooks/social-media/useAdminSocialMedia';
import type { SocialChannelItem } from '@/features/admin/services/admin-social-media.service';

const channels: SocialChannelItem[] = [
  {
    id: 'sc-fb',
    platform: 'FACEBOOK',
    displayName: 'Facebook Oficial',
    enabled: true,
    publishMode: 'PREVIEW',
    accountHandle: 'Esporte Clube Pelotas',
    bioLinkCta: 'Confira no portal:',
    connected: false,
  },
  {
    id: 'sc-ig',
    platform: 'INSTAGRAM',
    displayName: 'Instagram (@ecpelotas)',
    enabled: true,
    publishMode: 'PREVIEW',
    accountHandle: '@ecpelotas',
    bioLinkCta: 'Leia a matéria completa no link da bio / ecpelotas.com.br',
    connected: false,
  },
  {
    id: 'sc-tt',
    platform: 'TIKTOK',
    displayName: 'TikTok Oficial',
    enabled: false,
    publishMode: 'PREVIEW',
    accountHandle: '@ecpelotas',
    bioLinkCta: 'Veja em ecpelotas.com.br',
    connected: false,
  },
];

describe('SocialPlatformPreview & caption rules', () => {
  it('appends clickable article URL for Facebook and bio CTA for Instagram', () => {
    const fbCaption = buildPreviewCaptionForPlatform(
      'FACEBOOK',
      channels[0],
      'Grande vitória do Lobo!',
      'https://ecpelotas.com.br/noticias/vitoria',
    );
    const igCaption = buildPreviewCaptionForPlatform(
      'INSTAGRAM',
      channels[1],
      'Grande vitória do Lobo!',
      'https://ecpelotas.com.br/noticias/vitoria',
    );

    expect(fbCaption).toContain('https://ecpelotas.com.br/noticias/vitoria');
    expect(igCaption).toContain('link da bio');
    expect(igCaption).not.toContain('https://ecpelotas.com.br/noticias/vitoria');

    const igStandalone = buildPreviewCaptionForPlatform(
      'INSTAGRAM',
      channels[1],
      'Feliz aniversário, Pelotas!',
      '',
    );
    expect(igStandalone).toBe('Feliz aniversário, Pelotas!');
  });

  it('renders only enabled social submodules in preview tabs', () => {
    const onSelect = jest.fn();
    render(
      <SocialPlatformPreview
        activePlatform="FACEBOOK"
        onSelectPlatform={onSelect}
        selectedPlatforms={['FACEBOOK', 'INSTAGRAM']}
        channels={channels}
        imageUrl="/uploads/news/capa.png"
        articleUrl="https://ecpelotas.com.br/noticias/vitoria"
        previewCaptions={{
          FACEBOOK: 'Texto Facebook',
          INSTAGRAM: 'Texto Instagram',
          TIKTOK: 'Texto TikTok',
        }}
      />,
    );

    expect(screen.getByText('Facebook')).toBeInTheDocument();
    expect(screen.getByText('Instagram')).toBeInTheDocument();
    expect(screen.queryByText('TikTok')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Instagram'));
    expect(onSelect).toHaveBeenCalledWith('INSTAGRAM');
  });

  it('renders VideoPlayer and Reels label when mediaType is VIDEO', () => {
    render(
      <SocialPlatformPreview
        activePlatform="INSTAGRAM"
        onSelectPlatform={jest.fn()}
        selectedPlatforms={['INSTAGRAM']}
        channels={channels}
        imageUrl="/uploads/social-media/treino.mp4"
        mediaType="VIDEO"
        articleUrl="https://ecpelotas.com.br/noticias/vitoria"
        previewCaptions={{
          FACEBOOK: 'Texto Facebook',
          INSTAGRAM: 'Texto Instagram Reels',
          TIKTOK: 'Texto TikTok',
        }}
      />,
    );

    expect(screen.getByText('Instagram Reels')).toBeInTheDocument();
    expect(screen.getByLabelText('Prévia de Vídeo')).toBeInTheDocument();
  });

  it('renders 9:16 Story mockup without caption or TikTok in STORY placement', () => {
    render(
      <SocialPlatformPreview
        activePlatform="INSTAGRAM"
        onSelectPlatform={jest.fn()}
        selectedPlatforms={['INSTAGRAM', 'FACEBOOK']}
        channels={channels.map((c) => ({ ...c, enabled: true }))}
        imageUrl="/uploads/social-media/story.png"
        mediaType="IMAGE"
        placement="STORY"
        articleUrl=""
        previewCaptions={{
          FACEBOOK: '',
          INSTAGRAM: '',
          TIKTOK: '',
        }}
      />,
    );

    expect(screen.getByText('Instagram Stories · 24h')).toBeInTheDocument();
    expect(screen.queryByText('TikTok')).not.toBeInTheDocument();
    expect(
      screen.getByText('Prévia Story 9:16 · Sem legenda ou link clicável pela API oficial da Meta.'),
    ).toBeInTheDocument();
  });
});
