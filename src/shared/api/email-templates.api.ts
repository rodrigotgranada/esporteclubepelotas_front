import { api } from '@/services/api';

export interface EmailTemplate {
  id: string;
  templateKey: string;
  name: string;
  description?: string | null;
  subject: string;
  preheader?: string | null;
  headerBgColor: string;
  accentColor: string;
  headerTitle: string;
  headerSubtitle?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string | null;
  ctaUrlPlaceholder?: string | null;
  footerText?: string | null;
  availableVariables: string[];
  active: boolean;
  updatedAt?: string;
}

export interface UpdateEmailTemplatePayload {
  subject: string;
  preheader?: string;
  headerBgColor: string;
  accentColor: string;
  headerTitle: string;
  headerSubtitle?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrlPlaceholder?: string;
  footerText?: string;
  active: boolean;
}

export interface EmailTemplatePreviewResponse {
  templateKey: string;
  subject: string;
  html: string;
}

export const emailTemplatesApi = {
  listTemplates: async (): Promise<EmailTemplate[]> => {
    const response = await api.get<EmailTemplate[]>('/admin/email-templates');
    return response.data;
  },

  getTemplate: async (key: string): Promise<EmailTemplate> => {
    const response = await api.get<EmailTemplate>(`/admin/email-templates/${encodeURIComponent(key)}`);
    return response.data;
  },

  updateTemplate: async (
    key: string,
    payload: UpdateEmailTemplatePayload,
  ): Promise<EmailTemplate> => {
    const response = await api.put<EmailTemplate>(
      `/admin/email-templates/${encodeURIComponent(key)}`,
      payload,
    );
    return response.data;
  },

  resetTemplate: async (key: string): Promise<EmailTemplate> => {
    const response = await api.post<EmailTemplate>(
      `/admin/email-templates/${encodeURIComponent(key)}/reset`,
    );
    return response.data;
  },

  previewTemplate: async (
    key: string,
    payload: UpdateEmailTemplatePayload,
  ): Promise<EmailTemplatePreviewResponse> => {
    const response = await api.post<EmailTemplatePreviewResponse>(
      `/admin/email-templates/${encodeURIComponent(key)}/preview`,
      payload,
    );
    return response.data;
  },

  sendTemplateTest: async (key: string, targetEmail: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      `/admin/email-templates/${encodeURIComponent(key)}/test`,
      { targetEmail },
    );
    return response.data;
  },
};
