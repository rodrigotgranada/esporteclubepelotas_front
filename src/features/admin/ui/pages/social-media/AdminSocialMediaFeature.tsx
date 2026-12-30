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
  ConfirmModal,
} from '@/shared/ui/components';
import { CropModal } from '@/shared/ui/components/molecules/CropModal';
import { Share2, AlertCircle, KeyRound } from 'lucide-react';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../../constants/admin-social-media.constants';
import { useAdminSocialMedia } from '../../../hooks/social-media/useAdminSocialMedia';
import { SocialChannelsBar } from '../../components/social-media/SocialChannelsBar';
import { SocialComposerSection } from '../../components/social-media/SocialComposerSection';
import { SocialPlatformPreview } from '../../components/social-media/SocialPlatformPreview';
import { SocialPostsHistoryTable } from '../../components/social-media/SocialPostsHistoryTable';

export const AdminSocialMediaFeature: React.FC = () => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS;
  const {
    isOwner,
    channels,
    posts,
    publishedArticles,
    isSearchingArticles,
    isLoading,
    isSaving,
    savingLabel,
    togglingPlatform,
    savingChannelPlatform,
    selectedArticleId,
    articleUrl,
    setArticleUrl,
    imageUrl,
    mediaType,
    placement,
    caption,
    setCaption,
    selectedPlatforms,
    customCaptions,
    showCustomCaptions,
    setShowCustomCaptions,
    activePreviewPlatform,
    setActivePreviewPlatform,
    previewCaptions,
    isCropModalOpen,
    setIsCropModalOpen,
    cropImageSrc,
    fileInputRef,
    videoInputRef,
    deleteTarget,
    setDeleteTarget,
    isDeleting,
    handleToggleChannel,
    handleUpdateChannelMeta,
    handleSelectNewsArticle,
    handleArticleSearchChange,
    handleTriggerImageUpload,
    handleTriggerVideoUpload,
    handleFileChange,
    handleVideoFileChange,
    handleOpenCropCurrent,
    handleCropSave,
    handleUseOriginal,
    handleRemoveImage,
    handleToggleTargetPlatform,
    handleChangePlacement,
    handleCustomCaptionChange,
    handleSubmitPost,
    handleLoadPostToEditor,
    handleConfirmDeletePost,
  } = useAdminSocialMedia();

  if (isLoading) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center py-20">
        <Spinner text={texts.LOADING} />
      </LayoutContainer>
    );
  }

  const hasLiveChannel = channels.some((c) => c.enabled && c.publishMode === 'LIVE');

  return (
    <LayoutContainer className="space-y-6 animate-in fade-in duration-300">
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border pb-5">
        <LayoutContainer className="flex flex-col gap-2">
          <LayoutContainer className="flex flex-wrap items-center gap-3">
            <Share2 className="w-6 h-6 text-primary shrink-0" />
            <Title level="h1" className="text-2xl font-black text-text-primary">
              {texts.PAGE_TITLE}
            </Title>
            <Badge variant={hasLiveChannel ? 'success' : 'primary'} size="sm">
              {hasLiveChannel ? texts.CHANNELS.MODE_LIVE : texts.CHANNELS.MODE_PREVIEW}
            </Badge>
          </LayoutContainer>
          <Text className="text-sm text-text-secondary">{texts.PAGE_SUBTITLE}</Text>
        </LayoutContainer>

        {isOwner && (
          <Link href="/gestao/redes-sociais/configuracoes" className="shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<KeyRound className="w-4 h-4 text-primary" />}
            >
              {texts.BTN_CONFIGURE_APPS}
            </Button>
          </Link>
        )}
      </LayoutContainer>

      <LayoutContainer className="rounded-xl border border-primary/40 bg-primary/10 p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <LayoutContainer className="flex flex-col gap-0.5">
          <Text className="text-sm font-bold text-text-primary">
            {hasLiveChannel ? texts.LIVE_MODE_BANNER_TITLE : texts.PREVIEW_MODE_BANNER_TITLE}
          </Text>
          <Text className="text-xs text-text-secondary">
            {hasLiveChannel ? texts.LIVE_MODE_BANNER_DESC : texts.PREVIEW_MODE_BANNER_DESC}
          </Text>
        </LayoutContainer>
      </LayoutContainer>

      <SocialChannelsBar
        isOwner={isOwner}
        channels={channels}
        togglingPlatform={togglingPlatform}
        savingChannelPlatform={savingChannelPlatform}
        onToggleChannel={handleToggleChannel}
        onUpdateChannelMeta={handleUpdateChannelMeta}
      />

      <LayoutContainer className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <LayoutContainer className="lg:col-span-7">
          <SocialComposerSection
            channels={channels}
            publishedArticles={publishedArticles}
            selectedArticleId={selectedArticleId}
            onSelectArticle={handleSelectNewsArticle}
            onSearchArticles={handleArticleSearchChange}
            isSearchingArticles={isSearchingArticles}
            articleUrl={articleUrl}
            onChangeArticleUrl={setArticleUrl}
            imageUrl={imageUrl}
            mediaType={mediaType}
            placement={placement}
            onChangePlacement={handleChangePlacement}
            fileInputRef={fileInputRef}
            videoInputRef={videoInputRef}
            onTriggerUpload={handleTriggerImageUpload}
            onTriggerVideoUpload={handleTriggerVideoUpload}
            onFileChange={handleFileChange}
            onVideoFileChange={handleVideoFileChange}
            onOpenCropCurrent={handleOpenCropCurrent}
            onRemoveImage={handleRemoveImage}
            caption={caption}
            onChangeCaption={setCaption}
            selectedPlatforms={selectedPlatforms}
            onTogglePlatform={handleToggleTargetPlatform}
            showCustomCaptions={showCustomCaptions}
            onToggleCustomCaptions={setShowCustomCaptions}
            customCaptions={customCaptions}
            onChangeCustomCaption={handleCustomCaptionChange}
            onSubmit={handleSubmitPost}
            isSaving={isSaving}
            savingLabel={savingLabel}
          />
        </LayoutContainer>

        <LayoutContainer className="lg:col-span-5">
          <SocialPlatformPreview
            activePlatform={activePreviewPlatform}
            onSelectPlatform={setActivePreviewPlatform}
            selectedPlatforms={selectedPlatforms}
            channels={channels}
            imageUrl={imageUrl}
            mediaType={mediaType}
            placement={placement}
            articleUrl={articleUrl}
            previewCaptions={previewCaptions}
          />
        </LayoutContainer>
      </LayoutContainer>

      <SocialPostsHistoryTable
        posts={posts}
        onReusePost={handleLoadPostToEditor}
        onRequestDelete={setDeleteTarget}
      />

      {isCropModalOpen && cropImageSrc && (
        <CropModal
          isOpen={isCropModalOpen}
          imageSrc={cropImageSrc}
          onClose={() => setIsCropModalOpen(false)}
          onCropSave={handleCropSave}
          onUseOriginal={handleUseOriginal}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={texts.HISTORY.DELETE_MODAL_TITLE}
        description={texts.HISTORY.DELETE_MODAL_DESC}
        confirmText={texts.HISTORY.BTN_DELETE}
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDeletePost}
        onClose={() => setDeleteTarget(null)}
      />
    </LayoutContainer>
  );
};
