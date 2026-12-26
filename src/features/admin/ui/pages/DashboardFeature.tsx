'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, LayoutContainer, Spinner, Text, Title } from '@/shared/ui/components';
import { DASHBOARD_FEATURE_TEXTS } from './DashboardFeature.constants';
import { useDashboard } from '../../hooks/useDashboard';
import { DashboardKpiGrid } from '../components/dashboard/DashboardKpiGrid';
import { DashboardOperationsRow } from '../components/dashboard/DashboardOperationsRow';
import { DashboardInsightsRow } from '../components/dashboard/DashboardInsightsRow';
import { DashboardHeritageStrip } from '../components/dashboard/DashboardHeritageStrip';

export const DashboardFeature = () => {
  const { summary, permissions, isLoading, isRefreshing, errorMessage, reload } = useDashboard();

  return (
    <LayoutContainer className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <LayoutContainer className="flex flex-wrap items-start justify-between gap-4">
        <LayoutContainer>
          <Title level="h1" className="text-2xl sm:text-3xl font-black text-text-primary">
            {DASHBOARD_FEATURE_TEXTS.TITLE}
          </Title>
          <Text className="text-sm text-text-secondary mt-1">
            {DASHBOARD_FEATURE_TEXTS.SUBTITLE}
          </Text>
        </LayoutContainer>

        {!isLoading && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reload}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            {DASHBOARD_FEATURE_TEXTS.REFRESH_BUTTON}
          </Button>
        )}
      </LayoutContainer>

      {isLoading ? (
        <LayoutContainer className="flex items-center justify-center py-20 gap-3">
          <Spinner size={24} />
          <Text className="text-sm text-text-secondary">{DASHBOARD_FEATURE_TEXTS.LOADING}</Text>
        </LayoutContainer>
      ) : errorMessage || !summary ? (
        <LayoutContainer className="p-6 rounded-2xl border border-[#ea580c]/40 bg-[#ea580c]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Text className="text-sm font-medium text-[#ea580c]">
            {DASHBOARD_FEATURE_TEXTS.ERROR_LOAD}
          </Text>
          <Button type="button" variant="outline" size="sm" onClick={reload}>
            {DASHBOARD_FEATURE_TEXTS.RETRY_BUTTON}
          </Button>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="space-y-6">
          <DashboardKpiGrid summary={summary} permissions={permissions} />
          <DashboardOperationsRow summary={summary} permissions={permissions} />
          <DashboardInsightsRow summary={summary} permissions={permissions} />
          <DashboardHeritageStrip summary={summary} permissions={permissions} />
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
