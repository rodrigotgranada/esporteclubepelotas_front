import { api } from '@/services/api';

export type WorkflowExecutionStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'FAILED_RECOVERABLE'
  | 'COMPLETED'
  | 'DEAD_LETTER';

export interface WorkflowExecutionItem {
  id: string;
  workflowType: string;
  businessKey: string;
  currentStep: string;
  status: WorkflowExecutionStatus;
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: string | null;
  lastError?: string | null;
  errorStackTrace?: string | null;
  payload?: Record<string, unknown> | null;
  stepState?: Record<string, unknown> | null;
  traceId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecutionsPage {
  data: WorkflowExecutionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const adminWorkflowsService = {
  listExecutions: async (params?: {
    status?: WorkflowExecutionStatus | '';
    workflowType?: string;
    page?: number;
    limit?: number;
  }): Promise<WorkflowExecutionsPage> => {
    const cleanParams = {
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.workflowType ? { workflowType: params.workflowType } : {}),
      page: params?.page ?? 1,
      limit: params?.limit ?? 15,
    };
    const response = await api.get<WorkflowExecutionsPage>('/admin/workflows', {
      params: cleanParams,
    });
    return response.data;
  },

  listDeadLetter: async (params?: {
    workflowType?: string;
    page?: number;
    limit?: number;
  }): Promise<WorkflowExecutionsPage> => {
    const cleanParams = {
      ...(params?.workflowType ? { workflowType: params.workflowType } : {}),
      page: params?.page ?? 1,
      limit: params?.limit ?? 15,
    };
    const response = await api.get<WorkflowExecutionsPage>('/admin/workflows/dead-letter', {
      params: cleanParams,
    });
    return response.data;
  },

  getExecution: async (id: string): Promise<WorkflowExecutionItem> => {
    const response = await api.get<WorkflowExecutionItem>(`/admin/workflows/${id}`);
    return response.data;
  },

  reprocessExecution: async (
    id: string,
    resetAttempts = true,
  ): Promise<WorkflowExecutionItem> => {
    const response = await api.post<WorkflowExecutionItem>(
      `/admin/workflows/${id}/reprocess`,
      null,
      { params: { resetAttempts } },
    );
    return response.data;
  },
};
