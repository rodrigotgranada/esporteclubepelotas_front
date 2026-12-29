'use client';

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  adminSocialMediaService,
  SocialChannelCredentialsItem,
  SocialCredentialValidationResult,
  SocialPlatform,
  SocialPublishMode,
  UpdateSocialChannelCredentialsPayload,
} from '../../services/admin-social-media.service';
import {
  ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS,
  SOCIAL_PLATFORM_CONFIG_META,
} from '../../constants/admin-social-media-config.constants';
import { getApiErrorMessage, getSiteUrl } from '@/shared/utils';

export interface SocialChannelFormDraft {
  enabled: boolean;
  publishMode: SocialPublishMode;
  displayName: string;
  accountHandle: string;
  bioLinkCta: string;
  appId: string;
  appSecret: string;
  clearAppSecret: boolean;
  externalAccountId: string;
  accessToken: string;
  clearAccessToken: boolean;
  refreshToken: string;
  clearRefreshToken: boolean;
  apiVersion: string;
  redirectUri: string;
  defaultPrivacyLevel: string;
}

function buildDraftFromItem(item: SocialChannelCredentialsItem): SocialChannelFormDraft {
  const meta = SOCIAL_PLATFORM_CONFIG_META[item.platform];
  return {
    enabled: item.enabled,
    publishMode: item.publishMode || 'PREVIEW',
    displayName: item.displayName || '',
    accountHandle: item.accountHandle || '',
    bioLinkCta: item.bioLinkCta || '',
    appId: item.appId || '',
    appSecret: '',
    clearAppSecret: false,
    externalAccountId: item.externalAccountId || '',
    accessToken: '',
    clearAccessToken: false,
    refreshToken: '',
    clearRefreshToken: false,
    apiVersion: item.apiVersion || meta.DEFAULT_API_VERSION,
    redirectUri: item.redirectUri || `${getSiteUrl()}${meta.DEFAULT_CALLBACK_PATH}`,
    defaultPrivacyLevel:
      item.defaultPrivacyLevel || (item.platform === 'TIKTOK' ? 'SELF_ONLY' : ''),
  };
}

export const useSocialMediaConfig = () => {
  const [channels, setChannels] = useState<SocialChannelCredentialsItem[]>([]);
  const [drafts, setDrafts] = useState<Partial<Record<SocialPlatform, SocialChannelFormDraft>>>({});
  const [activePlatform, setActivePlatform] = useState<SocialPlatform>('FACEBOOK');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] =
    useState<SocialCredentialValidationResult | null>(null);

  const syncQueryPlatform = useCallback(() => {
    if (typeof window === 'undefined') return;
    const raw = new URLSearchParams(window.location.search).get('network')?.toUpperCase();
    if (raw === 'FACEBOOK' || raw === 'INSTAGRAM' || raw === 'TIKTOK') {
      setActivePlatform(raw);
    }
  }, []);

  const loadCredentials = useCallback(async () => {
    try {
      setIsLoading(true);
      const list = await adminSocialMediaService.getChannelCredentials();
      setChannels(list);
      const nextDrafts: Partial<Record<SocialPlatform, SocialChannelFormDraft>> = {};
      list.forEach((item) => {
        nextDrafts[item.platform] = buildDraftFromItem(item);
      });
      setDrafts(nextDrafts);
    } catch (err) {
      console.error('Erro ao carregar credenciais das redes sociais:', err);
      toast.error(ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS.LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncQueryPlatform();
    loadCredentials();
  }, [syncQueryPlatform, loadCredentials]);

  const activeChannel = channels.find((c) => c.platform === activePlatform) || null;
  const activeDraft = drafts[activePlatform] || null;

  const handleSelectPlatform = (platform: SocialPlatform) => {
    setActivePlatform(platform);
    setValidationResult(null);
  };

  const updateDraftField = <K extends keyof SocialChannelFormDraft>(
    field: K,
    value: SocialChannelFormDraft[K],
  ) => {
    setDrafts((prev) => {
      const current = prev[activePlatform];
      if (!current) return prev;
      const next: SocialChannelFormDraft = { ...current, [field]: value };
      if (field === 'appSecret' && typeof value === 'string' && value.length > 0) {
        next.clearAppSecret = false;
      }
      if (field === 'accessToken' && typeof value === 'string' && value.length > 0) {
        next.clearAccessToken = false;
      }
      if (field === 'refreshToken' && typeof value === 'string' && value.length > 0) {
        next.clearRefreshToken = false;
      }
      return { ...prev, [activePlatform]: next };
    });
  };

  const handleClearSecretFlag = (flag: 'clearAppSecret' | 'clearAccessToken' | 'clearRefreshToken') => {
    setDrafts((prev) => {
      const current = prev[activePlatform];
      if (!current) return prev;
      const next = { ...current, [flag]: true };
      if (flag === 'clearAppSecret') next.appSecret = '';
      if (flag === 'clearAccessToken') next.accessToken = '';
      if (flag === 'clearRefreshToken') next.refreshToken = '';
      return { ...prev, [activePlatform]: next };
    });
  };

  const handleFillSuggestedRedirectUri = () => {
    const meta = SOCIAL_PLATFORM_CONFIG_META[activePlatform];
    updateDraftField('redirectUri', `${getSiteUrl()}${meta.DEFAULT_CALLBACK_PATH}`);
  };

  const handleCopyMetaAppFromFacebook = () => {
    const fbDraft = drafts.FACEBOOK;
    if (!fbDraft || (!fbDraft.appId.trim() && !fbDraft.apiVersion.trim())) {
      return;
    }
    setDrafts((prev) => {
      const current = prev[activePlatform];
      if (!current) return prev;
      return {
        ...prev,
        [activePlatform]: {
          ...current,
          appId: fbDraft.appId || current.appId,
          apiVersion: fbDraft.apiVersion || current.apiVersion,
        },
      };
    });
    toast.success(ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS.COPY_META_SUCCESS);
  };

  const handleSaveChannel = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeDraft || isSaving) return;

    const payload: UpdateSocialChannelCredentialsPayload = {
      enabled: activeDraft.enabled,
      publishMode: activeDraft.publishMode,
      displayName: activeDraft.displayName,
      accountHandle: activeDraft.accountHandle,
      bioLinkCta: activeDraft.bioLinkCta,
      appId: activeDraft.appId,
      appSecret: activeDraft.appSecret || undefined,
      clearAppSecret: activeDraft.clearAppSecret,
      externalAccountId: activeDraft.externalAccountId,
      accessToken: activeDraft.accessToken || undefined,
      clearAccessToken: activeDraft.clearAccessToken,
      refreshToken: activeDraft.refreshToken || undefined,
      clearRefreshToken: activeDraft.clearRefreshToken,
      apiVersion: activeDraft.apiVersion,
      redirectUri: activeDraft.redirectUri,
      defaultPrivacyLevel: activeDraft.defaultPrivacyLevel || undefined,
    };

    try {
      setIsSaving(true);
      setValidationResult(null);
      const updated = await adminSocialMediaService.updateChannelCredentials(
        activePlatform,
        payload,
      );
      setChannels((prev) =>
        prev.map((item) => (item.platform === activePlatform ? updated : item)),
      );
      setDrafts((prev) => ({
        ...prev,
        [activePlatform]: buildDraftFromItem(updated),
      }));
      toast.success(ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS.SAVE_SUCCESS);
    } catch (err) {
      toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS.SAVE_ERROR));
    } finally {
      setIsSaving(false);
    }
  };

  const handleValidateChannel = async () => {
    if (isValidating) return;
    try {
      setIsValidating(true);
      const result = await adminSocialMediaService.validateChannelCredentials(activePlatform);
      setValidationResult(result);
      if (result.valid) {
        toast.success(result.message);
        await loadCredentials();
      } else {
        toast.error(result.message);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS.VALIDATE_ERROR));
    } finally {
      setIsValidating(false);
    }
  };

  return {
    channels,
    activePlatform,
    activeChannel,
    activeDraft,
    facebookAppId: drafts.FACEBOOK?.appId || '',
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
  };
};
