'use client';

import React from 'react';
import { BarChart3, Coins, Cpu } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  Select,
  Option,
  Spinner,
} from '@/shared/ui/components';
import type { DailyAiMetricPoint } from '../../../services/admin-ai.service';
import type { FinOpsChartMode } from '../../../hooks/useAdminAiAssistant';
import { ADMIN_AI_TEXTS } from '../../../constants/admin-ai.constants';

export interface AiFinOpsChartProps {
  dailySeries: DailyAiMetricPoint[];
  isLoading: boolean;
  days: number;
  onDaysChange: (daysStr: string) => void;
  mode: FinOpsChartMode;
  onModeChange: (mode: FinOpsChartMode) => void;
  selectedDay: DailyAiMetricPoint | null;
  onSelectDay: (day: DailyAiMetricPoint) => void;
}

const formatShortDate = (isoDate: string): string => {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
};

export const AiFinOpsChart: React.FC<AiFinOpsChartProps> = ({
  dailySeries,
  isLoading,
  days,
  onDaysChange,
  mode,
  onModeChange,
  selectedDay,
  onSelectDay,
}) => {
  const periodTokens = dailySeries.reduce((acc, item) => acc + item.totalTokens, 0);
  const periodCostUsd = dailySeries.reduce((acc, item) => acc + Number(item.estimatedCostUsd || 0), 0);
  const periodCostBrl = periodCostUsd * ADMIN_AI_TEXTS.FINOPS_BRL_RATE;

  const maxTokens = Math.max(1, ...dailySeries.map((d) => d.totalTokens));
  const maxCost = Math.max(0.000001, ...dailySeries.map((d) => Number(d.estimatedCostUsd || 0)));

  return (
    <LayoutContainer className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-4">
      {/* Header */}
      <LayoutContainer className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <LayoutContainer className="flex items-center gap-2.5">
          <LayoutContainer className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </LayoutContainer>
          <LayoutContainer className="flex flex-col">
            <Title level="h3" className="text-base font-bold text-text-primary">
              {ADMIN_AI_TEXTS.SECTION_FINOPS_TITLE}
            </Title>
            <Text className="text-xs text-text-secondary">
              {ADMIN_AI_TEXTS.SECTION_FINOPS_SUBTITLE}
            </Text>
          </LayoutContainer>
        </LayoutContainer>

        <LayoutContainer className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === 'tokens' ? 'primary' : 'outline'}
            onClick={() => onModeChange('tokens')}
            leftIcon={<Cpu className="w-3.5 h-3.5" />}
            className="px-3 py-1.5 text-xs"
          >
            <Text as="span">{ADMIN_AI_TEXTS.FINOPS_MODE_TOKENS}</Text>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'cost' ? 'primary' : 'outline'}
            onClick={() => onModeChange('cost')}
            leftIcon={<Coins className="w-3.5 h-3.5" />}
            className="px-3 py-1.5 text-xs"
          >
            <Text as="span">{ADMIN_AI_TEXTS.FINOPS_MODE_COST}</Text>
          </Button>
          <LayoutContainer className="w-40">
            <Select value={String(days)} onChange={(e) => onDaysChange(e.target.value)}>
              {ADMIN_AI_TEXTS.FINOPS_DAYS_OPTIONS.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </LayoutContainer>
        </LayoutContainer>
      </LayoutContainer>

      {/* Period Summary Strip */}
      <LayoutContainer className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <LayoutContainer className="rounded-lg border border-border bg-background/60 p-3 flex flex-col gap-0.5">
          <Text className="text-[11px] text-text-secondary">{ADMIN_AI_TEXTS.FINOPS_PERIOD_TOKENS}</Text>
          <Title level="h4" className="text-base font-black text-text-primary">
            {periodTokens.toLocaleString('pt-BR')}
          </Title>
        </LayoutContainer>

        <LayoutContainer className="rounded-lg border border-border bg-background/60 p-3 flex flex-col gap-0.5">
          <Text className="text-[11px] text-text-secondary">{ADMIN_AI_TEXTS.FINOPS_PERIOD_USD}</Text>
          <Title level="h4" className="text-base font-black text-text-primary">
            {`$${periodCostUsd.toFixed(6)}`}
          </Title>
        </LayoutContainer>

        <LayoutContainer className="rounded-lg border border-border bg-background/60 p-3 flex flex-col gap-0.5">
          <Text className="text-[11px] text-text-secondary">{ADMIN_AI_TEXTS.FINOPS_PERIOD_BRL}</Text>
          <Title level="h4" className="text-base font-black text-success">
            {`~R$ ${periodCostBrl.toFixed(4)}`}
          </Title>
        </LayoutContainer>
      </LayoutContainer>

      {/* Chart Area */}
      {isLoading ? (
        <LayoutContainer className="flex items-center justify-center h-44 bg-background/40 rounded-lg border border-border">
          <Spinner size={24} className="text-primary" />
        </LayoutContainer>
      ) : dailySeries.length === 0 ? (
        <LayoutContainer className="flex items-center justify-center h-44 bg-background/40 rounded-lg border border-border">
          <Text className="text-xs text-text-secondary">{ADMIN_AI_TEXTS.FINOPS_NO_DATA}</Text>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="flex flex-col gap-2">
          <LayoutContainer className="flex items-end gap-1 sm:gap-1.5 h-44 px-2 pt-4 pb-2 rounded-lg border border-border bg-background/50 overflow-x-auto">
            {dailySeries.map((day) => {
              const isSelected = selectedDay?.date === day.date;
              const costVal = Number(day.estimatedCostUsd || 0);
              const totalPct =
                mode === 'tokens'
                  ? day.totalTokens > 0
                    ? Math.max(8, Math.round((day.totalTokens / maxTokens) * 100))
                    : 2
                  : costVal > 0
                    ? Math.max(8, Math.round((costVal / maxCost) * 100))
                    : 2;
              const inputShare =
                day.totalTokens > 0 ? Math.round((day.inputTokens / day.totalTokens) * 100) : 50;
              const outputShare = 100 - inputShare;

              return (
                <Button
                  key={day.date}
                  type="button"
                  variant="custom"
                  size="none"
                  onClick={() => onSelectDay(day)}
                  className={`flex-1 min-w-[20px] h-full flex flex-col items-center justify-end gap-1 rounded-md p-0.5 transition-colors ${
                    isSelected ? 'bg-primary/10 ring-1 ring-primary/40' : 'hover:bg-surface'
                  }`}
                >
                  <LayoutContainer
                    className="w-full max-w-[24px] flex flex-col justify-end rounded-t-sm overflow-hidden"
                    style={{ height: `${totalPct}%` }}
                  >
                    {mode === 'tokens' ? (
                      day.totalTokens > 0 ? (
                        <>
                          <LayoutContainer
                            className="w-full bg-warning"
                            style={{ height: `${outputShare}%` }}
                          />
                          <LayoutContainer
                            className="w-full bg-primary"
                            style={{ height: `${inputShare}%` }}
                          />
                        </>
                      ) : (
                        <LayoutContainer className="w-full h-full bg-border/60" />
                      )
                    ) : (
                      <LayoutContainer
                        className={`w-full h-full ${costVal > 0 ? 'bg-success' : 'bg-border/60'}`}
                      />
                    )}
                  </LayoutContainer>
                  <Text as="span" className="text-[9px] font-mono text-text-secondary">
                    {formatShortDate(day.date)}
                  </Text>
                </Button>
              );
            })}
          </LayoutContainer>

          {/* Legend & Selected Day Details */}
          <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <LayoutContainer className="flex flex-wrap items-center gap-3">
              {mode === 'tokens' ? (
                <>
                  <LayoutContainer className="flex items-center gap-1.5">
                    <LayoutContainer className="w-2.5 h-2.5 rounded-xs bg-primary" />
                    <Text className="text-[11px] text-text-secondary">
                      {ADMIN_AI_TEXTS.FINOPS_LEGEND_INPUT}
                    </Text>
                  </LayoutContainer>
                  <LayoutContainer className="flex items-center gap-1.5">
                    <LayoutContainer className="w-2.5 h-2.5 rounded-xs bg-warning" />
                    <Text className="text-[11px] text-text-secondary">
                      {ADMIN_AI_TEXTS.FINOPS_LEGEND_OUTPUT}
                    </Text>
                  </LayoutContainer>
                </>
              ) : (
                <LayoutContainer className="flex items-center gap-1.5">
                  <LayoutContainer className="w-2.5 h-2.5 rounded-xs bg-success" />
                  <Text className="text-[11px] text-text-secondary">
                    {ADMIN_AI_TEXTS.FINOPS_LEGEND_COST}
                  </Text>
                </LayoutContainer>
              )}
              <Text className="text-[10px] text-text-secondary">
                {ADMIN_AI_TEXTS.FINOPS_BRL_DISCLAIMER}
              </Text>
            </LayoutContainer>

            {selectedDay && (
              <LayoutContainer className="flex flex-wrap items-center gap-1.5">
                <Badge variant="default" size="sm" className="normal-case font-mono">
                  {formatShortDate(selectedDay.date)}
                </Badge>
                <Badge variant="default" size="sm" className="normal-case">
                  {`${selectedDay.executions} ${ADMIN_AI_TEXTS.FINOPS_DAY_EXECUTIONS}`}
                </Badge>
                <Badge variant="primary" size="sm" className="normal-case">
                  {`${selectedDay.inputTokens} in / ${selectedDay.outputTokens} out`}
                </Badge>
                <Badge variant="success" size="sm" className="normal-case">
                  {`$${Number(selectedDay.estimatedCostUsd || 0).toFixed(6)} (~R$ ${(
                    Number(selectedDay.estimatedCostUsd || 0) * ADMIN_AI_TEXTS.FINOPS_BRL_RATE
                  ).toFixed(4)})`}
                </Badge>
              </LayoutContainer>
            )}
          </LayoutContainer>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
