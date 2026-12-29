import { api } from '@/services/api';
import { uploadMedia } from '@/shared/services/media-upload.service';

export type SocialPlatform = 'FACEBOOK' | 'INSTAGRAM' | 'TIKTOK';
export type SocialPublishMode = 'PREVIEW' | 'LIVE';
export type SocialTargetStatus = 'SIMULATED' | 'READY' | 'PUBLISHED' | 'FAILED';

export interface SocialChannelItem {
  id: string;
  platform: SocialPlatform;
  displayName: string;
  enabled: boolean;
  publishMode: SocialPublishMode;
  accountHandle?: string | null;
  bioLinkCta?: string | null;
  connected: boolean;
  updatedAt?: string;
}

export interface SocialPostTargetItem {
  id: string;
  platform: SocialPlatform;
  channelEnabledSnapshot: boolean;
  customCaption: string;
  targetStatus: SocialTargetStatus;
  externalPostId?: string | null;
  externalPostUrl?: string | null;
  errorMessage?: string | null;
  publishedAt?: string | null;
}

export interface SocialPostItem {
  id: string;
  newsArticleId?: string | null;
  newsTitle?: string | null;
  articleUrl: string;
  imageUrl: string;
  caption: string;
  createdByName?: string | null;
  targets: SocialPostTargetItem[];
  createdAt: string;
}

export interface CreateSocialPostPayload {
  newsArticleId?: string | null;
  newsTitle?: string | null;
  articleUrl: string;
  imageUrl: string;
  caption: string;
  platforms: SocialPlatform[];
  customCaptions?: Partial<Record<SocialPlatform, string>>;
}

export interface UpdateSocialChannelPayload {
  enabled?: boolean;
  accountHandle?: string;
  bioLinkCta?: string;
}

export const adminSocialMediaService = {
  getChannels: async (): Promise<SocialChannelItem[]> => {
    const { data } = await api.get<SocialChannelItem[]>('/admin/social-media/channels');
    return data || [];
  },

  toggleChannel: async (platform: SocialPlatform): Promise<SocialChannelItem> => {
    const { data } = await api.patch<SocialChannelItem>(
      `/admin/social-media/channels/${platform}/toggle`,
    );
    return data;
  },

  updateChannel: async (
    platform: SocialPlatform,
    payload: UpdateSocialChannelPayload,
  ): Promise<SocialChannelItem> => {
    const { data } = await api.put<SocialChannelItem>(
      `/admin/social-media/channels/${platform}`,
      payload,
    );
    return data;
  },

  uploadImage: async (file: File | Blob): Promise<string> => {
    const res = await uploadMedia(file, {
      endpoint: '/admin/social-media/upload-image',
      folder: 'social-media',
      prefix: 'social-post',
    });
    return res.url;
  },

  getPosts: async (): Promise<SocialPostItem[]> => {
    const { data } = await api.get<SocialPostItem[]>('/admin/social-media/posts');
    return data || [];
  },

  createPost: async (payload: CreateSocialPostPayload): Promise<SocialPostItem> => {
    const { data } = await api.post<SocialPostItem>('/admin/social-media/posts', payload);
    return data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/admin/social-media/posts/${id}`);
  },
};
