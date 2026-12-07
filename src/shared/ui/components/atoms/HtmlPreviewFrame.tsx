import React from 'react';

export interface HtmlPreviewFrameProps {
  title: string;
  html: string;
  viewport?: 'DESKTOP' | 'MOBILE';
  className?: string;
}

export const HtmlPreviewFrame: React.FC<HtmlPreviewFrameProps> = ({
  title,
  html,
  viewport = 'DESKTOP',
  className = '',
}) => {
  const widthClass = viewport === 'MOBILE' ? 'w-[375px] max-w-full' : 'w-full';

  return (
    <iframe
      title={title}
      srcDoc={html}
      sandbox=""
      className={`${widthClass} h-[580px] rounded-xl border border-border bg-[#ffffff] shadow-sm transition-all duration-200 mx-auto block ${className}`}
    />
  );
};
