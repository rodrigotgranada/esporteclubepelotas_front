import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import {
  databaseBackupApi,
  type DatabaseBackupConfigResult,
  type DatabaseBackupTriggerResult,
} from '@/shared/api/database-backup.api';
import { getApiErrorMessage } from '@/shared/utils';
import {
  backupSettingsSchema,
  type BackupSettingsFormData,
} from '../../schemas/settings/backup-settings.schema';
import { BACKUP_SETTINGS_TEXTS } from '../../ui/components/settings/backup/BackupSettingsTab.constants';

export const useBackupSettingsTab = () => {
  const { user } = useAuthStore();
  const [isSending, setIsSending] = useState(false);
  const [lastBackup, setLastBackup] = useState<DatabaseBackupTriggerResult | null>(null);
  const [backupConfig, setBackupConfig] = useState<DatabaseBackupConfigResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const form = useForm<BackupSettingsFormData>({
    resolver: zodResolver(backupSettingsSchema),
    defaultValues: {
      targetEmail: user?.email || '',
    },
  });

  useEffect(() => {
    let mounted = true;
    const loadConfig = async () => {
      try {
        const config = await databaseBackupApi.getConfig();
        if (!mounted) return;
        setBackupConfig(config);
        if (config.defaultTargetEmail && !form.formState.dirtyFields.targetEmail) {
          form.setValue('targetEmail', config.defaultTargetEmail, { shouldDirty: false });
        }
      } catch {
        const currentEmail = form.getValues('targetEmail');
        if (mounted && !currentEmail && user?.email) {
          form.setValue('targetEmail', user.email, { shouldDirty: false });
        }
      }
    };
    loadConfig();
    return () => {
      mounted = false;
    };
  }, [user?.email, form]);

  const handleTriggerBackup = form.handleSubmit(async (data) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsSending(true);
    setErrorMessage(null);

    try {
      const result = await databaseBackupApi.triggerEmailBackup(data.targetEmail);
      setLastBackup(result);
      toast.success(result.message || BACKUP_SETTINGS_TEXTS.TOAST_SUCCESS);
    } catch (error) {
      const friendlyError = getApiErrorMessage(error, BACKUP_SETTINGS_TEXTS.TOAST_ERROR_FALLBACK);
      setErrorMessage(friendlyError);
      toast.error(friendlyError);
    } finally {
      inFlightRef.current = false;
      setIsSending(false);
    }
  });

  const formatBytesToKb = (bytes: number): string => {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return {
    form,
    isSending,
    lastBackup,
    backupConfig,
    errorMessage,
    handleTriggerBackup,
    formatBytesToKb,
  };
};
