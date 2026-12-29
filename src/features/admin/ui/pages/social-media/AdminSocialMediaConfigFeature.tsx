'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  Spinner,
} from '@/shared/ui/components';
import { ArrowLeft, Globe, Camera, Music2, ShieldCheck } from 'lucide-react';
import {
  ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS,
  SOCIAL_PLATFORM_CONFIG_META,
} from '../../../constants/admin-social-media-config.constants';
import { useSocialMediaConfig } from '../../../hooks/social-media/useSocialMediaConfig';
import { SocialPlatform } from '../../../services/admin-social-media.service';
import { SocialChannelCredentialsPanel } from '../../components/social-media/SocialChannelCredentialsPanel';

const PLATFORM_ORDER: SocialPlatform[] = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK'];

function renderTabIcon(platform: SocialPlatform) {
  if (platform === 'FACEBOOK') return <Globe className="w-4 h-4" />;
  if (platform === 'INSTAGRAM') return <Camera className="w-4 h-4" />;
  return <Music2 className="w-4 h-4" />;
}

export const AdminSocialMediaConfigFeature: React.FC = () => {
  const texts = ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS;
  const {
    channels,
    activePlatform,
    activeChannel,
    activeDraft,
    facebookAppId,
    isLoading,
    isSaving,
    isValidating,
    validationResult,
    handleSelectPlatform,
    updateDraftField,
    handleClearSecretFlag,
    handleFillSuggestedRedirectUri,
    handleCopyMetaAppFromFacebook,
    handleSaveChannel,
    handleValidateChannel,
  } = useSocialMediaConfig();

  if (isLoading) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center py-20">
        <Spinner text={texts.LOADING} />
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border pb-5">
        <LayoutContainer className="space-y-2">
          <Link href="/gestao/redes-sociais" className="inline-flex">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              className="px-2 -ml-2 text-text-secondary"
            >
              {texts.BACK_TO_PUBLISHER}
            </Button>
          </Link>
          <LayoutContainer className="flex flex-wrap items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
            <Title level="h1" className="text-2xl font-black text-text-primary">
              {texts.PAGE_TITLE}
            </Title>
            <Badge variant="primary" size="sm">
              {texts.BADGE_SECURITY}
            </Badge>
          </LayoutContainer>
          <Text className="text-sm text-text-secondary">{texts.PAGE_SUBTITLE}</Text>
        </LayoutContainer>
      </LayoutContainer>

      <LayoutContainer className="flex flex-wrap gap-2 border-b border-border pb-3">
        {PLATFORM_ORDER.map((platform) => {
          const item = channels.find((c) => c.platform === platform);
          const isCurrent = activePlatform === platform;
          const label = SOCIAL_PLATFORM_CONFIG_META[platform].TAB_LABEL;

          return (
            <Button
              key={platform}
              type="button"
              size="sm"
              variant={isCurrent ? 'primary' : 'outline'}
              onClick={() => handleSelectPlatform(platform)}
              leftIcon={renderTabIcon(platform)}
              className="gap-2"
            >
              {label}
              {item?.connected ? ' ✓' : ''}
            </Button>
          );
        })}
      </LayoutContainer>

      {activeChannel && activeDraft && (
        <SocialChannelCredentialsPanel
          channel={activeChannel}
          draft={activeDraft}
          facebookAppId={facebookAppId}
          isSaving={isSaving}
          isValidating={isValidating}
          validationResult={validationResult}
          onChangeField={updateDraftField}
          onClearSecret={handleClearSecretFlag}
          onFillSuggestedRedirectUri={handleFillSuggestedRedirectUri}
          onCopyMetaAppFromFacebook={handleCopyMetaAppFromFacebook}
          onSave={handleSaveChannel}
          onValidate={handleValidateChannel}
        />
      )}
    </LayoutContainer>
  );
};
