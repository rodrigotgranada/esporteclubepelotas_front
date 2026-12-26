import { api } from '@/services/api';

export interface DatabaseBackupTriggerResult {
  recipientEmail: string;
  filename: string;
  sizeBytes: number;
  provider: string;
  executedAt: string;
  message: string;
}

export interface DatabaseBackupConfigResult {
  defaultTargetEmail: string;
  provider: string;
  onboardingMode: boolean;
}

export const databaseBackupApi = {
  getConfig: async (): Promise<DatabaseBackupConfigResult> => {
    const response = await api.get('/admin/database-backup/config');
    return response.data;
  },
  triggerEmailBackup: async (targetEmail?: string): Promise<DatabaseBackupTriggerResult> => {
    const cleanEmail = targetEmail?.trim();
    const response = await api.post('/admin/database-backup/trigger', cleanEmail ? { targetEmail: cleanEmail } : {});
    return response.data;
  },
};
