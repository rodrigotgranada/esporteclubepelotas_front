'use client';

import React from 'react';
import {
  Activity,
  Clock,
  Coins,
  Cpu,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Gauge,
} from 'lucide-react';
import { LayoutContainer, Title, Text, Badge, Spinner } from '@/shared/ui/components';
import type { AiMetricsSummary } from '../../../services/admin-ai.service';
import { ADMIN_AI_TEXTS } from '../../../constants/admin-ai.constants';

export interface AiMetricsOverviewGridProps {
  metrics: AiMetricsSummary | null;
  isLoading: boolean;
}

export const AiMetricsOverviewGrid: React.FC<AiMetricsOverviewGridProps> = ({
  metrics,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <LayoutContainer className="flex items-center justify-center py-8 bg-surface rounded-xl border border-border">
        <Spinner size={24} className="text-primary" />
      </LayoutContainer>
    );
  }

  if (!metrics) return null;

  const cbVariant: 'success' | 'warning' | 'danger' =
    metrics.circuitBreakerState === 'CLOSED'
      ? 'success'
      : metrics.circuitBreakerState === 'HALF_OPEN'
        ? 'warning'
        : 'danger';

  const cards = [
    {
      label: ADMIN_AI_TEXTS.METRIC_EXECUTIONS,
      value: String(metrics.totalExecutions),
      icon: <Activity className="w-4 h-4 text-primary" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_COST,
      value: `$${Number(metrics.totalEstimatedCostUsd || 0).toFixed(6)}`,
      icon: <Coins className="w-4 h-4 text-primary" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_LATENCY,
      value: `${Math.round(metrics.averageLatencyMs)}ms / ${Math.round(metrics.averageTtftMs)}ms`,
      icon: <Clock className="w-4 h-4 text-primary" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_TOKENS,
      value: `${metrics.totalTokens} (${metrics.totalInputTokens} in / ${metrics.totalOutputTokens} out)`,
      icon: <Cpu className="w-4 h-4 text-primary" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_TOOL_SUCCESS,
      value: `${(metrics.toolSuccessRate * 100).toFixed(1)}%`,
      icon: <CheckCircle2 className="w-4 h-4 text-success" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_GROUNDEDNESS,
      value: `${(metrics.averageGroundednessScore * 100).toFixed(1)}%`,
      icon: <Gauge className="w-4 h-4 text-success" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_GUARDRAIL,
      value: `${(metrics.guardrailBlockRate * 100).toFixed(1)}%`,
      icon: <ShieldAlert className="w-4 h-4 text-error" />,
    },
    {
      label: ADMIN_AI_TEXTS.METRIC_FALLBACK,
      value: `${(metrics.fallbackRate * 100).toFixed(1)}%`,
      icon: <AlertTriangle className="w-4 h-4 text-warning" />,
    },
  ];

  return (
    <LayoutContainer className="flex flex-col gap-3">
      <LayoutContainer className="flex flex-wrap items-center justify-between gap-2">
        <LayoutContainer className="flex flex-col">
          <Title level="h3" className="text-base font-bold text-text-primary">
            {ADMIN_AI_TEXTS.SECTION_METRICS_TITLE}
          </Title>
          <Text className="text-xs text-text-secondary">
            {ADMIN_AI_TEXTS.SECTION_METRICS_SUBTITLE}
          </Text>
        </LayoutContainer>
        <Badge variant={cbVariant} size="md">
          {ADMIN_AI_TEXTS.METRIC_CB} {metrics.circuitBreakerState}
        </Badge>
      </LayoutContainer>

      <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <LayoutContainer
            key={card.label}
            className="rounded-xl border border-border bg-surface p-4 flex flex-col gap-1.5"
          >
            <LayoutContainer className="flex items-center justify-between gap-2">
              <Text className="text-xs font-medium text-text-secondary">{card.label}</Text>
              {card.icon}
            </LayoutContainer>
            <Title level="h4" className="text-lg font-black text-text-primary break-words">
              {card.value}
            </Title>
          </LayoutContainer>
        ))}
      </LayoutContainer>
    </LayoutContainer>
  );
};
