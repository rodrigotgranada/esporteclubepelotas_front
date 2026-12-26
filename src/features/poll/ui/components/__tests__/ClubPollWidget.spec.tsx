import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ClubPollWidget } from '../ClubPollWidget';
import { POLL_TEXTS } from '../../../constants/poll.constants';
import { pollService } from '../../../services/poll.service';
import type { Poll } from '../../../types/poll.types';

let mockAuthState: { user: Record<string, unknown> | null; token: string | null } = {
  user: null,
  token: null,
};

let mockPublicAuthEnabled = false;

jest.mock('next/link', () => {
  return function MockLink({ href, children }: { href: string; children: React.ReactNode }) {
    return <a href={href}>{children}</a>;
  };
});

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('@/store/useAuthStore', () => ({
  useAuthStore: () => mockAuthState,
}));

jest.mock('@/store/useSystemModulesStore', () => ({
  useSystemModulesStore: () => ({
    isLoaded: true,
    isModuleActive: () => true,
  }),
}));

jest.mock('@/shared/ui/providers/SettingsProvider', () => ({
  useResolvedSettings: () => ({
    clubName: 'Esporte Clube Pelotas',
    clubLogoUrl: '/images/pelotas-logo.png',
    publicAuthEnabled: mockPublicAuthEnabled,
  }),
}));

jest.mock('@/shared/hooks/useRealtimeEvents', () => ({
  useRealtimeEvents: jest.fn(),
}));

jest.mock('../../../services/poll.service', () => ({
  pollService: {
    getActivePoll: jest.fn(),
    vote: jest.fn(),
  },
}));

const mockedService = pollService as jest.Mocked<typeof pollService>;

function buildPoll(overrides: Partial<Poll> = {}): Poll {
  return {
    id: 'poll-1',
    title: 'Melhor jogador da partida?',
    onlyMembers: false,
    requireIdentification: false,
    active: true,
    totalVotes: 3,
    userHasVoted: false,
    options: [
      { id: 'opt-1', title: 'Camisa 10', votesCount: 2, displayOrder: 1, percentage: 66.7 },
      { id: 'opt-2', title: 'Goleiro', votesCount: 1, displayOrder: 2, percentage: 33.3 },
    ],
    createdAt: '2026-12-26T12:00:00Z',
    updatedAt: '2026-12-26T12:00:00Z',
    ...overrides,
  };
}

describe('ClubPollWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthState = { user: null, token: null };
    mockPublicAuthEnabled = false;
  });

  it('allows unauthenticated anonymous or identified vote on open poll when public auth is disabled', async () => {
    const initial = buildPoll({ onlyMembers: false, requireIdentification: false });
    const afterVote = buildPoll({
      onlyMembers: false,
      requireIdentification: false,
      totalVotes: 4,
      userHasVoted: true,
      userVotedOptionId: 'opt-1',
    });
    mockedService.getActivePoll.mockResolvedValue(initial);
    mockedService.vote.mockResolvedValue(afterVote);

    render(<ClubPollWidget />);

    await screen.findByText('Melhor jogador da partida?');
    expect(screen.getByText(POLL_TEXTS.VOTER_NAME_OPTIONAL_LABEL)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Camisa 10'));
    fireEvent.change(screen.getByPlaceholderText(POLL_TEXTS.VOTER_NAME_PLACEHOLDER), {
      target: { value: 'Rodrigo Granada' },
    });
    fireEvent.click(screen.getByText(POLL_TEXTS.CONFIRM_VOTE_BUTTON));

    await waitFor(() => {
      expect(mockedService.vote).toHaveBeenCalledWith('poll-1', {
        optionId: 'opt-1',
        voterName: 'Rodrigo Granada',
      });
    });
    expect(await screen.findByText(POLL_TEXTS.VOTE_RECORDED)).toBeInTheDocument();
  });

  it('requires full name when open poll is configured with requireIdentification=true', async () => {
    mockedService.getActivePoll.mockResolvedValue(
      buildPoll({ onlyMembers: false, requireIdentification: true }),
    );

    render(<ClubPollWidget />);

    await screen.findByText('Melhor jogador da partida?');
    fireEvent.click(screen.getByText('Camisa 10'));

    const submitButton = screen.getByText(POLL_TEXTS.CONFIRM_VOTE_BUTTON).closest('button')!;
    expect(submitButton).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText(POLL_TEXTS.VOTER_NAME_PLACEHOLDER), {
      target: { value: 'Maria Torcedora' },
    });
    expect(submitButton).not.toBeDisabled();
  });

  it('blocks anonymous visitors on members-only poll when public auth is disabled', async () => {
    mockedService.getActivePoll.mockResolvedValue(
      buildPoll({ onlyMembers: true, requireIdentification: false }),
    );

    render(<ClubPollWidget />);

    await screen.findByText('Melhor jogador da partida?');
    expect(screen.getByText(POLL_TEXTS.CTA_PUBLIC_AUTH_DISABLED_PROMPT)).toBeInTheDocument();
    expect(screen.queryByText(POLL_TEXTS.CONFIRM_VOTE_BUTTON)).not.toBeInTheDocument();
  });

  it('requires login on open poll when public auth is enabled', async () => {
    mockPublicAuthEnabled = true;
    mockedService.getActivePoll.mockResolvedValue(
      buildPoll({ onlyMembers: false, requireIdentification: false }),
    );

    render(<ClubPollWidget />);

    await screen.findByText('Melhor jogador da partida?');
    expect(screen.getByText(POLL_TEXTS.CTA_LOGIN_TO_VOTE)).toBeInTheDocument();
    expect(screen.queryByText(POLL_TEXTS.CONFIRM_VOTE_BUTTON)).not.toBeInTheDocument();
  });
});
