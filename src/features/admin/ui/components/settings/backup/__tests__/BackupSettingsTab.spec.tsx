import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BackupSettingsTab } from '../BackupSettingsTab';
import { BACKUP_SETTINGS_TEXTS } from '../BackupSettingsTab.constants';
import { databaseBackupApi } from '@/shared/api/database-backup.api';

jest.mock('@/shared/api/database-backup.api', () => ({
  databaseBackupApi: {
    getConfig: jest.fn(),
    triggerEmailBackup: jest.fn(),
  },
}));

jest.mock('@/store/useAuthStore', () => ({
  useAuthStore: () => ({
    user: {
      email: 'owner@ecpelotas.com.br',
    },
  }),
}));

const mockedApi = databaseBackupApi as jest.Mocked<typeof databaseBackupApi>;

describe('BackupSettingsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedApi.getConfig.mockResolvedValue({
      defaultTargetEmail: 'esporteclubepelotasadmin@gmail.com',
      provider: 'RESEND',
      onboardingMode: true,
    });
  });

  it('pre-fills configured server backup email and triggers database backup with confirmed summary', async () => {
    mockedApi.triggerEmailBackup.mockResolvedValue({
      recipientEmail: 'esporteclubepelotasadmin@gmail.com',
      filename: 'ecpelotas_db_20261226_140000.zip',
      sizeBytes: 64512,
      provider: 'RESEND',
      executedAt: '2026-12-26T14:00:00Z',
      message: 'Backup enviado com sucesso.',
    });

    render(<BackupSettingsTab />);

    const input = screen.getByPlaceholderText(
      BACKUP_SETTINGS_TEXTS.FIELD_TARGET_EMAIL_PLACEHOLDER,
    ) as HTMLInputElement;

    await waitFor(() => {
      expect(input.value).toBe('esporteclubepelotasadmin@gmail.com');
    });
    expect(
      screen.getByText(BACKUP_SETTINGS_TEXTS.ONBOARDING_WARNING_TITLE),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: BACKUP_SETTINGS_TEXTS.BUTTON_TRIGGER }),
    );

    await waitFor(() => {
      expect(mockedApi.triggerEmailBackup).toHaveBeenCalledWith(
        'esporteclubepelotasadmin@gmail.com',
      );
    });

    expect(
      await screen.findByText(BACKUP_SETTINGS_TEXTS.LAST_RESULT_TITLE),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ecpelotas_db_20261226_140000\.zip/),
    ).toBeInTheDocument();
  });

  it('displays friendly inline error banner when backup delivery fails', async () => {
    mockedApi.triggerEmailBackup.mockRejectedValue({
      response: {
        data: {
          message: 'O Resend está em modo de testes e só permite envios para o e-mail dono da conta.',
        },
      },
    });

    render(<BackupSettingsTab />);

    await waitFor(() => {
      expect(mockedApi.getConfig).toHaveBeenCalled();
    });

    fireEvent.click(
      screen.getByRole('button', { name: BACKUP_SETTINGS_TEXTS.BUTTON_TRIGGER }),
    );

    expect(
      await screen.findByText(BACKUP_SETTINGS_TEXTS.ERROR_BANNER_TITLE),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'O Resend está em modo de testes e só permite envios para o e-mail dono da conta.',
      ),
    ).toBeInTheDocument();
  });
});
