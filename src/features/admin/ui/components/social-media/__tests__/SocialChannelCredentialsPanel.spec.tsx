import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SocialChannelCredentialsPanel } from '../SocialChannelCredentialsPanel';
import type { SocialChannelCredentialsItem } from '@/features/admin/services/admin-social-media.service';
import type { SocialChannelFormDraft } from '@/features/admin/hooks/social-media/useSocialMediaConfig';

const instagramChannel: SocialChannelCredentialsItem = {
  id: 'sc-instagram-001',
  platform: 'INSTAGRAM',
  displayName: 'Instagram (@ecpelotas)',
  enabled: true,
  publishMode: 'PREVIEW',
  accountHandle: '@ecpelotas',
  bioLinkCta: 'Leia a matéria completa no link da bio / ecpelotas.com.br',
  appId: '1234567890',
  hasAppSecret: true,
  appSecretMasked: 'sec••••••key',
  externalAccountId: '17841405793187218',
  hasAccessToken: true,
  accessTokenMasked: 'EAA••••••XYZ',
  hasRefreshToken: false,
  refreshTokenMasked: null,
  apiVersion: 'v21.0',
  redirectUri: 'https://ecpelotas.com.br/gestao/redes-sociais/callback/meta',
  defaultPrivacyLevel: null,
  connected: true,
};

const instagramDraft: SocialChannelFormDraft = {
  enabled: true,
  publishMode: 'PREVIEW',
  displayName: 'Instagram (@ecpelotas)',
  accountHandle: '@ecpelotas',
  bioLinkCta: 'Leia a matéria completa no link da bio / ecpelotas.com.br',
  appId: '1234567890',
  appSecret: '',
  clearAppSecret: false,
  externalAccountId: '17841405793187218',
  accessToken: '',
  clearAccessToken: false,
  refreshToken: '',
  clearRefreshToken: false,
  apiVersion: 'v21.0',
  redirectUri: 'https://ecpelotas.com.br/gestao/redes-sociais/callback/meta',
  defaultPrivacyLevel: '',
};

describe('SocialChannelCredentialsPanel', () => {
  it('displays masked saved secrets, Instagram copy shortcut and triggers validate/clear callbacks', () => {
    const onChangeField = jest.fn();
    const onClearSecret = jest.fn();
    const onCopyMeta = jest.fn();
    const onValidate = jest.fn().mockResolvedValue(undefined);
    const onSave = jest.fn().mockResolvedValue(undefined);

    render(
      <SocialChannelCredentialsPanel
        channel={instagramChannel}
        draft={instagramDraft}
        facebookAppId="999888777"
        isSaving={false}
        isValidating={false}
        validationResult={null}
        onChangeField={onChangeField}
        onClearSecret={onClearSecret}
        onFillSuggestedRedirectUri={jest.fn()}
        onCopyMetaAppFromFacebook={onCopyMeta}
        onSave={onSave}
        onValidate={onValidate}
      />,
    );

    expect(screen.getByText(/sec••••••key/)).toBeInTheDocument();
    expect(screen.getByText(/EAA••••••XYZ/)).toBeInTheDocument();
    expect(screen.getByText('IG Business Account ID')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Copiar App ID do Facebook'));
    expect(onCopyMeta).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Validar / Testar Conexão'));
    expect(onValidate).toHaveBeenCalledTimes(1);

    const removeButtons = screen.getAllByText('Remover');
    fireEvent.click(removeButtons[0]);
    expect(onClearSecret).toHaveBeenCalledWith('clearAppSecret');
  });

  it('renders TikTok specific fields including privacy level audit selector', () => {
    const tiktokChannel: SocialChannelCredentialsItem = {
      ...instagramChannel,
      id: 'sc-tiktok-001',
      platform: 'TIKTOK',
      displayName: 'TikTok Oficial',
      hasAppSecret: false,
      appSecretMasked: null,
      hasAccessToken: false,
      accessTokenMasked: null,
      defaultPrivacyLevel: 'SELF_ONLY',
      connected: false,
    };

    render(
      <SocialChannelCredentialsPanel
        channel={tiktokChannel}
        draft={{ ...instagramDraft, platform: undefined, defaultPrivacyLevel: 'SELF_ONLY' } as SocialChannelFormDraft}
        facebookAppId=""
        isSaving={false}
        isValidating={false}
        validationResult={{
          valid: false,
          platform: 'TIKTOK',
          publishMode: 'PREVIEW',
          remoteChecked: false,
          message: 'Campos obrigatórios pendentes.',
          validatedAt: '2026-12-29T20:00:00Z',
        }}
        onChangeField={jest.fn()}
        onClearSecret={jest.fn()}
        onFillSuggestedRedirectUri={jest.fn()}
        onCopyMetaAppFromFacebook={jest.fn()}
        onSave={jest.fn().mockResolvedValue(undefined)}
        onValidate={jest.fn().mockResolvedValue(undefined)}
      />,
    );

    expect(screen.getByText('TikTok Client Key')).toBeInTheDocument();
    expect(screen.getByText('Privacidade Padrão (TikTok Audit)')).toBeInTheDocument();
    expect(screen.getByText('Campos obrigatórios pendentes.')).toBeInTheDocument();
  });
});
