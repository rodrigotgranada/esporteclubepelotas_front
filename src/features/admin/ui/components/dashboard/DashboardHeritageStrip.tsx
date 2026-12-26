'use client';

import React from 'react';
import Link from 'next/link';
import { FileSpreadsheet, History, Shirt, Sparkles, Trophy, type LucideIcon } from 'lucide-react';
import { LayoutContainer, Text, Title } from '@/shared/ui/components';
import type { AdminDashboardSummary } from '@/shared/api/admin-dashboard.api';
import { DASHBOARD_FEATURE_TEXTS } from '../../pages/DashboardFeature.constants';

interface HeritagePermissions {
  canIdols: boolean;
  canTimeline: boolean;
  canKits: boolean;
  canSymbols: boolean;
  canTransparency: boolean;
}

interface HeritageChip {
  id: string;
  label: string;
  count: number;
  href: string;
  icon: LucideIcon;
}

export const DashboardHeritageStrip = ({
  summary,
  permissions,
}: {
  summary: AdminDashboardSummary;
  permissions: HeritagePermissions;
}) => {
  const chips: HeritageChip[] = [];

  if (permissions.canIdols) {
    chips.push({
      id: 'idols',
      label: DASHBOARD_FEATURE_TEXTS.HERITAGE.IDOLS,
      count: summary.heritage.idolsCount,
      href: '/gestao/idols',
      icon: Trophy,
    });
  }
  if (permissions.canTimeline) {
    chips.push({
      id: 'timeline',
      label: DASHBOARD_FEATURE_TEXTS.HERITAGE.TIMELINE,
      count: summary.heritage.timelineEventsCount,
      href: '/gestao/timeline',
      icon: History,
    });
  }
  if (permissions.canKits) {
    chips.push({
      id: 'kits',
      label: DASHBOARD_FEATURE_TEXTS.HERITAGE.KITS,
      count: summary.heritage.kitsCount,
      href: '/gestao/uniformes',
      icon: Shirt,
    });
  }
  if (permissions.canSymbols) {
    chips.push({
      id: 'symbols',
      label: DASHBOARD_FEATURE_TEXTS.HERITAGE.SYMBOLS,
      count: summary.heritage.symbolsCount,
      href: '/gestao/simbolos',
      icon: Sparkles,
    });
  }
  if (permissions.canTransparency) {
    chips.push({
      id: 'transparency',
      label: DASHBOARD_FEATURE_TEXTS.HERITAGE.TRANSPARENCY,
      count: summary.heritage.transparencyDocsCount,
      href: '/gestao/transparencia',
      icon: FileSpreadsheet,
    });
  }

  if (chips.length === 0) return null;

  return (
    <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-3">
      <Title level="h2" className="text-sm font-bold uppercase tracking-wider text-text-secondary">
        {DASHBOARD_FEATURE_TEXTS.HERITAGE.TITLE}
      </Title>
      <LayoutContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {chips.map((chip) => {
          const Icon = chip.icon;
          return (
            <Link key={chip.id} href={chip.href} className="block group">
              <LayoutContainer className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-background/60 group-hover:border-primary/50 transition-colors">
                <LayoutContainer className="flex items-center gap-2 min-w-0">
                  <Icon size={15} className="text-primary shrink-0" />
                  <Text as="span" className="text-xs font-semibold text-text-primary truncate">
                    {chip.label}
                  </Text>
                </LayoutContainer>
                <Text as="span" className="text-sm font-black text-primary shrink-0">
                  {chip.count}
                </Text>
              </LayoutContainer>
            </Link>
          );
        })}
      </LayoutContainer>
    </LayoutContainer>
  );
};
