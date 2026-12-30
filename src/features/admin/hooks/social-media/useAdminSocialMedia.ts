'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { getUserRoleNames } from '../../constants/admin-rbac.constants';
import {
  adminSocialMediaService,
  SocialChannelItem,
  SocialMediaType,
  SocialPlatform,
  SocialPostItem,
} from '../../services/admin-social-media.service';
import { adminNewsService, NewsArticleData } from '../../services/admin-news.service';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../constants/admin-social-media.constants';
import {
  useTransactionalSave,
  isBlobUrl,
  stripBlobUrl,
  verifyUploadedUrl,
} from '@/shared/hooks';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { getSiteUrl, resolveMediaUrl, getApiErrorMessage } from '@/shared/utils';

export function buildPreviewCaptionForPlatform(
  platform: SocialPlatform,
  channel: SocialChannelItem | undefined,
  baseCaption: string,
  articleUrl: string,
  customCaption?: string,
): string {
  if (customCaption && customCaption.trim()) {
    return customCaption.trim();
  }
  const trimmedBase = baseCaption.trim();
  const cleanUrl = articleUrl.trim();
  const cta = channel?.bioLinkCta?.trim() || '';

  if (platform === 'FACEBOOK') {
    if (!trimmedBase && !cleanUrl) return '';
    if (cleanUrl && !trimmedBase.includes(cleanUrl)) {
      const parts = [trimmedBase, cta, cleanUrl].filter(Boolean);
      return parts.join('\n\n');
    }
    return trimmedBase;
  }

  if (!cleanUrl || !cta) {
    return trimmedBase;
  }
  if (!trimmedBase) {
    return cta;
  }
  if (trimmedBase.toLowerCase().includes(cta.toLowerCase())) {
    return trimmedBase;
  }
  return `${trimmedBase}\n\n${cta}`;
}

function sortArticlesByMostRecent(list: NewsArticleData[]): NewsArticleData[] {
  return [...list].sort((a, b) => {
    const aTime = new Date(a.publishedAt || a.createdAt || a.updatedAt || 0).getTime();
    const bTime = new Date(b.publishedAt || b.createdAt || b.updatedAt || 0).getTime();
    return bTime - aTime;
  });
}

export function useAdminSocialMedia() {
  const { user } = useAuthStore();
  const isOwner = useMemo(() => getUserRoleNames(user).includes('OWNER'), [user]);
  const [channels, setChannels] = useState<SocialChannelItem[]>([]);
  const [posts, setPosts] = useState<SocialPostItem[]>([]);
  const [recentArticles, setRecentArticles] = useState<NewsArticleData[]>([]);
  const [searchedArticles, setSearchedArticles] = useState<NewsArticleData[] | null>(null);
  const [selectedArticleSnapshot, setSelectedArticleSnapshot] = useState<NewsArticleData | null>(null);
  const [isSearchingArticles, setIsSearchingArticles] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingPlatform, setTogglingPlatform] = useState<SocialPlatform | null>(null);
  const [savingChannelPlatform, setSavingChannelPlatform] = useState<SocialPlatform | null>(null);

  // Composer state
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [newsTitle, setNewsTitle] = useState<string>('');
  const [articleUrl, setArticleUrl] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [mediaType, setMediaType] = useState<SocialMediaType>('IMAGE');
  const [pendingImageBlob, setPendingImageBlob] = useState<Blob | null>(null);
  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['FACEBOOK', 'INSTAGRAM']);
  const [customCaptions, setCustomCaptions] = useState<Partial<Record<SocialPlatform, string>>>({});
  const [showCustomCaptions, setShowCustomCaptions] = useState<boolean>(false);
  const [activePreviewPlatform, setActivePreviewPlatform] = useState<SocialPlatform>('FACEBOOK');

  // Crop modal state
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [originalSelectedFile, setOriginalSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<SocialPostItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { isSaving, savingLabel, runTransactionalSave } = useTransactionalSave({
    uploadingMedia: ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.BTN_UPLOADING_IMAGE,
    savingDb: ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.BTN_SAVING_POST,
  });

  const loadAll = useCallback(async () => {
    try {
      setIsLoading(true);
      const [channelsRes, postsRes, newsRes] = await Promise.all([
        adminSocialMediaService.getChannels(),
        adminSocialMediaService.getPosts(),
        adminNewsService.getNews({ page: 1, limit: 50, status: 'PUBLISHED' }),
      ]);
      setChannels(channelsRes);
      setPosts(postsRes);
      setRecentArticles(sortArticlesByMostRecent(newsRes?.data || []));

      const enabledList = channelsRes.filter((c) => c.enabled).map((c) => c.platform);
      setSelectedPlatforms((prev) => {
        const filtered = prev.filter((p) => enabledList.includes(p));
        return filtered.length > 0 ? filtered : enabledList;
      });
      if (enabledList.length > 0) {
        setActivePreviewPlatform((curr) => (enabledList.includes(curr) ? curr : enabledList[0]));
      }
    } catch (err) {
      console.error('Erro ao carregar módulo Redes Sociais:', err);
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS.LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useRealtimeEvents('social-media', () => {
    loadAll();
  });

  useEffect(() => {
    return () => {
      if (imageUrl && isBlobUrl(imageUrl)) {
        URL.revokeObjectURL(imageUrl);
      }
      if (cropImageSrc && isBlobUrl(cropImageSrc)) {
        URL.revokeObjectURL(cropImageSrc);
      }
    };
  }, [imageUrl, cropImageSrc]);

  const channelsByPlatform = useMemo(() => {
    const map: Partial<Record<SocialPlatform, SocialChannelItem>> = {};
    channels.forEach((c) => {
      map[c.platform] = c;
    });
    return map;
  }, [channels]);

  const enabledChannels = useMemo(
    () => channels.filter((c) => c.enabled),
    [channels],
  );

  const handleToggleChannel = async (platform: SocialPlatform) => {
    try {
      setTogglingPlatform(platform);
      const updated = await adminSocialMediaService.toggleChannel(platform);
      setChannels((prev) => prev.map((c) => (c.platform === platform ? updated : c)));
      setSelectedPlatforms((prev) => {
        if (!updated.enabled) {
          return prev.filter((p) => p !== platform);
        }
        return prev.includes(platform) ? prev : [...prev, platform];
      });
      toast.success(ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS.TOGGLE_SUCCESS);
    } catch (err) {
      toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS.LOAD_ERROR));
    } finally {
      setTogglingPlatform(null);
    }
  };

  const handleUpdateChannelMeta = async (
    platform: SocialPlatform,
    accountHandle: string,
    bioLinkCta: string,
  ) => {
    try {
      setSavingChannelPlatform(platform);
      const updated = await adminSocialMediaService.updateChannel(platform, {
        accountHandle,
        bioLinkCta,
      });
      setChannels((prev) => prev.map((c) => (c.platform === platform ? updated : c)));
      toast.success(ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS.SAVE_SUCCESS);
    } catch (err) {
      toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS.LOAD_ERROR));
    } finally {
      setSavingChannelPlatform(null);
    }
  };

  const publishedArticles = useMemo(() => {
    const base = searchedArticles ?? recentArticles;
    const sorted = sortArticlesByMostRecent(base);
    if (!selectedArticleSnapshot) return sorted;
    const snapId = selectedArticleSnapshot.id || selectedArticleSnapshot._id;
    const exists = sorted.some((a) => (a.id || a._id) === snapId);
    return exists ? sorted : [selectedArticleSnapshot, ...sorted];
  }, [searchedArticles, recentArticles, selectedArticleSnapshot]);

  const handleArticleSearchChange = useCallback((query: string) => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchedArticles(null);
      setIsSearchingArticles(false);
      return;
    }
    setIsSearchingArticles(true);
    searchDebounceRef.current = setTimeout(async () => {
      try {
        const res = await adminNewsService.getNews({
          page: 1,
          limit: 50,
          status: 'PUBLISHED',
          search: trimmed,
        });
        setSearchedArticles(sortArticlesByMostRecent(res?.data || []));
      } catch (err) {
        console.error('Erro ao buscar matérias:', err);
      } finally {
        setIsSearchingArticles(false);
      }
    }, 250);
  }, []);

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const handleSelectNewsArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    if (!articleId) {
      setNewsTitle('');
      setSelectedArticleSnapshot(null);
      return;
    }
    const found = publishedArticles.find((a) => (a.id || a._id) === articleId);
    if (!found) return;
    setSelectedArticleSnapshot(found);

    const siteUrl = getSiteUrl();
    const targetUrl = found.slug ? `${siteUrl}/noticias/${found.slug}` : siteUrl;
    const summaryText = found.summary?.trim() || found.subtitle?.trim() || '';
    const composedCaption = summaryText ? `${found.title.trim()}\n\n${summaryText}` : found.title.trim();

    if (imageUrl && isBlobUrl(imageUrl)) {
      URL.revokeObjectURL(imageUrl);
    }
    setPendingImageBlob(null);
    setPendingVideoFile(null);
    setMediaType('IMAGE');
    setNewsTitle(found.title || '');
    setArticleUrl(targetUrl);
    setCaption(composedCaption);
    setImageUrl(found.coverImage || '');
  };

  const handleTriggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleTriggerVideoUpload = () => {
    videoInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (cropImageSrc && isBlobUrl(cropImageSrc)) {
      URL.revokeObjectURL(cropImageSrc);
    }
    const blobSrc = URL.createObjectURL(file);
    setOriginalSelectedFile(file);
    setCropImageSrc(blobSrc);
    setIsCropModalOpen(true);
    e.target.value = '';
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = 50 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VIDEO_TOO_LARGE);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isAllowedExt =
      lowerName.endsWith('.mp4') || lowerName.endsWith('.mov') || lowerName.endsWith('.webm');
    const isAllowedMime =
      file.type === 'video/mp4' || file.type === 'video/quicktime' || file.type === 'video/webm';
    if (!isAllowedExt && !isAllowedMime) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VIDEO_INVALID_FORMAT);
      return;
    }

    if (imageUrl && isBlobUrl(imageUrl)) {
      URL.revokeObjectURL(imageUrl);
    }
    setPendingImageBlob(null);
    setPendingVideoFile(file);
    setMediaType('VIDEO');
    setImageUrl(URL.createObjectURL(file));
  };

  const handleOpenCropCurrent = () => {
    if (!imageUrl || mediaType !== 'IMAGE') return;
    const resolved = isBlobUrl(imageUrl) ? imageUrl : resolveMediaUrl(imageUrl);
    setOriginalSelectedFile(null);
    setCropImageSrc(resolved);
    setIsCropModalOpen(true);
  };

  const handleCropSave = (croppedBlob: Blob) => {
    if (imageUrl && isBlobUrl(imageUrl)) {
      URL.revokeObjectURL(imageUrl);
    }
    const previewBlobUrl = URL.createObjectURL(croppedBlob);
    setPendingVideoFile(null);
    setPendingImageBlob(croppedBlob);
    setMediaType('IMAGE');
    setImageUrl(previewBlobUrl);
    setIsCropModalOpen(false);
  };

  const handleUseOriginal = () => {
    if (cropImageSrc && originalSelectedFile) {
      if (imageUrl && isBlobUrl(imageUrl)) {
        URL.revokeObjectURL(imageUrl);
      }
      setPendingVideoFile(null);
      setPendingImageBlob(originalSelectedFile);
      setMediaType('IMAGE');
      setImageUrl(URL.createObjectURL(originalSelectedFile));
      setIsCropModalOpen(false);
    } else {
      setIsCropModalOpen(false);
    }
  };

  const handleRemoveImage = () => {
    if (imageUrl && isBlobUrl(imageUrl)) {
      URL.revokeObjectURL(imageUrl);
    }
    setPendingImageBlob(null);
    setPendingVideoFile(null);
    setMediaType('IMAGE');
    setImageUrl('');
  };

  const handleToggleTargetPlatform = (platform: SocialPlatform) => {
    const ch = channelsByPlatform[platform];
    if (!ch?.enabled) return;

    setSelectedPlatforms((prev) => {
      const exists = prev.includes(platform);
      const next = exists ? prev.filter((p) => p !== platform) : [...prev, platform];
      if (!exists) {
        setActivePreviewPlatform(platform);
      } else if (activePreviewPlatform === platform && next.length > 0) {
        setActivePreviewPlatform(next[0]);
      }
      return next;
    });
  };

  const handleCustomCaptionChange = (platform: SocialPlatform, value: string) => {
    setCustomCaptions((prev) => ({
      ...prev,
      [platform]: value,
    }));
  };

  const handleSubmitPost = async () => {
    if (selectedPlatforms.length === 0) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VALIDATION_MISSING_PLATFORM);
      return;
    }
    if (!imageUrl.trim()) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VALIDATION_MISSING_IMAGE);
      return;
    }
    const trimmedUrl = articleUrl.trim();
    if (trimmedUrl && !/^https?:\/\/.+/i.test(trimmedUrl)) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VALIDATION_MISSING_URL);
      return;
    }
    if (!caption.trim()) {
      toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.VALIDATION_MISSING_CAPTION);
      return;
    }

    const pendingMedia = pendingVideoFile || pendingImageBlob;
    await runTransactionalSave<string | undefined, SocialPostItem>({
      hasPendingMedia: Boolean(pendingMedia),
      uploadMedia: async () => {
        const uploadedUrl = await adminSocialMediaService.uploadImage(pendingMedia!);
        return verifyUploadedUrl(uploadedUrl);
      },
      saveToDb: async (uploadedUrl) => {
        const finalImageUrl = uploadedUrl || stripBlobUrl(imageUrl, '');
        const cleanOverrides: Partial<Record<SocialPlatform, string>> = {};
        if (showCustomCaptions) {
          selectedPlatforms.forEach((p) => {
            const val = customCaptions[p]?.trim();
            if (val) cleanOverrides[p] = val;
          });
        }
        return adminSocialMediaService.createPost({
          newsArticleId: selectedArticleId || null,
          newsTitle: newsTitle || null,
          articleUrl: articleUrl.trim() || null,
          imageUrl: finalImageUrl,
          mediaType,
          caption: caption.trim(),
          platforms: selectedPlatforms,
          customCaptions: cleanOverrides,
        });
      },
      onConfirmed: (created) => {
        const failedTargets = (created.targets || []).filter((t) => t.targetStatus === 'FAILED');
        const publishedTargets = (created.targets || []).filter(
          (t) => t.targetStatus === 'PUBLISHED',
        );

        if (failedTargets.length > 0 && failedTargets.length === (created.targets || []).length) {
          toast.error(
            failedTargets[0]?.errorMessage || ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_ERROR,
          );
        } else if (failedTargets.length > 0) {
          toast.error(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_PARTIAL_ERROR);
        } else if (publishedTargets.length > 0) {
          toast.success(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_LIVE_SUCCESS);
        } else {
          toast.success(ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_SUCCESS);
        }

        setPosts((prev) => [created, ...prev]);
        setPendingImageBlob(null);
        setPendingVideoFile(null);
        setMediaType(created.mediaType || mediaType);
        setImageUrl(created.imageUrl);
      },
      onError: (err) => {
        toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_ERROR));
      },
    });
  };

  const handleLoadPostToEditor = (post: SocialPostItem) => {
    if (imageUrl && isBlobUrl(imageUrl)) {
      URL.revokeObjectURL(imageUrl);
    }
    setPendingImageBlob(null);
    setPendingVideoFile(null);
    setSelectedArticleId(post.newsArticleId || '');
    setNewsTitle(post.newsTitle || '');
    setArticleUrl(post.articleUrl || '');
    setMediaType(post.mediaType || 'IMAGE');
    setImageUrl(post.imageUrl);
    setCaption(post.caption);
    const activeTargetPlatforms = post.targets
      .map((t) => t.platform)
      .filter((p) => channelsByPlatform[p]?.enabled);
    if (activeTargetPlatforms.length > 0) {
      setSelectedPlatforms(activeTargetPlatforms);
      setActivePreviewPlatform(activeTargetPlatforms[0]);
    }
  };

  const handleConfirmDeletePost = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await adminSocialMediaService.deletePost(deleteTarget.id);
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success(ADMIN_SOCIAL_MEDIA_TEXTS.HISTORY.DELETE_SUCCESS);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_TEXTS.COMPOSER.POST_ERROR));
    } finally {
      setIsDeleting(false);
    }
  };

  const previewCaptions = useMemo(() => {
    const result: Record<SocialPlatform, string> = {
      FACEBOOK: buildPreviewCaptionForPlatform(
        'FACEBOOK',
        channelsByPlatform.FACEBOOK,
        caption,
        articleUrl,
        showCustomCaptions ? customCaptions.FACEBOOK : undefined,
      ),
      INSTAGRAM: buildPreviewCaptionForPlatform(
        'INSTAGRAM',
        channelsByPlatform.INSTAGRAM,
        caption,
        articleUrl,
        showCustomCaptions ? customCaptions.INSTAGRAM : undefined,
      ),
      TIKTOK: buildPreviewCaptionForPlatform(
        'TIKTOK',
        channelsByPlatform.TIKTOK,
        caption,
        articleUrl,
        showCustomCaptions ? customCaptions.TIKTOK : undefined,
      ),
    };
    return result;
  }, [channelsByPlatform, caption, articleUrl, showCustomCaptions, customCaptions]);

  return {
    isOwner,
    channels,
    enabledChannels,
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
    handleCustomCaptionChange,
    handleSubmitPost,
    handleLoadPostToEditor,
    handleConfirmDeletePost,
  };
}
