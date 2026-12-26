'use client';

import React from 'react';
import Link from 'next/link';
import {
  Handshake,
  Mail,
  Newspaper,
  Shirt,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { LayoutContainer, Text } from '@/shared/ui/components';
import type { AdminDashboardSummary } from '@/shared/api/admin-dashboard.api';
import { DASHBOARD_FEATURE_TEXTS } from '../../pages/DashboardFeature.constants';

interface DashboardPermissions {
  isOwner: boolean;
  isSystemAdmin: boolean;
  canNews: boolean;
  canNewsletter: boolean;
  canMembership: boolean;
  canFootball: boolean;
  canMatches: boolean;
  canSponsors: boolean;
  canUsers: boolean;
}

interface KpiCardItem {
  id: string;
  href: string;
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  iconColorClass: string;
  iconBgClass: string;
}

export const DashboardKpiGrid = ({
  summary,
  permissions,
}: {
  summary: AdminDashboardSummary;
  permissions: DashboardPermissions;
}) => {
  const items: KpiCardItem[] = [];

  if (permissions.canNews) {
    items.push({
      id: 'news',
      href: '/gestao/news',
      title: DASHBOARD_FEATURE_TEXTS.KPI.NEWS_TITLE,
      value: summary.news.publishedCount,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.NEWS_SUBTITLE(
        summary.news.draftCount,
        summary.news.scheduledCount,
        summary.news.totalViews,
      ),
      icon: Newspaper,
      iconColorClass: 'text-primary',
      iconBgClass: 'bg-primary/10',
    });
  }

  if (permissions.canNewsletter) {
    items.push({
      id: 'newsletter',
      href: '/gestao/newsletter',
      title: DASHBOARD_FEATURE_TEXTS.KPI.NEWSLETTER_TITLE,
      value: summary.newsletter.activeSubscribersCount,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.NEWSLETTER_SUBTITLE(
        summary.portalStatus.newsletterIsActive,
      ),
      icon: Mail,
      iconColorClass: 'text-sky-400',
      iconBgClass: 'bg-sky-400/10',
    });
  }

  if (permissions.canMembership) {
    items.push({
      id: 'membership',
      href: '/gestao/membership',
      title: DASHBOARD_FEATURE_TEXTS.KPI.MEMBERSHIP_TITLE,
      value: summary.membership.activePlansCount,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.MEMBERSHIP_SUBTITLE(
        summary.membership.activePlansCount,
        summary.membership.pendingLeadsCount,
        summary.membership.activeSociosCount,
      ),
      icon: UserCheck,
      iconColorClass: 'text-emerald-400',
      iconBgClass: 'bg-emerald-400/10',
    });
  }

  if (permissions.canFootball || permissions.canMatches) {
    items.push({
      id: 'football',
      href: permissions.canFootball ? '/gestao/football' : '/gestao/jogos',
      title: DASHBOARD_FEATURE_TEXTS.KPI.FOOTBALL_TITLE,
      value: summary.football.activeAthletesCount,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.FOOTBALL_SUBTITLE(
        summary.football.youthAthletesCount,
        summary.football.femaleAthletesCount,
        summary.football.activeChampionshipsCount,
      ),
      icon: Shirt,
      iconColorClass: 'text-amber-400',
      iconBgClass: 'bg-amber-400/10',
    });
  }

  if (permissions.canSponsors) {
    items.push({
      id: 'commercial',
      href: '/gestao/sponsors',
      title: DASHBOARD_FEATURE_TEXTS.KPI.COMMERCIAL_TITLE,
      value: summary.commercial.activeSponsorsCount,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.COMMERCIAL_SUBTITLE(
        summary.commercial.activePromotionsCount,
      ),
      icon: Handshake,
      iconColorClass: 'text-indigo-400',
      iconBgClass: 'bg-indigo-400/10',
    });
  }

  if (permissions.canUsers && summary.users) {
    items.push({
      id: 'users',
      href: '/gestao/users',
      title: DASHBOARD_FEATURE_TEXTS.KPI.USERS_TITLE,
      value: summary.users.total,
      subtitle: DASHBOARD_FEATURE_TEXTS.KPI.USERS_SUBTITLE(
        summary.users.active,
        summary.users.blocked,
        summary.users.pending,
      ),
      icon: Users,
      iconColorClass: 'text-blue-400',
      iconBgClass: 'bg-blue-400/10',
    });
  }

  if (items.length === 0) return null;

  return (
    <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
      {items.map((card) => {
        const Icon = card.icon;
        return (
          <Link key={card.id} href={card.href} className="group block">
            <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 sm:p-6 h-full transition-all group-hover:border-primary/50 group-hover:bg-surface/90 shadow-xs">
              <LayoutContainer className="flex items-start justify-between gap-3">
                <LayoutContainer className="min-w-0">
                  <Text className="text-xs sm:text-sm font-semibold text-text-secondary">
                    {card.title}
                  </Text>
                  <Text className="text-3xl font-black text-text-primary mt-1.5">
                    {card.value}
                  </Text>
                  <Text className="text-xs text-text-secondary mt-2 truncate">
                    {card.subtitle}
                  </Text>
                </LayoutContainer>
                <LayoutContainer
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBgClass} ${card.iconColorClass}`}
                >
                  <Icon size={22} />
                </LayoutContainer>
              </LayoutContainer>
            </LayoutContainer>
          </Link>
        );
      })}
    </LayoutContainer>
  );
};
