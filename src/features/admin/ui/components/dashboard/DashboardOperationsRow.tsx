'use client';

import React from 'react';
import Link from 'next/link';
import {
  Award,
  Building2,
  CalendarDays,
  Database,
  FileCheck2,
  Handshake,
  History,
  Mail,
  Megaphone,
  Music,
  Newspaper,
  Radio,
  Settings,
  Shield,
  Shirt,
  Star,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  Badge,
  Button,
  DateText,
  LayoutContainer,
  SafeImage,
  Text,
  Title,
} from '@/shared/ui/components';
import type { AdminDashboardSummary } from '@/shared/api/admin-dashboard.api';
import { DASHBOARD_FEATURE_TEXTS } from '../../pages/DashboardFeature.constants';

interface OperationsPermissions {
  isOwner: boolean;
  canNews: boolean;
  canMatches: boolean;
  canFootball?: boolean;
  canPromotions: boolean;
  canNewsletter: boolean;
  canSponsors: boolean;
  canUsers: boolean;
  canStadium?: boolean;
  canTimeline?: boolean;
  canIdols?: boolean;
  canKits?: boolean;
  canSymbols?: boolean;
  canHino?: boolean;
  canTransparency?: boolean;
  canMembership?: boolean;
}

interface QuickActionItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  ownerOnly?: boolean;
}

export const DashboardOperationsRow = ({
  summary,
  permissions,
}: {
  summary: AdminDashboardSummary;
  permissions: OperationsPermissions;
}) => {
  const quickActions: QuickActionItem[] = [];

  if (permissions.canNews) {
    quickActions.push({
      id: 'news',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_NEWS,
      href: '/gestao/news',
      icon: Newspaper,
    });
  }
  if (permissions.canMatches) {
    quickActions.push({
      id: 'matches',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_MATCHES,
      href: '/gestao/jogos',
      icon: CalendarDays,
    });
  }
  if (permissions.canPromotions) {
    quickActions.push({
      id: 'promotions',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_PROMOTIONS,
      href: '/gestao/promocoes',
      icon: Megaphone,
    });
  }
  if (permissions.canNewsletter) {
    quickActions.push({
      id: 'newsletter',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_NEWSLETTER,
      href: '/gestao/newsletter',
      icon: Mail,
    });
  }
  if (permissions.canSponsors) {
    quickActions.push({
      id: 'sponsors',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_SPONSORS,
      href: '/gestao/sponsors',
      icon: Handshake,
    });
  }
  if (permissions.canUsers) {
    quickActions.push({
      id: 'users',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_USERS,
      href: '/gestao/users',
      icon: Users,
    });
  }
  if (permissions.canStadium) {
    quickActions.push({
      id: 'stadium',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_STADIUM,
      href: '/gestao/stadium',
      icon: Building2,
    });
  }
  if (permissions.canTimeline) {
    quickActions.push({
      id: 'timeline',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_TIMELINE,
      href: '/gestao/timeline',
      icon: History,
    });
  }
  if (permissions.canIdols) {
    quickActions.push({
      id: 'idols',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_IDOLS,
      href: '/gestao/idols',
      icon: Star,
    });
  }
  if (permissions.canKits) {
    quickActions.push({
      id: 'kits',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_KITS,
      href: '/gestao/uniformes',
      icon: Shirt,
    });
  }
  if (permissions.canSymbols) {
    quickActions.push({
      id: 'symbols',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_SYMBOLS,
      href: '/gestao/simbolos',
      icon: Award,
    });
  }
  if (permissions.canHino) {
    quickActions.push({
      id: 'hino',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_HINO,
      href: '/gestao/hino',
      icon: Music,
    });
  }
  if (permissions.canTransparency) {
    quickActions.push({
      id: 'transparency',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_TRANSPARENCY,
      href: '/gestao/transparencia',
      icon: FileCheck2,
    });
  }
  if (permissions.canMembership) {
    quickActions.push({
      id: 'membership',
      label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_MEMBERSHIP,
      href: '/gestao/membership',
      icon: Ticket,
    });
  }
  if (permissions.isOwner) {
    quickActions.push(
      {
        id: 'backup-owner',
        label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_BACKUP_OWNER,
        href: '/gestao/settings?tab=BACKUP',
        icon: Database,
        ownerOnly: true,
      },
      {
        id: 'email-owner',
        label: DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_EMAIL_OWNER,
        href: '/gestao/settings?tab=EMAIL',
        icon: Settings,
        ownerOnly: true,
      },
    );
  }

  const showMatchCard = permissions.canMatches || Boolean(permissions.canFootball);
  if (!showMatchCard && quickActions.length === 0) {
    return null;
  }

  const nextMatch = summary.nextMatch;
  const isLive = nextMatch?.status === 'IN_PROGRESS';

  return (
    <LayoutContainer className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Próximo Jogo / Em Campo */}
      {showMatchCard && (
        <LayoutContainer className="lg:col-span-5 bg-surface border border-border rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <LayoutContainer className="flex items-center justify-between gap-2">
            <LayoutContainer className="flex items-center gap-2">
              <Radio size={18} className={isLive ? 'text-[#ea580c] animate-pulse' : 'text-primary'} />
              <Title level="h2" className="text-base sm:text-lg font-bold text-text-primary">
                {DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_SECTION_TITLE}
              </Title>
            </LayoutContainer>
            {nextMatch && (
              <Badge variant={isLive ? 'warning' : 'primary'} size="sm">
                {isLive
                  ? DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_LIVE_BADGE
                  : DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_SCHEDULED_BADGE}
              </Badge>
            )}
          </LayoutContainer>

          {nextMatch ? (
            <LayoutContainer className="space-y-4">
              <LayoutContainer className="flex items-center gap-3 p-3.5 rounded-xl bg-background/70 border border-border/80">
                <LayoutContainer className="relative w-11 h-11 rounded-lg bg-surface border border-border shrink-0 overflow-hidden">
                  <SafeImage
                    src={nextMatch.opponentLogoUrl || '/images/default-club-badge.svg'}
                    fallbackSrc="/images/default-club-badge.svg"
                    alt={nextMatch.opponentName}
                    fill
                    sizes="44px"
                    className="object-contain p-1"
                  />
                </LayoutContainer>
                <LayoutContainer className="min-w-0 flex-1">
                  <Text className="text-xs font-semibold text-primary truncate">
                    {nextMatch.championshipName}
                  </Text>
                  <Text className="text-sm sm:text-base font-black text-text-primary truncate">
                    {nextMatch.homeAway === 'HOME'
                      ? `E.C. Pelotas x ${nextMatch.opponentName}`
                      : `${nextMatch.opponentName} x E.C. Pelotas`}
                  </Text>
                  <Text className="text-xs text-text-secondary truncate">
                    {nextMatch.stadiumName} •{' '}
                    {nextMatch.homeAway === 'HOME'
                      ? DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_HOME_LABEL
                      : DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_AWAY_LABEL}
                  </Text>
                </LayoutContainer>
                {isLive && (
                  <Text className="text-xl font-black text-primary shrink-0">
                    {nextMatch.pelotasScore ?? 0} - {nextMatch.opponentScore ?? 0}
                  </Text>
                )}
              </LayoutContainer>

              <LayoutContainer className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                <DateText date={nextMatch.matchDate} format="datetime" />
                {permissions.canMatches && (
                  <Link href={`/gestao/jogos/${nextMatch.id}/narrador`}>
                    <Button variant="primary" size="sm">
                      {DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_CTA_NARRADOR}
                    </Button>
                  </Link>
                )}
              </LayoutContainer>
            </LayoutContainer>
          ) : (
            <LayoutContainer className="py-4 space-y-3">
              <Text className="text-sm font-semibold text-text-primary">
                {DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_EMPTY_TITLE}
              </Text>
              <Text className="text-xs text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_EMPTY_DESC}
              </Text>
              {permissions.canMatches && (
                <Link href="/gestao/jogos" className="inline-block">
                  <Button variant="outline" size="sm">
                    {DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_EMPTY_CTA}
                  </Button>
                </Link>
              )}
            </LayoutContainer>
          )}
        </LayoutContainer>
      )}

      {/* Acesso Rápido */}
      {quickActions.length > 0 && (
        <LayoutContainer
          className={`${showMatchCard ? 'lg:col-span-7' : 'lg:col-span-12'} bg-surface border border-border rounded-2xl p-5 sm:p-6 flex flex-col gap-4`}
        >
        <LayoutContainer>
          <Title level="h2" className="text-base sm:text-lg font-bold text-text-primary">
            {DASHBOARD_FEATURE_TEXTS.OPERATIONS.QUICK_ACTIONS_TITLE}
          </Title>
          <Text className="text-xs text-text-secondary mt-0.5">
            {DASHBOARD_FEATURE_TEXTS.OPERATIONS.QUICK_ACTIONS_SUBTITLE}
          </Text>
        </LayoutContainer>

        <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.id} href={action.href} className="block">
                <LayoutContainer className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-border bg-background/60 hover:border-primary/50 hover:bg-background transition-all">
                  <LayoutContainer className="flex items-center gap-2.5 min-w-0">
                    <Icon size={16} className="text-primary shrink-0" />
                    <Text as="span" className="text-xs sm:text-sm font-semibold text-text-primary truncate">
                      {action.label}
                    </Text>
                  </LayoutContainer>
                  {action.ownerOnly && (
                    <Badge variant="primary" size="sm" className="text-[10px] shrink-0">
                      <Shield className="w-3 h-3 mr-1" />
                      {DASHBOARD_FEATURE_TEXTS.OPERATIONS.OWNER_BADGE}
                    </Badge>
                  )}
                </LayoutContainer>
              </Link>
            );
          })}
        </LayoutContainer>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
