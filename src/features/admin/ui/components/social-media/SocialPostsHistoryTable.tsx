'use client';

import React from 'react';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  SafeImage,
  IconButton,
  isUnoptimizedImageUrl,
} from '@/shared/ui/components';
import { CopyCheck, Trash2, ExternalLink, Film } from 'lucide-react';
import { SocialPostItem, SocialTargetStatus } from '../../../services/admin-social-media.service';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../../constants/admin-social-media.constants';
import { resolveMediaUrl } from '@/shared/utils';

interface SocialPostsHistoryTableProps {
  posts: SocialPostItem[];
  onReusePost: (post: SocialPostItem) => void;
  onRequestDelete: (post: SocialPostItem) => void;
}

function getStatusLabel(status: SocialTargetStatus): string {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.HISTORY;
  if (status === 'PUBLISHED') return texts.STATUS_PUBLISHED;
  if (status === 'READY') return texts.STATUS_READY;
  if (status === 'FAILED') return texts.STATUS_FAILED;
  return texts.STATUS_SIMULATED;
}

function formatDateTimePtBr(iso: string): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const SocialPostsHistoryTable: React.FC<SocialPostsHistoryTableProps> = ({
  posts,
  onReusePost,
  onRequestDelete,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.HISTORY;

  return (
    <LayoutContainer className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <Title level="h2" className="text-base font-bold text-text-primary">
        {texts.SECTION_TITLE}
      </Title>

      {posts.length === 0 ? (
        <LayoutContainer className="rounded-xl border border-border bg-background/40 p-8 text-center">
          <Text className="text-sm text-text-secondary">{texts.EMPTY}</Text>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="overflow-x-auto rounded-xl border border-border">
          <Table className="min-w-[780px] w-full">
            <TableHeader>
              <TableRow>
                <TableHead>{texts.COL_DATE}</TableHead>
                <TableHead>{texts.COL_ART}</TableHead>
                <TableHead>{texts.COL_PLATFORMS}</TableHead>
                <TableHead>{texts.COL_LINK}</TableHead>
                <TableHead className="text-right">{texts.COL_ACTIONS}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => {
                const resolvedImg = resolveMediaUrl(post.imageUrl);
                return (
                  <TableRow key={post.id}>
                    <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                      {formatDateTimePtBr(post.createdAt)}
                    </TableCell>
                    <TableCell>
                      <LayoutContainer className="flex items-center gap-3">
                        <LayoutContainer className="relative w-12 h-12 rounded-lg border border-border bg-[#071126] overflow-hidden shrink-0 flex items-center justify-center">
                          {post.mediaType === 'VIDEO' ? (
                            <Film className="w-5 h-5 text-primary" />
                          ) : (
                            <SafeImage
                              src={resolvedImg}
                              alt={post.newsTitle || post.caption}
                              fill
                              sizes="48px"
                              className="object-cover"
                              unoptimized={isUnoptimizedImageUrl(resolvedImg)}
                            />
                          )}
                        </LayoutContainer>
                        <LayoutContainer className="flex flex-col max-w-xs">
                          <LayoutContainer className="flex flex-wrap items-center gap-1.5">
                            {post.placement === 'STORY' && (
                              <Badge variant="default" size="sm">
                                {texts.BADGE_STORY}
                              </Badge>
                            )}
                            {post.mediaType === 'VIDEO' && (
                              <Badge variant="primary" size="sm">
                                {texts.BADGE_VIDEO}
                              </Badge>
                            )}
                            <Text className="text-xs font-bold text-text-primary line-clamp-1">
                              {post.newsTitle || post.caption || texts.BADGE_STORY}
                            </Text>
                          </LayoutContainer>
                          <Text className="text-[11px] text-text-secondary line-clamp-1">
                            {post.caption}
                          </Text>
                        </LayoutContainer>
                      </LayoutContainer>
                    </TableCell>
                    <TableCell>
                      <LayoutContainer className="flex flex-col gap-1.5">
                        <LayoutContainer className="flex flex-wrap items-center gap-1.5">
                          {post.targets.map((target) => (
                            <LayoutContainer key={target.id} className="inline-flex items-center gap-1">
                              <Badge
                                variant={
                                  target.targetStatus === 'PUBLISHED'
                                    ? 'success'
                                    : target.targetStatus === 'FAILED'
                                      ? 'warning'
                                      : 'primary'
                                }
                                size="sm"
                              >
                                {target.platform} · {getStatusLabel(target.targetStatus)}
                              </Badge>
                              {target.externalPostUrl && (
                                <a
                                  href={target.externalPostUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary hover:underline"
                                >
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                  <Text as="span">{texts.BTN_OPEN_LIVE_POST}</Text>
                                </a>
                              )}
                            </LayoutContainer>
                          ))}
                        </LayoutContainer>
                        {post.targets
                          .filter((t) => Boolean(t.errorMessage))
                          .map((t) => (
                            <Text key={`err-${t.id}`} className="text-[11px] text-[#ea580c]">
                              {`${t.platform}: ${t.errorMessage}`}
                            </Text>
                          ))}
                      </LayoutContainer>
                    </TableCell>
                    <TableCell>
                      {post.articleUrl ? (
                        <a
                          href={post.articleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline max-w-[200px] truncate"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <Text as="span" className="truncate">{post.articleUrl}</Text>
                        </a>
                      ) : (
                        <Text className="text-xs text-text-secondary">{texts.NO_LINK}</Text>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <LayoutContainer className="inline-flex items-center gap-1">
                        <IconButton
                          icon={<CopyCheck size={16} />}
                          variant="ghost"
                          size="sm"
                          onClick={() => onReusePost(post)}
                          title={texts.BTN_REUSE}
                          aria-label={texts.BTN_REUSE}
                        />
                        <IconButton
                          icon={<Trash2 size={16} />}
                          variant="ghost"
                          size="sm"
                          onClick={() => onRequestDelete(post)}
                          title={texts.BTN_DELETE}
                          aria-label={texts.BTN_DELETE}
                          className="text-text-secondary hover:text-[#ea580c]"
                        />
                      </LayoutContainer>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
