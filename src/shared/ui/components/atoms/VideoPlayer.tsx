'use client';

import React from 'react';

export interface VideoPlayerProps {
  src: string;
  className?: string;
  controls?: boolean;
  muted?: boolean;
  loop?: boolean;
  playsInline?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  ariaLabel?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  className = 'w-full h-full object-contain',
  controls = true,
  muted = false,
  loop = false,
  playsInline = true,
  preload = 'metadata',
  ariaLabel,
}) => {
  return (
    <video
      src={src}
      controls={controls}
      muted={muted}
      loop={loop}
      playsInline={playsInline}
      preload={preload}
      aria-label={ariaLabel}
      className={className}
    />
  );
};
