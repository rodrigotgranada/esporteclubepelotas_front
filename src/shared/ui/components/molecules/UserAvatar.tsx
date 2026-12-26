'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { resolveMediaUrl } from '@/shared/utils/media-url.utils';
import { isUnoptimizedImageUrl } from './SafeImage';

export interface UserAvatarProps {
  src?: string | null;
  alt: string;
  fallbackInitials?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * Renderiza o avatar do usuário com resolução segura de URL (`/uploads/` e hosts externos)
 * e fallback automático para iniciais caso a imagem falhe ao carregar.
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  alt,
  fallbackInitials = 'U',
  sizes = '40px',
  priority = false,
  className = '',
  imgClassName = 'object-cover',
  onLoad,
  onError,
}) => {
  const resolvedSrc = resolveMediaUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || hasError) {
    return (
      <span
        aria-label={alt}
        className={`w-full h-full flex items-center justify-center select-none ${className}`}
      >
        {fallbackInitials.trim().slice(0, 2).toUpperCase() || 'U'}
      </span>
    );
  }

  return (
    <Image
      key={resolvedSrc}
      src={resolvedSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={isUnoptimizedImageUrl(resolvedSrc)}
      className={imgClassName}
      onLoad={onLoad}
      onError={() => {
        setHasError(true);
        onError?.();
      }}
    />
  );
};
