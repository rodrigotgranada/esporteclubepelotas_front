import { api } from '@/services/api';

export interface AiChatResponse {
  traceId: string;
  answer: string;
  toolUsed?: string | null;
  toolExecutionSuccess: boolean;
  guardrailBlocked: boolean;
  guardrailReason?: string | null;
  fallbackUsed: boolean;
  groundednessScore?: number | null;
  promptVersion?: string;
  modelName?: string;
  latencyMs: number;
  toolData?: Record<string, unknown> | null;
}

export const aiAssistantService = {
  sendMessage: async (prompt: string): Promise<AiChatResponse> => {
    const response = await api.post<AiChatResponse>('/ai/assistant/chat', { prompt });
    return response.data;
  },
};
