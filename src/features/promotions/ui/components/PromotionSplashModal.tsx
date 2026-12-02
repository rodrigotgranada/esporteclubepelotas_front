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
  const { promotion, isOpen, isExternalLink, handleClose } = usePromotionModal();

  if (!isOpen || !promotion) {
    return null;
  }

  const ctaLabel = promotion.buttonLabel?.trim() || PROMOTIONS_MODAL_TEXTS.DEFAULT_CTA;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl" noPadding>
      <LayoutContainer className="flex flex-col overflow-hidden rounded-2xl bg-surface border border-primary/30 shadow-2xl">
        {/* Artwork Header */}
        <LayoutContainer className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-background overflow-hidden">
          <SafeImage
            src={promotion.imageUrl}
            alt={promotion.title}
            fill
            className="object-cover"
            fallbackSrc="/images/pelotas-logo.png"
          />
        </LayoutContainer>

        {/* Footer Info & Actions */}
        <LayoutContainer className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface">
          <LayoutContainer className="flex flex-col gap-1.5">
            <Badge variant="primary" size="sm" className="w-fit inline-flex items-center gap-1.5 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {PROMOTIONS_MODAL_TEXTS.BADGE}
            </Badge>
            <Title level="h3" className="text-lg sm:text-xl font-black text-text-primary leading-tight">
              {promotion.title}
            </Title>
          </LayoutContainer>

          <LayoutContainer className="flex items-center justify-end gap-2.5 shrink-0">
            <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
              {PROMOTIONS_MODAL_TEXTS.CLOSE_BUTTON}
            </Button>

            {promotion.targetUrl && (
              isExternalLink ? (
                <Link
                  href={promotion.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                >
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    rightIcon={<ExternalLink className="w-4 h-4" />}
                    className="font-bold"
                  >
                    {ctaLabel}
                  </Button>
                </Link>
              ) : (
                <Link href={promotion.targetUrl} onClick={handleClose}>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="font-bold"
                  >
                    {ctaLabel}
                  </Button>
                </Link>
              )
            )}
          </LayoutContainer>
        </LayoutContainer>
      </LayoutContainer>
    </Modal>
  );
};
