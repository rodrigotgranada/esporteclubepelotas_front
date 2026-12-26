'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { promotionsService } from '../services/promotions.service';
import { PromotionItem } from '../types/promotions.types';
import { PROMOTIONS_MODAL_TEXTS } from '../constants/promotions.constants';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { logNonNetworkWarning } from '@/shared/utils';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';

const HIDDEN_PATH_PREFIXES = ['/gestao', '/adm/login', '/login', '/register', '/verify-email', '/forgot-password', '/reset-password'];

function getStorageKey(promo: PromotionItem): string {
  const version = promo.updatedAt || promo.createdAt || 'v1';
  return `${PROMOTIONS_MODAL_TEXTS.SESSION_STORAGE_PREFIX}${promo.id}_${version}`;
}

export function usePromotionModal() {
  const pathname = usePathname();
  const { isLoaded: isModulesLoaded, isModuleActive } = useSystemModulesStore();
  const [promotion, setPromotion] = useState<PromotionItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const isPromotionsModuleActive = !isModulesLoaded || isModuleActive('promotions');
  const isRestrictedRoute =
    !isPromotionsModuleActive ||
    HIDDEN_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  const fetchActivePromotion = useCallback(async () => {
    if (isRestrictedRoute) {
      setIsOpen(false);
      return;
    }

    try {
      const active = await promotionsService.getActivePromotion();
      if (!active || !active.isActive) {
        setPromotion(null);
        setIsOpen(false);
        return;
      }

      setPromotion(active);

      if (typeof window !== 'undefined') {
        const seenKey = getStorageKey(active);
        const alreadyDismissed = sessionStorage.getItem(seenKey) === '1';
        setIsOpen(!alreadyDismissed);
      }
    } catch (error) {
      logNonNetworkWarning('PromotionsModal', error);
    }
  }, [isRestrictedRoute]);

  useEffect(() => {
    fetchActivePromotion();
  }, [fetchActivePromotion]);

  useRealtimeEvents('promotions', () => {
    fetchActivePromotion();
  });

  const handleClose = useCallback(() => {
    if (promotion && typeof window !== 'undefined') {
      sessionStorage.setItem(getStorageKey(promotion), '1');
    }
    setIsOpen(false);
  }, [promotion]);

  const clickMode = promotion?.clickMode === 'FULL_IMAGE' ? 'FULL_IMAGE' : 'BUTTON_ONLY';
  const showButton = clickMode === 'BUTTON_ONLY' ? true : promotion?.showButton !== false;
  const isImageClickable = Boolean(clickMode === 'FULL_IMAGE' && promotion?.targetUrl);
  const hasActionFooter = Boolean(showButton);

  const isExternalLink = Boolean(
    promotion?.targetUrl &&
      (promotion.targetUrl.startsWith('http://') || promotion.targetUrl.startsWith('https://')),
  );

  return {
    promotion,
    isOpen: Boolean(isOpen && promotion && !isRestrictedRoute),
    isExternalLink,
    isImageClickable,
    hasActionFooter,
    handleClose,
  };
}
