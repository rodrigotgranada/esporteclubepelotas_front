import type { SocialChannelItem, SocialPlatform } from '../../services/admin-social-media.service';
import type { NewsArticleData } from '../../services/admin-news.service';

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

export function sortArticlesByMostRecent(list: NewsArticleData[]): NewsArticleData[] {
  return [...list].sort((a, b) => {
    const aTime = new Date(a.publishedAt || a.createdAt || a.updatedAt || 0).getTime();
    const bTime = new Date(b.publishedAt || b.createdAt || b.updatedAt || 0).getTime();
    return bTime - aTime;
  });
}
