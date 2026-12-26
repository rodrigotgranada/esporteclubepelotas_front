import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { EmailSettingsTab } from '../EmailSettingsTab';
import { EMAIL_SETTINGS_TEXTS } from '../EmailSettingsTab.constants';
import { emailSettingsApi } from '@/shared/api/email-settings.api';

jest.mock('@/shared/api/email-settings.api', () => ({
  emailSettingsApi: {
    getSettings: jest.fn(),
    updateSettings: jest.fn(),
    sendTestEmail: jest.fn(),
    getDeliveryLogs: jest.fn().mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 8,
      totalPages: 1,
      totalSent: 0,
      totalFailed: 0,
      totalMocked: 0,
    }),
  },
}));

const mockedApi = emailSettingsApi as jest.Mocked<typeof emailSettingsApi>;

describe('EmailSettingsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Resend fields when RESEND is active, disables test when dirty, and switches to SMTP', async () => {
    mockedApi.getSettings.mockResolvedValue({
      configured: true,
      usingEnvFallback: false,
      provider: 'RESEND',
      fromName: 'Esporte Clube Pelotas',
      fromEmail: 'contato@ecpelotas.com.br',
      replyToEmail: null,
      hasResendApiKey: true,
      resendApiKeyMasked: 're_••••••456',
      smtpPreset: 'MICROSOFT_365',
      smtpHost: 'smtp.office365.com',
      smtpPort: 587,
      smtpSecurity: 'STARTTLS',
      smtpUsername: '',
      hasSmtpPassword: false,
    });

    render(<EmailSettingsTab />);

    await waitFor(() => {
      expect(screen.getByText(EMAIL_SETTINGS_TEXTS.TITLE)).toBeInTheDocument();
    });

    expect(screen.getByText(EMAIL_SETTINGS_TEXTS.SECTION_RESEND_TITLE)).toBeInTheDocument();
    expect(screen.queryByText(EMAIL_SETTINGS_TEXTS.SECTION_SMTP_TITLE)).not.toBeInTheDocument();

    const testBtn = screen.getByRole('button', { name: EMAIL_SETTINGS_TEXTS.BTN_SEND_TEST });
    expect(testBtn).not.toBeDisabled();

    // Clear saved Resend key marks form dirty and shows pending-removal notice
    const clearKeyBtn = screen.getByRole('button', { name: EMAIL_SETTINGS_TEXTS.BTN_CLEAR_KEY });
    fireEvent.click(clearKeyBtn);
    await waitFor(() => {
      expect(screen.getByText(EMAIL_SETTINGS_TEXTS.KEY_WILL_CLEAR)).toBeInTheDocument();
      expect(screen.getByText(EMAIL_SETTINGS_TEXTS.TEST_UNSAVED_WARNING)).toBeInTheDocument();
      expect(testBtn).toBeDisabled();
    });

    // Switch provider to SMTP
    const selectTriggers = screen.getAllByRole('button');
    const providerTrigger = selectTriggers.find((b) =>
      b.textContent?.includes(EMAIL_SETTINGS_TEXTS.PROVIDER_RESEND),
    );
    expect(providerTrigger).toBeDefined();
    fireEvent.click(providerTrigger!);
    const smtpOptions = screen.getAllByText(EMAIL_SETTINGS_TEXTS.PROVIDER_SMTP);
    fireEvent.click(smtpOptions[smtpOptions.length - 1]);

    await waitFor(() => {
      expect(screen.getByText(EMAIL_SETTINGS_TEXTS.SECTION_SMTP_TITLE)).toBeInTheDocument();
    });
    expect(screen.queryByText(EMAIL_SETTINGS_TEXTS.SECTION_RESEND_TITLE)).not.toBeInTheDocument();
    expect(screen.getByDisplayValue('smtp.office365.com')).toBeInTheDocument();
  });
});
