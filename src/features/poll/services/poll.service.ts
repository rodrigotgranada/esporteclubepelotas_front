import { api } from '@/services/api';
import {
  Poll,
  CreatePollPayload,
  UpdatePollPayload,
  VotePollPayload,
  PollVoteRecord,
} from '../types/poll.types';

const DEVICE_TOKEN_STORAGE_KEY = 'ecp_poll_device_id';

function getOrCreatePollDeviceToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    let token = window.localStorage.getItem(DEVICE_TOKEN_STORAGE_KEY);
    if (!token || token.trim().length < 8) {
      token =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;
      window.localStorage.setItem(DEVICE_TOKEN_STORAGE_KEY, token);
    }
    return token;
  } catch {
    return undefined;
  }
}

function buildVoterHeaders(): Record<string, string> {
  const token = getOrCreatePollDeviceToken();
  return token ? { 'X-Poll-Voter-Token': token } : {};
}

export const pollService = {
  getActivePoll: async () => {
    try {
      const { data, status } = await api.get<Poll>('/polls/active', {
        headers: buildVoterHeaders(),
      });
      if (status === 204 || !data) return null;
      return data;
    } catch {
      return null;
    }
  },

  getPollById: async (id: string) => {
    const { data } = await api.get<Poll>(`/polls/${id}`, {
      headers: buildVoterHeaders(),
    });
    return data;
  },

  vote: async (pollId: string, payload: VotePollPayload) => {
    const deviceToken = getOrCreatePollDeviceToken();
    const { data } = await api.post<Poll>(
      `/polls/${pollId}/vote`,
      {
        optionId: payload.optionId,
        voterName: payload.voterName?.trim() || undefined,
        deviceToken,
      },
      { headers: buildVoterHeaders() },
    );
    return data;
  },

  // Admin
  getAllAdmin: async () => {
    const { data } = await api.get<Poll[]>('/admin/polls');
    return data;
  },

  getVotesAdmin: async (id: string) => {
    const { data } = await api.get<PollVoteRecord[]>(`/admin/polls/${id}/votes`);
    return data;
  },

  create: async (payload: CreatePollPayload) => {
    const { data } = await api.post<Poll>('/admin/polls', payload);
    return data;
  },

  update: async (id: string, payload: UpdatePollPayload) => {
    const { data } = await api.put<Poll>(`/admin/polls/${id}`, payload);
    return data;
  },

  toggleActive: async (id: string) => {
    const { data } = await api.patch<Poll>(`/admin/polls/${id}/toggle-active`);
    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/admin/polls/${id}`);
  },
};

