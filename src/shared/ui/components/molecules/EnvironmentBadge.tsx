'use client';

import React from 'react';
import { LayoutContainer } from '../atoms/LayoutContainer';
import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { ENVIRONMENT_BADGE_TEXTS } from './EnvironmentBadge.constants';
import { useEnvironmentBadge } from '@/shared/hooks/useEnvironmentBadge';

export const EnvironmentBadge = () => {
  const { status, envData, isOpen, setIsOpen, containerRef, isProdHost } =
    useEnvironmentBadge();

  const isProd = status === 'ok' && envData?.stage === 'PROD';

  if (status === 'loading' || isProd || (isProdHost && status === 'error')) {
    return null;
  }

  const getCircleStyles = () => {
    if (status === 'error') {
      return 'bg-[#ea580c]/35 border-[#ea580c]/80 text-white hover:bg-[#ea580c]/50';
    }
    return 'bg-yellow-500/35 border-yellow-400/80 text-white hover:bg-yellow-500/50';
  };

  const getLabel = () => {
    if (status === 'error') return ENVIRONMENT_BADGE_TEXTS.ERROR_LABEL;
    return ENVIRONMENT_BADGE_TEXTS.DEV_LABEL;
  };

  const getPanelTitle = () => {
    if (status === 'error') return ENVIRONMENT_BADGE_TEXTS.PANEL_TITLE_ERROR;
    return ENVIRONMENT_BADGE_TEXTS.PANEL_TITLE_DEV;
  };

  return (
    <LayoutContainer
      ref={containerRef}
      className="fixed bottom-24 right-4 sm:bottom-4 sm:left-4 sm:right-auto z-[9999] flex flex-col items-end sm:items-start"
    >
      {isOpen && (
        <LayoutContainer className="mb-2 w-72 rounded-2xl bg-surface/95 backdrop-blur-md border border-border p-4 shadow-2xl text-xs space-y-2">
          <Text className="font-bold text-sm text-text-primary border-b border-border pb-1.5">
            {getPanelTitle()}
          </Text>

          {status === 'ok' && envData ? (
            <LayoutContainer className="space-y-1.5 pt-1">
              <LayoutContainer className="flex justify-between gap-2">
                <Text as="span" className="text-text-secondary">
                  {ENVIRONMENT_BADGE_TEXTS.API_LABEL}
                </Text>
                <Text as="span" className="font-semibold text-success">
                  {ENVIRONMENT_BADGE_TEXTS.STATUS_OK}
                </Text>
              </LayoutContainer>
              <LayoutContainer className="flex justify-between gap-2">
                <Text as="span" className="text-text-secondary">
                  {ENVIRONMENT_BADGE_TEXTS.DB_LABEL}
                </Text>
                <Text as="span" className="font-mono font-semibold text-text-primary">
                  {envData.databaseSuffix} (
                  {envData.mongoConnected !== false
                    ? ENVIRONMENT_BADGE_TEXTS.STATUS_OK
                    : ENVIRONMENT_BADGE_TEXTS.STATUS_DISCONNECTED}
                  )
                </Text>
              </LayoutContainer>
              <LayoutContainer className="flex justify-between gap-2">
                <Text as="span" className="text-text-secondary">
                  {ENVIRONMENT_BADGE_TEXTS.STORAGE_LABEL}
                </Text>
                <Text
                  as="span"
                  className="font-mono font-semibold text-text-primary truncate max-w-[165px]"
                >
                  {envData.storageProject ||
                    envData.storageProvider ||
                    ENVIRONMENT_BADGE_TEXTS.STATUS_OK}
                </Text>
              </LayoutContainer>
            </LayoutContainer>
          ) : status === 'error' ? (
            <Text className="text-error text-xs leading-relaxed">
              {ENVIRONMENT_BADGE_TEXTS.ERROR_HINT}
            </Text>
          ) : null}
        </LayoutContainer>
      )}

      <Button
        type="button"
        variant="custom"
        size="none"
        data-testid="environment-badge"
        aria-label={ENVIRONMENT_BADGE_TEXTS.ARIA_LABEL}
        title={getPanelTitle()}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-12 h-12 rounded-full border-2 backdrop-blur-md shadow-lg flex items-center justify-center transition-all cursor-pointer select-none ${getCircleStyles()}`}
      >
        <Text
          as="span"
          className="text-xs font-black tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
        >
          {getLabel()}
        </Text>
      </Button>
    </LayoutContainer>
  );
};
