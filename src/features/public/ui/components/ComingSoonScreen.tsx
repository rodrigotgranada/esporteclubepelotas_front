'use client';

import React from 'react';
import {
  LayoutContainer,
  SafeImage,
  isUnoptimizedImageUrl,
} from '@/shared/ui/components';
import { resolveMediaUrl } from '@/shared/utils';

interface ComingSoonScreenProps {
  imageUrl?: string | null;
  clubName?: string | null;
}

export const ComingSoonScreen: React.FC<ComingSoonScreenProps> = ({
  imageUrl,
  clubName,
}) => {
  const resolvedSrc = resolveMediaUrl(imageUrl) || '/images/pelotas-logo.png';
  const altText = clubName?.trim() || 'Esporte Clube Pelotas';

  return (
    <LayoutContainer
      as="main"
      className="min-h-screen w-full bg-[#071126] flex items-center justify-center relative overflow-hidden p-4 sm:p-6"
    >
      <LayoutContainer className="relative w-full h-[calc(100vh-2rem)] sm:h-[calc(100vh-3rem)] max-w-6xl">
        <SafeImage
          src={resolvedSrc}
          alt={altText}
          fill
          priority
          sizes="100vw"
          className="object-contain"
          fallbackSrc="/images/pelotas-logo.png"
          unoptimized={isUnoptimizedImageUrl(resolvedSrc)}
        />
      </LayoutContainer>
    </LayoutContainer>
  );
};
