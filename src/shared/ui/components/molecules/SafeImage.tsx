'use client';

import React, { useState, useEffect } from 'react';
import Image, { ImageProps } from 'next/image';
import { resolveMediaUrl } from '@/shared/utils/media-url.utils';

export interface SafeImageProps extends Omit<ImageProps, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export const DEFAULT_NEWS_COVER = '/images/default-news-cover.svg';
export const DEFAULT_IDOL_COVER = '/images/default-idol-cover.svg';

const SYNTHETIC_UNSPLASH_REGEX = /^https?:\/\/images\.unsplash\.com\/photo-\d+(\?|$)/i;
const KNOWN_DEAD_IMAGE_TOKENS = ['photo-1508098682722', 'photo-1517649763962'];

const CONFIGURED_IMAGE_HOSTS: ReadonlyArray<(hostname: string, protocol: string, port: string) => boolean> = [
  (h, p) => p === 'https:' && (h === 'esporteclubepelotas.com.br' || h.endsWith('.esporteclubepelotas.com.br')),
  (h, p) => p === 'https:' && (h === 'ecpelotas.com.br' || h.endsWith('.ecpelotas.com.br')),
  (h, p, port) => p === 'http:' && h === 'localhost' && port === '7998',
  (h, p) => p === 'https:' && h === 'storage.googleapis.com',
  (h, p) => p === 'https:' && h === 'firebasestorage.googleapis.com',
  (h, p) => p === 'https:' && h.endsWith('.firebasestorage.app'),
  (h, p) => p === 'https:' && h.endsWith('.googleusercontent.com'),
  (h, p) => p === 'https:' && (h === 's3.amazonaws.com' || h.endsWith('.amazonaws.com')),
  (h, p) => p === 'https:' && h === 'images.unsplash.com',
  (h, p) => p === 'https:' && h === 'upload.wikimedia.org',
];

function isConfiguredNextImageHost(url: string): boolean {
  try {
    const parsed = new URL(url);
    return CONFIGURED_IMAGE_HOSTS.some((matcher) =>
      matcher(parsed.hostname.toLowerCase(), parsed.protocol.toLowerCase(), parsed.port),
    );
  } catch {
    return false;
  }
}

export function isUnoptimizedImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = resolveMediaUrl(url);
  if (!trimmed) return false;
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    /\/uploads\//i.test(trimmed) ||
    /\.svg(\?|$)/i.test(trimmed)
  ) {
    return true;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return !isConfiguredNextImageHost(trimmed);
  }

  return false;
}

function resolveUsableImageSrc(url?: string | null): string | null {
  const resolved = resolveMediaUrl(url);
  if (!resolved) return null;
  if (SYNTHETIC_UNSPLASH_REGEX.test(resolved)) return null;
  if (KNOWN_DEAD_IMAGE_TOKENS.some((token) => resolved.includes(token))) return null;
  return resolved;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = DEFAULT_NEWS_COVER,
  alt = '',
  className = '',
  unoptimized,
  loading = 'eager',
  ...props
}) => {
  const normalizedFallback = resolveMediaUrl(fallbackSrc) || DEFAULT_NEWS_COVER;
  const usableSrc = resolveUsableImageSrc(src);
  const initialSrc = usableSrc || normalizedFallback;
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);
  const [hasFailed, setHasFailed] = useState<boolean>(!usableSrc);

  useEffect(() => {
    const nextUsable = resolveUsableImageSrc(src);
    if (nextUsable) {
      setCurrentSrc(nextUsable);
      setHasFailed(false);
    } else {
      setCurrentSrc(normalizedFallback);
      setHasFailed(true);
    }
  }, [src, normalizedFallback]);

  return (
    <Image
      {...props}
      key={currentSrc}
      src={currentSrc}
      alt={alt}
      sizes={props.sizes || (props.fill ? '100vw' : undefined)}
      loading={props.priority ? undefined : loading}
      className={className}
      unoptimized={unoptimized ?? (isUnoptimizedImageUrl(currentSrc) || hasFailed)}
      onError={() => {
        if (!hasFailed && currentSrc !== normalizedFallback) {
          setHasFailed(true);
          setCurrentSrc(normalizedFallback);
        }
      }}
    />
  );
};
