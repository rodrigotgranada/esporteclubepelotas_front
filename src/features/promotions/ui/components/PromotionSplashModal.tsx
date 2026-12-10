'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, Sparkles, ArrowRight } from 'lucide-react';
import {
  Modal,
  LayoutContainer,
  SafeImage,
  Title,
  Button,
  Badge,
} from '@/shared/ui/components';
import { usePromotionModal } from '../../hooks/usePromotionModal';
import { PROMOTIONS_MODAL_TEXTS } from '../../constants/promotions.constants';

export const PromotionSplashModal: React.FC = () => {
  const {
    promotion,
    isOpen,
    isExternalLink,
    isImageClickable,
    hasActionFooter,
    handleClose,
  } = usePromotionModal();

  if (!isOpen || !promotion) {
    return null;
  }

  const ctaLabel = promotion.buttonLabel?.trim() || PROMOTIONS_MODAL_TEXTS.DEFAULT_CTA;
  const targetUrl = promotion.targetUrl || '';

  const renderTargetLink = (children: React.ReactNode, className = '') => {
    if (isExternalLink) {
      return (
        <Link
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClose}
          className={className}
        >
          {children}
        </Link>
      );
    }
    return (
      <Link href={targetUrl} onClick={handleClose} className={className}>
        {children}
      </Link>
    );
  };

  const artworkImage = (
    <SafeImage
      src={promotion.imageUrl}
      alt={promotion.title}
      width={1200}
      height={800}
      className={
        hasActionFooter
          ? 'w-full h-auto max-h-[65vh] object-contain mx-auto block'
          : 'w-auto h-auto max-w-[92vw] md:max-w-3xl max-h-[82vh] object-contain mx-auto block'
      }
      fallbackSrc="/images/pelotas-logo.png"
    />
  );

  const artworkSection = (
    <LayoutContainer
      className={
        hasActionFooter
          ? 'relative w-full bg-background/95 overflow-hidden'
          : 'relative overflow-hidden rounded-2xl shadow-2xl border border-white/15 bg-black/30'
      }
    >
      {isImageClickable
        ? renderTargetLink(
            artworkImage,
            'block cursor-pointer transition-transform duration-200 hover:scale-[1.01]',
          )
        : artworkImage}
    </LayoutContainer>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      closeButtonPosition="viewport"
      backdropClassName="bg-black/75 backdrop-blur-md"
      floating={!hasActionFooter}
      size="xl"
      noPadding
    >
      {!hasActionFooter ? (
        artworkSection
      ) : (
        <LayoutContainer className="flex flex-col overflow-hidden rounded-2xl bg-surface border border-primary/30 shadow-2xl">
          {artworkSection}

          <LayoutContainer className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border-t border-border/60">
            <LayoutContainer className="flex flex-col gap-1.5">
              <Badge
                variant="primary"
                size="sm"
                className="w-fit inline-flex items-center gap-1.5 font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {PROMOTIONS_MODAL_TEXTS.BADGE}
              </Badge>
              <Title
                level="h3"
                className="text-lg sm:text-xl font-black text-text-primary leading-tight"
              >
                {promotion.title}
              </Title>
            </LayoutContainer>

            <LayoutContainer className="flex items-center justify-end gap-2.5 shrink-0">
              <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
                {PROMOTIONS_MODAL_TEXTS.CLOSE_BUTTON}
              </Button>

              {promotion.targetUrl &&
                renderTargetLink(
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    rightIcon={
                      isExternalLink ? (
                        <ExternalLink className="w-4 h-4" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )
                    }
                    className="font-bold"
                  >
                    {ctaLabel}
                  </Button>,
                )}
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>
      )}
    </Modal>
  );
};
