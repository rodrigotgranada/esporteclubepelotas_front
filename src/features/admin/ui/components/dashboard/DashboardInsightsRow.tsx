'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Eye,
  Mail,
  ShieldCheck,
  Sparkles,
  Vote,
} from 'lucide-react';
import {
  Badge,
  DateText,
  LayoutContainer,
  Text,
  Title,
} from '@/shared/ui/components';
import type { AdminDashboardSummary } from '@/shared/api/admin-dashboard.api';
import { DASHBOARD_FEATURE_TEXTS } from '../../pages/DashboardFeature.constants';

interface InsightsPermissions {
  isOwner: boolean;
  isSystemAdmin?: boolean;
  canNews: boolean;
  canPolls: boolean;
  canPromotions: boolean;
  canAudit: boolean;
  canSettings?: boolean;
}

export const DashboardInsightsRow = ({
  summary,
  permissions,
}: {
  summary: AdminDashboardSummary;
  permissions: InsightsPermissions;
}) => {
  const { news, activePoll, commercial, portalStatus, ownerSystemHealth, recentAuditLogs } =
    summary;

  const hasLeftColumn = permissions.canNews || permissions.canPolls || permissions.canPromotions;
  const showPortalHealth = Boolean(permissions.canSettings || permissions.isSystemAdmin);
  const showAuditLogs = Boolean(permissions.canAudit && recentAuditLogs);
  const hasRightColumn = showPortalHealth || showAuditLogs;

  if (!hasLeftColumn && !hasRightColumn) {
    return null;
  }

  return (
    <LayoutContainer className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Coluna Esquerda: Engajamento & Vitrine */}
      {hasLeftColumn && (
        <LayoutContainer className={`${hasRightColumn ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-5`}>
        {permissions.canNews && (
          <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <LayoutContainer className="flex items-center justify-between gap-2">
              <LayoutContainer className="flex items-center gap-2">
                <BarChart3 size={18} className="text-primary" />
                <Title level="h2" className="text-base font-bold text-text-primary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.TOP_NEWS_TITLE}
                </Title>
              </LayoutContainer>
              <Link href="/gestao/news">
                <Text as="span" className="text-xs font-semibold text-primary hover:underline">
                  {DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_NEWS}
                </Text>
              </Link>
            </LayoutContainer>

            {news.topArticles.length === 0 ? (
              <Text className="text-xs text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.TOP_NEWS_EMPTY}
              </Text>
            ) : (
              <LayoutContainer className="space-y-2.5">
                {news.topArticles.map((article, idx) => (
                  <Link
                    key={article.id || article.slug}
                    href={`/noticias/${article.slug}`}
                    target="_blank"
                    className="block"
                  >
                    <LayoutContainer className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-background/60 border border-border/60 hover:border-primary/40 transition-colors">
                      <LayoutContainer className="min-w-0 flex-1">
                        <Text className="text-xs sm:text-sm font-semibold text-text-primary truncate">
                          {idx + 1}. {article.title}
                        </Text>
                        {article.categoryName && (
                          <Text className="text-[11px] text-text-secondary truncate">
                            {article.categoryName}
                          </Text>
                        )}
                      </LayoutContainer>
                      <Badge variant="default" size="sm" className="shrink-0">
                        <Eye className="w-3 h-3 mr-1" />
                        {DASHBOARD_FEATURE_TEXTS.INSIGHTS.TOP_NEWS_VIEWS(article.viewsCount)}
                      </Badge>
                    </LayoutContainer>
                  </Link>
                ))}
              </LayoutContainer>
            )}
          </LayoutContainer>
        )}

        <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {permissions.canPolls && (
            <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 space-y-2.5">
              <LayoutContainer className="flex items-center gap-2">
                <Vote size={16} className="text-primary" />
                <Title level="h3" className="text-sm font-bold text-text-primary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.POLL_TITLE}
                </Title>
              </LayoutContainer>
              {activePoll ? (
                <LayoutContainer className="space-y-2">
                  <Text className="text-xs sm:text-sm font-semibold text-text-primary line-clamp-2">
                    {activePoll.title}
                  </Text>
                  <LayoutContainer className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary" size="sm">
                      {DASHBOARD_FEATURE_TEXTS.INSIGHTS.POLL_VOTES(activePoll.totalVotes)}
                    </Badge>
                    <Badge variant="default" size="sm">
                      {activePoll.onlyMembers
                        ? DASHBOARD_FEATURE_TEXTS.INSIGHTS.POLL_ONLY_MEMBERS
                        : DASHBOARD_FEATURE_TEXTS.INSIGHTS.POLL_PUBLIC}
                    </Badge>
                  </LayoutContainer>
                </LayoutContainer>
              ) : (
                <Text className="text-xs text-text-secondary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.POLL_EMPTY}
                </Text>
              )}
            </LayoutContainer>
          )}

          {permissions.canPromotions && (
            <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 space-y-2.5">
              <LayoutContainer className="flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                <Title level="h3" className="text-sm font-bold text-text-primary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.CAMPAIGN_TITLE}
                </Title>
              </LayoutContainer>
              <LayoutContainer className="space-y-1.5 text-xs">
                <Text className="text-text-secondary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.CAMPAIGN_THEME_LABEL}{' '}
                  <Text as="span" className="font-semibold text-text-primary">
                    {commercial.activeCampaignName || DASHBOARD_FEATURE_TEXTS.INSIGHTS.CAMPAIGN_NONE}
                  </Text>
                </Text>
                <Text className="text-text-secondary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.CAMPAIGN_PROMO_LABEL}{' '}
                  <Text as="span" className="font-semibold text-text-primary">
                    {commercial.activePromotionTitle || DASHBOARD_FEATURE_TEXTS.INSIGHTS.PROMO_NONE}
                  </Text>
                </Text>
              </LayoutContainer>
            </LayoutContainer>
          )}
        </LayoutContainer>
      </LayoutContainer>
      )}

      {/* Coluna Direita: Saúde do Portal + Motor de E-mails (OWNER) + Auditoria */}
      {hasRightColumn && (
        <LayoutContainer className={`${hasLeftColumn ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-5`}>
          {showPortalHealth && (
            <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4">
          <LayoutContainer className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-primary" />
            <Title level="h2" className="text-base font-bold text-text-primary">
              {DASHBOARD_FEATURE_TEXTS.INSIGHTS.PORTAL_HEALTH_TITLE}
            </Title>
          </LayoutContainer>

          <LayoutContainer className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <LayoutContainer className="p-3 rounded-xl bg-background/60 border border-border/70">
              <Text className="text-[11px] text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_PUBLIC_AUTH}
              </Text>
              <Text className="text-xs sm:text-sm font-bold text-text-primary mt-1">
                {portalStatus.publicAuthEnabled
                  ? DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_ACTIVE
                  : DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_ADMIN_ONLY}
              </Text>
            </LayoutContainer>

            <LayoutContainer className="p-3 rounded-xl bg-background/60 border border-border/70">
              <Text className="text-[11px] text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_NEWSLETTER}
              </Text>
              <Text className="text-xs sm:text-sm font-bold text-text-primary mt-1">
                {portalStatus.newsletterIsActive
                  ? DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_ACTIVE
                  : DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_PAUSED}
              </Text>
            </LayoutContainer>

            <LayoutContainer className="p-3 rounded-xl bg-background/60 border border-border/70">
              <Text className="text-[11px] text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_MODULES}
              </Text>
              <Text className="text-xs sm:text-sm font-bold text-text-primary mt-1">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.STATUS_MODULES_VALUE(
                  portalStatus.activeModulesCount,
                  portalStatus.totalModulesCount,
                )}
              </Text>
            </LayoutContainer>
          </LayoutContainer>

          {permissions.isOwner && ownerSystemHealth && (
            <LayoutContainer className="p-4 rounded-xl border border-primary/35 bg-primary/5 space-y-2.5">
              <LayoutContainer className="flex flex-wrap items-center justify-between gap-2">
                <LayoutContainer className="flex items-center gap-2">
                  <Mail size={16} className="text-primary" />
                  <Text className="text-xs sm:text-sm font-bold text-text-primary">
                    {DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_TITLE}
                  </Text>
                </LayoutContainer>
                <Link href="/gestao/settings?tab=EMAIL">
                  <Badge variant="primary" size="sm">
                    {DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_CONFIGURE}
                  </Badge>
                </Link>
              </LayoutContainer>

              <LayoutContainer className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="default" size="sm">
                  {ownerSystemHealth.emailProvider}
                </Badge>
                <Badge variant="success" size="sm">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_SENT(ownerSystemHealth.sentEmailsCount)}
                </Badge>
                {ownerSystemHealth.failedEmailsCount > 0 && (
                  <Badge
                    variant="default"
                    size="sm"
                    className="border-[#ea580c]/40 bg-[#ea580c]/15 text-[#ea580c]"
                  >
                    {DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_FAILED(
                      ownerSystemHealth.failedEmailsCount,
                    )}
                  </Badge>
                )}
                {ownerSystemHealth.onboardingMode && (
                  <Text as="span" className="text-[11px] text-[#ea580c] font-medium">
                    {DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_ONBOARDING}
                  </Text>
                )}
              </LayoutContainer>
            </LayoutContainer>
          )}
          </LayoutContainer>
          )}

        {showAuditLogs && recentAuditLogs && (
          <LayoutContainer className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-3">
            <LayoutContainer className="flex items-center justify-between gap-2">
              <LayoutContainer className="flex items-center gap-2">
                <Activity size={17} className="text-primary" />
                <Title level="h2" className="text-base font-bold text-text-primary">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.AUDIT_TITLE}
                </Title>
              </LayoutContainer>
              <Link href="/gestao/audit">
                <Text as="span" className="text-xs font-semibold text-primary hover:underline">
                  {DASHBOARD_FEATURE_TEXTS.INSIGHTS.AUDIT_VIEW_ALL}
                </Text>
              </Link>
            </LayoutContainer>

            {recentAuditLogs.length === 0 ? (
              <Text className="text-xs text-text-secondary">
                {DASHBOARD_FEATURE_TEXTS.INSIGHTS.AUDIT_EMPTY}
              </Text>
            ) : (
              <LayoutContainer className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {recentAuditLogs.slice(0, 6).map((log) => (
                  <LayoutContainer
                    key={log.id}
                    className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-background/60 border border-border/60 text-xs"
                  >
                    <LayoutContainer className="min-w-0 flex-1">
                      <Text className="font-semibold text-text-primary truncate">
                        {log.actorName || log.actorRole || log.module} — {log.action}
                      </Text>
                      {log.details && (
                        <Text className="text-[11px] text-text-secondary truncate">
                          {log.details}
                        </Text>
                      )}
                    </LayoutContainer>
                    <Text as="span" className="text-[11px] text-text-secondary shrink-0">
                      <DateText date={log.createdAt} format="datetime" />
                    </Text>
                  </LayoutContainer>
                ))}
              </LayoutContainer>
            )}
          </LayoutContainer>
        )}
      </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
