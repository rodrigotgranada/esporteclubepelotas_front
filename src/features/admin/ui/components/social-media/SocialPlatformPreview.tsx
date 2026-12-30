'use client';

import React from 'react';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  SafeImage,
  VideoPlayer,
  isUnoptimizedImageUrl,
} from '@/shared/ui/components';
import { Globe, Camera, Music2, ExternalLink, Heart, MessageCircle, Share2 } from 'lucide-react';
import {
  SocialChannelItem,
  SocialMediaType,
  SocialPlacement,
  SocialPlatform,
} from '../../../services/admin-social-media.service';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../../constants/admin-social-media.constants';
import { isBlobUrl } from '@/shared/hooks';
import { resolveMediaUrl } from '@/shared/utils';

interface SocialPlatformPreviewProps {
  activePlatform: SocialPlatform;
  onSelectPlatform: (platform: SocialPlatform) => void;
  selectedPlatforms: SocialPlatform[];
  channels: SocialChannelItem[];
  imageUrl: string;
  mediaType?: SocialMediaType;
  placement?: SocialPlacement;
  articleUrl: string;
  previewCaptions: Record<SocialPlatform, string>;
}

export const SocialPlatformPreview: React.FC<SocialPlatformPreviewProps> = ({
  activePlatform,
  onSelectPlatform,
  selectedPlatforms,
  channels,
  imageUrl,
  mediaType = 'IMAGE',
  placement = 'FEED',
  articleUrl,
  previewCaptions,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.PREVIEW;
  const isStory = placement === 'STORY';
  const enabledChannels = channels.filter(
    (c) => c.enabled && (!isStory || c.platform !== 'TIKTOK'),
  );
  const currentChannel = channels.find((c) => c.platform === activePlatform);
  const resolvedImage = imageUrl
    ? isBlobUrl(imageUrl)
      ? imageUrl
      : resolveMediaUrl(imageUrl)
    : '';
  const displayCaption = previewCaptions[activePlatform] || '';

  return (
    <LayoutContainer className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <LayoutContainer>
        <Title level="h2" className="text-base font-bold text-text-primary">
          {texts.SECTION_TITLE}
        </Title>
        <Text className="text-xs text-text-secondary mt-0.5">
          {texts.SECTION_SUBTITLE}
        </Text>
      </LayoutContainer>

      <LayoutContainer className="flex flex-wrap gap-2">
        {enabledChannels.map((ch) => {
          const isCurrent = ch.platform === activePlatform;
          const isTargeted = selectedPlatforms.includes(ch.platform);
          const label =
            ch.platform === 'FACEBOOK'
              ? texts.TAB_FACEBOOK
              : ch.platform === 'INSTAGRAM'
                ? texts.TAB_INSTAGRAM
                : texts.TAB_TIKTOK;

          return (
            <Button
              key={ch.platform}
              type="button"
              size="sm"
              variant={isCurrent ? 'primary' : 'outline'}
              onClick={() => onSelectPlatform(ch.platform)}
              className={!isTargeted ? 'opacity-60' : ''}
              leftIcon={
                ch.platform === 'FACEBOOK' ? (
                  <Globe className="w-3.5 h-3.5" />
                ) : ch.platform === 'INSTAGRAM' ? (
                  <Camera className="w-3.5 h-3.5" />
                ) : (
                  <Music2 className="w-3.5 h-3.5" />
                )
              }
            >
              {label}
            </Button>
          );
        })}
      </LayoutContainer>

      {/* Mockup Card */}
      <LayoutContainer
        className={`rounded-2xl border border-border overflow-hidden bg-[#071126] mx-auto ${
          isStory
            ? 'max-w-[290px]'
            : activePlatform === 'TIKTOK'
              ? 'max-w-[320px]'
              : 'max-w-md'
        }`}
      >
        {/* Header da Rede */}
        <LayoutContainer className="px-4 py-3 flex items-center justify-between border-b border-border/60 bg-[#0b1a32]">
          <LayoutContainer className="flex items-center gap-2.5">
            <LayoutContainer className="w-8 h-8 rounded-full border border-primary/40 bg-surface overflow-hidden relative shrink-0">
              <SafeImage
                src="/images/pelotas-logo.png"
                alt="E.C. Pelotas"
                fill
                sizes="32px"
                className="object-contain p-1"
              />
            </LayoutContainer>
            <LayoutContainer className="flex flex-col">
              <Text className="text-xs font-bold text-white">
                {currentChannel?.accountHandle || 'Esporte Clube Pelotas'}
              </Text>
              <Text className="text-[10px] text-gray-400">
                {isStory
                  ? activePlatform === 'FACEBOOK'
                    ? texts.FACEBOOK_STORY_LABEL
                    : texts.INSTAGRAM_STORY_LABEL
                  : activePlatform === 'FACEBOOK'
                    ? texts.FACEBOOK_SPONSORED
                    : activePlatform === 'INSTAGRAM'
                      ? mediaType === 'VIDEO'
                        ? texts.INSTAGRAM_REELS_LABEL
                        : texts.INSTAGRAM_FEED_LABEL
                      : mediaType === 'VIDEO'
                        ? texts.TIKTOK_VIDEO_LABEL
                        : texts.TIKTOK_PHOTO_LABEL}
              </Text>
            </LayoutContainer>
          </LayoutContainer>

          {!isStory && activePlatform === 'FACEBOOK' && articleUrl && (
            <Badge variant="primary" size="sm">
              {texts.CLICKABLE_LINK_TAG}
            </Badge>
          )}
        </LayoutContainer>

        {/* Facebook exibe texto acima da foto apenas no Feed */}
        {!isStory && activePlatform === 'FACEBOOK' && (
          <LayoutContainer className="px-4 py-3 space-y-2">
            <Text className="text-xs text-gray-200 whitespace-pre-line break-words leading-relaxed">
              {displayCaption || texts.EMPTY_PREVIEW_TEXT}
            </Text>
            {articleUrl && (
              <LayoutContainer className="flex items-center gap-1.5 text-[11px] text-amber-400 truncate">
                <ExternalLink className="w-3 h-3 shrink-0" />
                <Text as="span" className="truncate underline">
                  {articleUrl}
                </Text>
              </LayoutContainer>
            )}
          </LayoutContainer>
        )}

        {/* Mídia */}
        <LayoutContainer
          className={`relative w-full bg-[#040A18] ${
            isStory
              ? 'aspect-[9/16]'
              : activePlatform === 'TIKTOK' || (mediaType === 'VIDEO' && activePlatform === 'INSTAGRAM')
                ? 'aspect-[9/12]'
                : activePlatform === 'INSTAGRAM'
                  ? 'aspect-square'
                  : 'aspect-video'
          }`}
        >
          {resolvedImage ? (
            mediaType === 'VIDEO' ? (
              <VideoPlayer
                src={resolvedImage}
                ariaLabel="Prévia de Vídeo"
                className="w-full h-full object-contain"
              />
            ) : (
              <SafeImage
                src={resolvedImage}
                alt="Preview"
                fill
                sizes="440px"
                className="object-contain"
                unoptimized={isUnoptimizedImageUrl(resolvedImage)}
              />
            )
          ) : (
            <LayoutContainer className="w-full h-full flex items-center justify-center p-6 text-center">
              <Text className="text-xs text-gray-500">{texts.NO_IMAGE_PREVIEW}</Text>
            </LayoutContainer>
          )}
        </LayoutContainer>

        {/* Barra de ações simulada + legenda (Feed) ou aviso (Story) */}
        <LayoutContainer className="px-4 py-3 space-y-2 bg-[#0b1a32]/80">
          {isStory ? (
            <Text className="text-[11px] text-amber-400/90 text-center">
              {texts.STORY_PREVIEW_NOTE}
            </Text>
          ) : (
            <>
              <LayoutContainer className="flex items-center gap-4 text-gray-400">
                <Heart className="w-4 h-4" />
                <MessageCircle className="w-4 h-4" />
                <Share2 className="w-4 h-4" />
              </LayoutContainer>

              {activePlatform !== 'FACEBOOK' && (
                <Text className="text-xs text-gray-200 whitespace-pre-line break-words leading-relaxed">
                  {displayCaption || texts.EMPTY_PREVIEW_TEXT}
                </Text>
              )}

              {activePlatform === 'INSTAGRAM' && (
                <Text className="text-[11px] text-amber-400/90 pt-1">
                  {texts.INSTAGRAM_BIO_NOTE}
                </Text>
              )}
              {activePlatform === 'TIKTOK' && (
                <Text className="text-[11px] text-amber-400/90 pt-1">
                  {texts.TIKTOK_CAPTION_NOTE}
                </Text>
              )}
            </>
          )}
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
