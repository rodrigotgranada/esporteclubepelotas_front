import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { DashboardFeature } from './DashboardFeature';
import { DASHBOARD_FEATURE_TEXTS } from './DashboardFeature.constants';
import { adminDashboardApi, type AdminDashboardSummary } from '@/shared/api/admin-dashboard.api';

let mockUser: {
  roles: Array<{ name: string; permissions: string[] }>;
  permissionGroups?: Array<{
    id?: string;
    name: string;
    label?: string;
    permissions: string[];
    canAccessAdmin?: boolean;
  }>;
  canAccessAdmin: boolean;
} = {
  roles: [{ name: 'OWNER', permissions: ['*'] }],
  canAccessAdmin: true,
};

jest.mock('next/link', () => {
  return function MockLink({ href, children }: { href: string; children: React.ReactNode }) {
    return <a href={href}>{children}</a>;
  };
});

jest.mock('@/store/useAuthStore', () => ({
  useAuthStore: () => ({ user: mockUser }),
}));

jest.mock('@/shared/hooks/useRealtimeEvents', () => ({
  useRealtimeEvents: jest.fn(),
}));

jest.mock('@/shared/api/admin-dashboard.api', () => ({
  adminDashboardApi: {
    getSummary: jest.fn(),
  },
}));

const mockedApi = adminDashboardApi as jest.Mocked<typeof adminDashboardApi>;

const sampleSummary: AdminDashboardSummary = {
  news: {
    publishedCount: 12,
    draftCount: 3,
    scheduledCount: 1,
    totalViews: 4820,
    topArticles: [
      {
        id: '1',
        title: 'Pelotas vence clássico na Boca do Lobo',
        slug: 'pelotas-vence-classico',
        viewsCount: 950,
        publishedAt: '2026-12-26T12:00:00Z',
        categoryName: 'Profissional',
      },
    ],
  },
  newsletter: { activeSubscribersCount: 340 },
  membership: {
    activePlansCount: 4,
    pendingLeadsCount: 2,
    activeSociosCount: 180,
    syncedMembersCacheCount: 200,
  },
  football: {
    activeAthletesCount: 32,
    youthAthletesCount: 18,
    femaleAthletesCount: 20,
    activeChampionshipsCount: 2,
    activeMatchesCount: 14,
  },
  commercial: {
    activeSponsorsCount: 6,
    activePromotionsCount: 1,
    activePromotionTitle: 'Anuidade Sócio 2027',
    activeCampaignName: 'Padrão',
  },
  nextMatch: {
    id: 'm1',
    championshipName: 'Gauchão A2',
    opponentName: 'Bagé',
    opponentLogoUrl: null,
    homeAway: 'HOME',
    stadiumName: 'Estádio Boca do Lobo',
    matchDate: '2026-12-28T19:00:00Z',
    status: 'SCHEDULED',
    pelotasScore: null,
    opponentScore: null,
    broadcastChannel: 'FGF TV',
  },
  activePoll: {
    id: 'p1',
    title: 'Qual o melhor gol da temporada?',
    totalVotes: 120,
    optionsCount: 3,
    onlyMembers: true,
  },
  portalStatus: {
    publicAuthEnabled: false,
    newsletterIsActive: true,
    activeModulesCount: 12,
    totalModulesCount: 14,
  },
  heritage: {
    idolsCount: 15,
    timelineEventsCount: 28,
    kitsCount: 9,
    symbolsCount: 4,
    transparencyDocsCount: 11,
  },
  users: { total: 5, active: 4, blocked: 1, pending: 0 },
  recentAuditLogs: [],
  ownerSystemHealth: {
    emailProvider: 'SMTP',
    sentEmailsCount: 42,
    failedEmailsCount: 1,
    onboardingMode: false,
  },
};

describe('DashboardFeature', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedApi.getSummary.mockResolvedValue(sampleSummary);
  });

  it('shows backup and email configuration actions and email health exclusively to OWNER', async () => {
    mockUser = { roles: [{ name: 'OWNER', permissions: ['*'] }], canAccessAdmin: true };
    render(<DashboardFeature />);

    await waitFor(() => {
      expect(screen.getByText(DASHBOARD_FEATURE_TEXTS.KPI.NEWS_TITLE)).toBeInTheDocument();
    });

    expect(
      screen.getByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_BACKUP_OWNER),
    ).toBeInTheDocument();
    expect(
      screen.getByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_EMAIL_OWNER),
    ).toBeInTheDocument();
    expect(
      screen.getByText(DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_TITLE),
    ).toBeInTheDocument();
  });

  it('hides backup and email actions and owner email health for non-OWNER ADMIN', async () => {
    mockUser = { roles: [{ name: 'ADMIN', permissions: ['*'] }], canAccessAdmin: true };
    mockedApi.getSummary.mockResolvedValue({ ...sampleSummary, ownerSystemHealth: null });

    render(<DashboardFeature />);

    await waitFor(() => {
      expect(screen.getByText(DASHBOARD_FEATURE_TEXTS.KPI.NEWS_TITLE)).toBeInTheDocument();
    });

    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_BACKUP_OWNER),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_EMAIL_OWNER),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.INSIGHTS.OWNER_EMAIL_TITLE),
    ).not.toBeInTheDocument();
  });

  it('scopes cards and quick actions for restricted user with stadium permission group only', async () => {
    mockUser = {
      roles: [{ name: 'USER', permissions: [] }],
      permissionGroups: [
        {
          id: 'grp-stadium',
          name: 'TIME_BOCA_DO_LOBO',
          label: 'Equipe Boca do Lobo',
          permissions: ['stadium.read', 'stadium.update'],
          canAccessAdmin: true,
        },
      ],
      canAccessAdmin: true,
    };
    mockedApi.getSummary.mockResolvedValue({
      ...sampleSummary,
      nextMatch: null,
      ownerSystemHealth: null,
      recentAuditLogs: null,
    });

    render(<DashboardFeature />);

    await waitFor(() => {
      expect(
        screen.getByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_STADIUM),
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.MATCH_SECTION_TITLE),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.INSIGHTS.PORTAL_HEALTH_TITLE),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(DASHBOARD_FEATURE_TEXTS.OPERATIONS.ACTION_NEWS),
    ).not.toBeInTheDocument();
  });
});
