import { api } from '@/services/api';

export type EmailProviderType = 'MOCK' | 'RESEND' | 'SMTP';
export type SmtpPresetType = 'MICROSOFT_365' | 'GMAIL' | 'CUSTOM';
export type SmtpSecurityMode = 'STARTTLS' | 'SSL_TLS' | 'NONE';
export type EmailDeliveryStatus = 'SENT' | 'FAILED' | 'MOCKED';

export interface EmailDeliveryLogItem {
  id: string;
  templateType: string | null;
  recipientMasked: string;
  subject: string;
  provider: EmailProviderType;
  status: EmailDeliveryStatus;
  errorMessage?: string | null;
  createdAt: string;
}

export interface EmailDeliveryLogsResponse {
  items: EmailDeliveryLogItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  totalSent: number;
  totalFailed: number;
  totalMocked: number;
}

export interface EmailSettingsResponse {
  isConfigured?: boolean;
  configured?: boolean;
  usingEnvFallback: boolean;
  provider: EmailProviderType;
  fromName: string;
  fromEmail: string;
  replyToEmail?: string | null;
  hasResendApiKey: boolean;
  resendApiKeyMasked?: string | null;
  smtpPreset: SmtpPresetType;
  smtpHost?: string | null;
  smtpPort: number;
  smtpSecurity: SmtpSecurityMode;
  smtpUsername?: string | null;
  hasSmtpPassword: boolean;
  updatedAt?: string;
}

export interface UpdateEmailSettingsPayload {
  provider: EmailProviderType;
  fromName: string;
  fromEmail: string;
  replyToEmail?: string;
  resendApiKey?: string;
  clearResendApiKey?: boolean;
  smtpPreset?: SmtpPresetType;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecurity?: SmtpSecurityMode;
  smtpUsername?: string;
  smtpPassword?: string;
  clearSmtpPassword?: boolean;
}

export const emailSettingsApi = {
  getSettings: async (): Promise<EmailSettingsResponse> => {
    const response = await api.get<EmailSettingsResponse>('/admin/email-settings');
    return response.data;
  },

  updateSettings: async (payload: UpdateEmailSettingsPayload): Promise<EmailSettingsResponse> => {
    const response = await api.put<EmailSettingsResponse>('/admin/email-settings', payload);
    return response.data;
  },

  sendTestEmail: async (targetEmail: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>('/admin/email-settings/test', {
      targetEmail,
    });
    return response.data;
  },

  getDeliveryLogs: async (params?: {
    page?: number;
    limit?: number;
    status?: EmailDeliveryStatus | 'ALL';
  }): Promise<EmailDeliveryLogsResponse> => {
    const query: Record<string, string | number> = {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
    };
    if (params?.status && params.status !== 'ALL') {
      query.status = params.status;
    }
    const response = await api.get<EmailDeliveryLogsResponse>('/admin/email-settings/logs', {
      params: query,
    });
    return response.data;
  },
};
