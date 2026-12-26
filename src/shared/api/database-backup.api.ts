import { api } from '@/services/api';

export interface DatabaseBackupTriggerResult {
  recipientEmail: string;
  filename: string;
  sizeBytes: number;
  provider: string;
  executedAt: string;
  message: string;
}

export const databaseBackupApi = {
  triggerEmailBackup: async (targetEmail?: string): Promise<DatabaseBackupTriggerResult> => {
    const cleanEmail = targetEmail?.trim();
    const response = await api.post('/admin/database-backup/trigger', cleanEmail ? { targetEmail: cleanEmail } : {});
    return response.data;
  },
};
