import { api } from '@/services/api';
import type { AiChatResponse } from '@/features/ai-assistant';

export type AiPendingActionStatus = 'AGUARDANDO_APROVACAO' | 'APROVADO' | 'REJEITADO';

export interface AiPendingActionItem {
  id: string;
  traceId?: string | null;
  actionType: string;
  targetMatchId?: string | null;
  status: AiPendingActionStatus;
  proposedTitle: string;
  proposedSubtitle?: string | null;
  proposedSummary?: string | null;
  proposedContent?: Record<string, unknown> | null;
  categoryId?: string | null;
  requestedByUserId?: string | null;
  reviewedByUserId?: string | null;
  createdNewsArticleId?: string | null;
  reviewNotes?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface AiPendingActionsPage {
  data: AiPendingActionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DailyAiMetricPoint {
  date: string;
  executions: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
}

export type AiProviderType = 'MOCK' | 'GEMINI' | 'GROQ';

export interface AiMetricsSummary {
  assistantEnabled: boolean;
  activeProvider: AiProviderType | string;
  activeModel: string;
  geminiConfigured: boolean;
  groqConfigured: boolean;
  totalExecutions: number;
  totalEstimatedCostUsd: number;
  averageLatencyMs: number;
  averageTtftMs: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  toolSuccessRate: number;
  guardrailBlockRate: number;
  fallbackRate: number;
  averageGroundednessScore: number;
  circuitBreakerState: string;
  dailySeries: DailyAiMetricPoint[];
}

export interface PostMatchDraftPayload {
  matchId: string;
  categoryId?: string;
  tone?: string;
}

export interface ReviewActionPayload {
  categoryId?: string;
  notes?: string;
}

export const adminAiService = {
  requestPostMatchDraft: async (payload: PostMatchDraftPayload): Promise<AiChatResponse> => {
    const response = await api.post<AiChatResponse>('/ai/assistant/admin/post-match-draft', payload);
    return response.data;
  },

  listActions: async (params?: {
    status?: AiPendingActionStatus | '';
    page?: number;
    limit?: number;
  }): Promise<AiPendingActionsPage> => {
    const cleanParams = {
      ...(params?.status ? { status: params.status } : {}),
      page: params?.page ?? 1,
      limit: params?.limit ?? 15,
    };
    const response = await api.get<AiPendingActionsPage>('/ai/assistant/admin/actions', {
      params: cleanParams,
    });
    return response.data;
  },

  approveAction: async (
    actionId: string,
    payload?: ReviewActionPayload,
  ): Promise<AiPendingActionItem> => {
    const response = await api.post<AiPendingActionItem>(
      `/ai/assistant/admin/actions/${actionId}/approve`,
      payload || {},
    );
    return response.data;
  },

  rejectAction: async (
    actionId: string,
    payload?: { notes?: string },
  ): Promise<AiPendingActionItem> => {
    const response = await api.post<AiPendingActionItem>(
      `/ai/assistant/admin/actions/${actionId}/reject`,
      payload || {},
    );
    return response.data;
  },

  getMetricsSummary: async (days = 14): Promise<AiMetricsSummary> => {
    const response = await api.get<AiMetricsSummary>('/ai/assistant/admin/metrics/summary', {
      params: { days },
    });
    return response.data;
  },

  toggleAssistant: async (enabled: boolean): Promise<{ enabled: boolean }> => {
    const response = await api.put<{ enabled: boolean }>('/ai/assistant/admin/toggle', { enabled });
    return response.data;
  },

  switchProvider: async (provider: AiProviderType): Promise<{
    activeProvider: string;
    activeModel: string;
    geminiConfigured: boolean;
    groqConfigured: boolean;
  }> => {
    const response = await api.put('/ai/assistant/admin/provider', { provider });
    return response.data;
  },
};
