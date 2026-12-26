import { api } from '@/services/api';

export interface AdminDashboardTopArticle {
  id: string;
  title: string;
  slug: string;
  viewsCount: number;
  publishedAt: string | null;
  categoryName: string | null;
}

export interface AdminDashboardNextMatch {
  id: string;
  championshipName: string | null;
  opponentName: string;
  opponentLogoUrl: string | null;
  homeAway: string | null;
  stadiumName: string;
  matchDate: string;
  status: string;
  pelotasScore: number | null;
  opponentScore: number | null;
  broadcastChannel: string | null;
}

export interface AdminDashboardActivePoll {
  id: string;
  title: string;
  totalVotes: number;
  optionsCount: number;
  onlyMembers: boolean;
}

export interface AdminDashboardRecentAudit {
  id: string;
  action: string;
  module: string;
  actorName: string | null;
  actorRole: string | null;
  details: string | null;
  createdAt: string;
}

export interface AdminDashboardOwnerHealth {
  emailProvider: string;
  sentEmailsCount: number;
  failedEmailsCount: number;
  onboardingMode: boolean;
}

export interface AdminDashboardSummary {
  news: {
    publishedCount: number;
    draftCount: number;
    scheduledCount: number;
    totalViews: number;
    topArticles: AdminDashboardTopArticle[];
  };
  newsletter: {
    activeSubscribersCount: number;
  };
  membership: {
    activePlansCount: number;
    pendingLeadsCount: number;
    activeSociosCount: number;
    syncedMembersCacheCount: number;
  };
  football: {
    activeAthletesCount: number;
    youthAthletesCount: number;
    femaleAthletesCount: number;
    activeChampionshipsCount: number;
    activeMatchesCount: number;
  };
  commercial: {
    activeSponsorsCount: number;
    activePromotionsCount: number;
    activePromotionTitle: string | null;
    activeCampaignName: string | null;
  };
  nextMatch: AdminDashboardNextMatch | null;
  activePoll: AdminDashboardActivePoll | null;
  portalStatus: {
    publicAuthEnabled: boolean;
    newsletterIsActive: boolean;
    activeModulesCount: number;
    totalModulesCount: number;
  };
  heritage: {
    idolsCount: number;
    timelineEventsCount: number;
    kitsCount: number;
    symbolsCount: number;
    transparencyDocsCount: number;
  };
  users: {
    total: number;
    active: number;
    blocked: number;
    pending: number;
  } | null;
  recentAuditLogs: AdminDashboardRecentAudit[] | null;
  ownerSystemHealth: AdminDashboardOwnerHealth | null;
}

export const adminDashboardApi = {
  getSummary: async (): Promise<AdminDashboardSummary> => {
    const response = await api.get<AdminDashboardSummary>('/admin/dashboard/summary');
    return response.data;
  },
};
