'use client';

import React, { useMemo } from 'react';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  Input,
  Textarea,
  SearchableSelect,
  SearchableSelectOption,
  FormField,
  SafeImage,
  VideoPlayer,
  Checkbox,
  isUnoptimizedImageUrl,
} from '@/shared/ui/components';
import { ImagePlus, Film, Crop, Trash2, Send, Sparkles, Info } from 'lucide-react';
import {
  SocialChannelItem,
  SocialMediaType,
  SocialPlacement,
  SocialPlatform,
} from '../../../services/admin-social-media.service';
import { NewsArticleData } from '../../../services/admin-news.service';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../../constants/admin-social-media.constants';
import { isBlobUrl } from '@/shared/hooks';
import { resolveMediaUrl } from '@/shared/utils';

interface SocialComposerSectionProps {
  channels: SocialChannelItem[];
  publishedArticles: NewsArticleData[];
  selectedArticleId: string;
  onSelectArticle: (id: string) => void;
  onSearchArticles: (query: string) => void;
  isSearchingArticles: boolean;
  articleUrl: string;
  onChangeArticleUrl: (value: string) => void;
  imageUrl: string;
  mediaType?: SocialMediaType;
  placement?: SocialPlacement;
  onChangePlacement?: (placement: SocialPlacement) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  videoInputRef?: React.RefObject<HTMLInputElement | null>;
  onTriggerUpload: () => void;
  onTriggerVideoUpload?: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onVideoFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenCropCurrent: () => void;
  onRemoveImage: () => void;
  caption: string;
  onChangeCaption: (value: string) => void;
  selectedPlatforms: SocialPlatform[];
  onTogglePlatform: (platform: SocialPlatform) => void;
  showCustomCaptions: boolean;
  onToggleCustomCaptions: (value: boolean) => void;
  customCaptions: Partial<Record<SocialPlatform, string>>;
  onChangeCustomCaption: (platform: SocialPlatform, value: string) => void;
  onSubmit: () => void;
  isSaving: boolean;
  savingLabel: string;
}

export const SocialComposerSection: React.FC<SocialComposerSectionProps> = ({
  channels,
  publishedArticles,
  selectedArticleId,
  onSelectArticle,
  onSearchArticles,
  isSearchingArticles,
  articleUrl,
  onChangeArticleUrl,
  imageUrl,
  mediaType = 'IMAGE',
  placement = 'FEED',
  onChangePlacement,
  fileInputRef,
  videoInputRef,
  onTriggerUpload,
  onTriggerVideoUpload,
  onFileChange,
  onVideoFileChange,
  onOpenCropCurrent,
  onRemoveImage,
  caption,
  onChangeCaption,
  selectedPlatforms,
  onTogglePlatform,
  showCustomCaptions,
  onToggleCustomCaptions,
  customCaptions,
  onChangeCustomCaption,
  onSubmit,
  isSaving,
  savingLabel,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER;
  const enabledChannels = channels.filter((c) => c.enabled);
  const hasLiveTarget = enabledChannels.some(
    (c) => c.publishMode === 'LIVE' && selectedPlatforms.includes(c.platform),
  );
  const resolvedImage = imageUrl
    ? isBlobUrl(imageUrl)
      ? imageUrl
      : resolveMediaUrl(imageUrl)
    : '';

  const articleOptions = useMemo<SearchableSelectOption[]>(() => {
    const manual: SearchableSelectOption = {
      value: '',
      label: texts.EMPTY_NEWS_OPTION,
    };
    const mapped = publishedArticles.map((art) => {
      const id = art.id || art._id || '';
      const rawDate = art.publishedAt || art.createdAt;
      const dateBadge = rawDate
        ? new Date(rawDate).toLocaleDateString('pt-BR')
        : undefined;
      return {
        value: id,
        label: art.title,
        badge: dateBadge,
        keywords: `${art.subtitle || ''} ${art.summary || ''}`.trim() || undefined,
      };
    });
    return [manual, ...mapped];
  }, [publishedArticles, texts.EMPTY_NEWS_OPTION]);

  return (
    <LayoutContainer className="rounded-2xl border border-border bg-surface p-5 space-y-5">
      <LayoutContainer className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary shrink-0" />
        <Title level="h2" className="text-base font-bold text-text-primary">
          {texts.SECTION_TITLE}
        </Title>
      </LayoutContainer>

      {onChangePlacement && (
        <FormField label={texts.LABEL_PLACEMENT}>
          <LayoutContainer className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={placement === 'FEED' ? 'primary' : 'outline'}
              onClick={() => onChangePlacement('FEED')}
              disabled={isSaving}
            >
              {texts.PLACEMENT_FEED}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={placement === 'STORY' ? 'primary' : 'outline'}
              onClick={() => onChangePlacement('STORY')}
              disabled={isSaving}
            >
              {texts.PLACEMENT_STORY}
            </Button>
          </LayoutContainer>
        </FormField>
      )}

      {placement === 'STORY' && (
        <LayoutContainer className="rounded-xl border border-primary/35 bg-primary/10 p-3 flex items-start gap-2.5 text-xs text-text-primary">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <Text>{texts.STORY_API_NOTE}</Text>
        </LayoutContainer>
      )}

      <FormField label={texts.LABEL_SELECT_NEWS}>
        <SearchableSelect
          options={articleOptions}
          value={selectedArticleId}
          clearValue=""
          onChange={onSelectArticle}
          onSearchChange={onSearchArticles}
          isSearching={isSearchingArticles}
          placeholder={texts.PLACEHOLDER_SELECT_NEWS}
          searchPlaceholder={texts.SEARCH_NEWS_PLACEHOLDER}
          emptyText={texts.NO_NEWS_FOUND}
          loadingText={texts.SEARCHING_NEWS}
          disabled={isSaving}
        />
      </FormField>

      <FormField label={texts.LABEL_ARTICLE_URL}>
        <Input
          value={articleUrl}
          onChange={(e) => onChangeArticleUrl(e.target.value)}
          placeholder={texts.PLACEHOLDER_ARTICLE_URL}
          disabled={isSaving}
        />
      </FormField>

      <FormField label={texts.LABEL_IMAGE} required>
        <LayoutContainer className="space-y-3">
          <LayoutContainer className="hidden">
            <Input
              type="file"
              ref={fileInputRef}
              onChange={onFileChange}
              accept="image/png, image/jpeg, image/webp"
            />
            {videoInputRef && onVideoFileChange && (
              <Input
                type="file"
                ref={videoInputRef}
                onChange={onVideoFileChange}
                accept="video/mp4, video/quicktime, video/webm"
              />
            )}
          </LayoutContainer>

          {resolvedImage ? (
            <LayoutContainer className="relative w-full h-56 rounded-xl border border-border bg-[#071126] overflow-hidden">
              <LayoutContainer className="absolute top-2 left-2 z-10">
                <Badge variant="primary" size="sm">
                  {mediaType === 'VIDEO' ? texts.BADGE_VIDEO_ACTIVE : texts.BADGE_IMAGE_ACTIVE}
                </Badge>
              </LayoutContainer>
              {mediaType === 'VIDEO' ? (
                <VideoPlayer
                  src={resolvedImage}
                  ariaLabel={texts.BADGE_VIDEO_ACTIVE}
                  className="w-full h-full object-contain"
                />
              ) : (
                <SafeImage
                  src={resolvedImage}
                  alt={texts.LABEL_IMAGE}
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  className="object-contain p-2"
                  unoptimized={isUnoptimizedImageUrl(resolvedImage)}
                />
              )}
            </LayoutContainer>
          ) : (
            <LayoutContainer className="w-full h-36 rounded-xl border border-dashed border-border bg-background/40 flex items-center justify-center p-4 text-center">
              <Text className="text-xs text-text-secondary">{texts.EMPTY_IMAGE_TEXT}</Text>
            </LayoutContainer>
          )}

          <LayoutContainer className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onTriggerUpload}
              disabled={isSaving}
              leftIcon={<ImagePlus className="w-4 h-4" />}
            >
              {texts.BTN_UPLOAD_CROP}
            </Button>

            {onTriggerVideoUpload && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onTriggerVideoUpload}
                disabled={isSaving}
                leftIcon={<Film className="w-4 h-4" />}
              >
                {texts.BTN_UPLOAD_VIDEO}
              </Button>
            )}

            {resolvedImage && mediaType === 'IMAGE' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenCropCurrent}
                disabled={isSaving}
                leftIcon={<Crop className="w-4 h-4" />}
              >
                {texts.BTN_CROP_CURRENT}
              </Button>
            )}

            {resolvedImage && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRemoveImage}
                disabled={isSaving}
                className="text-[#ea580c] hover:text-[#ea580c]"
                leftIcon={<Trash2 className="w-4 h-4" />}
              >
                {texts.BTN_REMOVE_IMAGE}
              </Button>
            )}
          </LayoutContainer>
        </LayoutContainer>
      </FormField>

      <FormField
        label={placement === 'STORY' ? texts.LABEL_CAPTION_OPTIONAL_STORY : texts.LABEL_CAPTION}
        required={placement === 'FEED'}
      >
        <Textarea
          value={caption}
          onChange={(e) => onChangeCaption(e.target.value)}
          placeholder={texts.PLACEHOLDER_CAPTION}
          rows={placement === 'STORY' ? 2 : 4}
          disabled={isSaving}
        />
      </FormField>

      <LayoutContainer className="space-y-3 border-t border-border pt-4">
        <Text className="text-sm font-semibold text-text-primary">
          {texts.LABEL_TARGET_PLATFORMS}
        </Text>

        {enabledChannels.length === 0 ? (
          <LayoutContainer className="rounded-xl border border-[#ea580c]/40 bg-[#ea580c]/10 p-3 text-xs text-text-primary">
            {texts.NO_ACTIVE_CHANNELS_WARNING}
          </LayoutContainer>
        ) : (
          <LayoutContainer className="flex flex-wrap gap-3">
            {enabledChannels.map((ch) => {
              const isStoryTikTokDisabled = placement === 'STORY' && ch.platform === 'TIKTOK';
              return (
                <Checkbox
                  key={ch.platform}
                  label={
                    isStoryTikTokDisabled
                      ? `${ch.displayName} (${texts.STORY_TIKTOK_UNSUPPORTED})`
                      : ch.displayName
                  }
                  checked={selectedPlatforms.includes(ch.platform)}
                  onChange={() => onTogglePlatform(ch.platform)}
                  disabled={isSaving || isStoryTikTokDisabled}
                />
              );
            })}
          </LayoutContainer>
        )}

        <LayoutContainer className="rounded-xl border border-primary/25 bg-primary/5 p-3 space-y-1 text-xs text-text-secondary">
          <LayoutContainer className="flex items-center gap-1.5 text-text-primary font-semibold">
            <Info className="w-3.5 h-3.5 text-primary shrink-0" />
            <Text as="span">{texts.FACEBOOK_RULE_HINT}</Text>
          </LayoutContainer>
          <Text>{texts.INSTAGRAM_RULE_HINT}</Text>
          <Text>{texts.TIKTOK_RULE_HINT}</Text>
        </LayoutContainer>

        {selectedPlatforms.length > 0 && (
          <Checkbox
            label={texts.CUSTOM_CAPTION_TOGGLE}
            checked={showCustomCaptions}
            onChange={(e) => onToggleCustomCaptions(e.target.checked)}
          />
        )}

        {showCustomCaptions &&
          selectedPlatforms.map((platform) => (
            <FormField key={platform} label={`${platform}`}>
              <Textarea
                value={customCaptions[platform] || ''}
                onChange={(e) => onChangeCustomCaption(platform, e.target.value)}
                rows={2}
                placeholder={caption}
                disabled={isSaving}
              />
            </FormField>
          ))}
      </LayoutContainer>

      <LayoutContainer className="flex justify-end pt-2">
        <Button
          type="button"
          variant="primary"
          onClick={onSubmit}
          isLoading={isSaving}
          disabled={enabledChannels.length === 0 || selectedPlatforms.length === 0}
          leftIcon={<Send className="w-4 h-4" />}
        >
          {isSaving && savingLabel
            ? savingLabel
            : hasLiveTarget
              ? texts.BTN_SUBMIT_LIVE
              : texts.BTN_SUBMIT_PREVIEW}
        </Button>
      </LayoutContainer>
    </LayoutContainer>
  );
};
