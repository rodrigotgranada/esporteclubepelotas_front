'use client';

import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import {
  emailSettingsApi,
  EmailProviderType,
  SmtpPresetType,
  SmtpSecurityMode,
} from '@/shared/api/email-settings.api';
import {
  emailSettingsSchema,
  EmailSettingsFormData,
} from '@/features/admin/schemas/settings/email-settings.schema';
import { EMAIL_SETTINGS_TEXTS } from '@/features/admin/ui/components/settings/email/EmailSettingsTab.constants';

const SMTP_PRESET_DEFAULTS: Record<
  SmtpPresetType,
  { host?: string; port?: number; security?: SmtpSecurityMode }
> = {
  MICROSOFT_365: { host: 'smtp.office365.com', port: 587, security: 'STARTTLS' },
  GMAIL: { host: 'smtp.gmail.com', port: 587, security: 'STARTTLS' },
  CUSTOM: {},
};

export const useEmailSettingsTab = () => {
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [usingEnvFallback, setUsingEnvFallback] = useState(false);
  const [maskedResendKey, setMaskedResendKey] = useState<string | null>(null);
  const [testTargetEmail, setTestTargetEmail] = useState('');
  const [testError, setTestError] = useState<string | null>(null);
  const [logsRefreshSignal, setLogsRefreshSignal] = useState(0);

  const form = useForm<EmailSettingsFormData>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      provider: 'RESEND',
      fromName: 'Esporte Clube Pelotas',
      fromEmail: 'atendimento@esporteclubepelotas.com.br',
      replyToEmail: '',
      resendApiKey: '',
      hasExistingResendKey: false,
      clearResendApiKey: false,
      smtpPreset: 'MICROSOFT_365',
      smtpHost: 'smtp.office365.com',
      smtpPort: 587,
      smtpSecurity: 'STARTTLS',
      smtpUsername: '',
      smtpPassword: '',
      hasExistingSmtpPassword: false,
      clearSmtpPassword: false,
    },
  });

  const {
    reset,
    setValue,
    watch,
    formState: { isDirty },
  } = form;

  const loadSettings = useCallback(async () => {
    setIsFetching(true);
    try {
      const data = await emailSettingsApi.getSettings();
      setUsingEnvFallback(Boolean(data.usingEnvFallback));
      setMaskedResendKey(data.resendApiKeyMasked || null);
      reset({
        provider: data.provider || 'RESEND',
        fromName: data.fromName || 'Esporte Clube Pelotas',
        fromEmail: data.fromEmail || 'atendimento@esporteclubepelotas.com.br',
        replyToEmail: data.replyToEmail || '',
        resendApiKey: '',
        hasExistingResendKey: Boolean(data.hasResendApiKey),
        clearResendApiKey: false,
        smtpPreset: data.smtpPreset || 'MICROSOFT_365',
        smtpHost: data.smtpHost || 'smtp.office365.com',
        smtpPort: data.smtpPort || 587,
        smtpSecurity: data.smtpSecurity || 'STARTTLS',
        smtpUsername: data.smtpUsername || '',
        smtpPassword: '',
        hasExistingSmtpPassword: Boolean(data.hasSmtpPassword),
        clearSmtpPassword: false,
      });
    } catch {
      toast.error(EMAIL_SETTINGS_TEXTS.LOAD_ERROR);
    } finally {
      setIsFetching(false);
    }
  }, [reset]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleProviderChange = (nextProvider: EmailProviderType) => {
    setValue('provider', nextProvider, { shouldValidate: true, shouldDirty: true });
  };

  const handleSmtpPresetChange = (preset: SmtpPresetType) => {
    setValue('smtpPreset', preset, { shouldValidate: true, shouldDirty: true });
    const defaults = SMTP_PRESET_DEFAULTS[preset];
    if (defaults.host) setValue('smtpHost', defaults.host, { shouldValidate: true, shouldDirty: true });
    if (defaults.port) setValue('smtpPort', defaults.port, { shouldValidate: true, shouldDirty: true });
    if (defaults.security) setValue('smtpSecurity', defaults.security, { shouldValidate: true, shouldDirty: true });
  };

  const handleClearResendKey = () => {
    setValue('resendApiKey', '', { shouldDirty: true });
    setValue('clearResendApiKey', true, { shouldDirty: true, shouldValidate: true });
    setMaskedResendKey(null);
  };

  const handleClearSmtpPassword = () => {
    setValue('smtpPassword', '', { shouldDirty: true });
    setValue('clearSmtpPassword', true, { shouldDirty: true, shouldValidate: true });
  };

  const handleSave = form.handleSubmit(async (data) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const hasNewResendKey = Boolean(data.resendApiKey.trim());
      const hasNewSmtpPass = Boolean(data.smtpPassword);
      const updated = await emailSettingsApi.updateSettings({
        provider: data.provider,
        fromName: data.fromName.trim(),
        fromEmail: data.fromEmail.trim(),
        replyToEmail: data.replyToEmail.trim() || undefined,
        resendApiKey: data.resendApiKey.trim() || undefined,
        clearResendApiKey: !hasNewResendKey && data.clearResendApiKey ? true : undefined,
        smtpPreset: data.smtpPreset,
        smtpHost: data.smtpHost.trim() || undefined,
        smtpPort: data.smtpPort,
        smtpSecurity: data.smtpSecurity,
        smtpUsername: data.smtpUsername.trim() || undefined,
        smtpPassword: data.smtpPassword || undefined,
        clearSmtpPassword: !hasNewSmtpPass && data.clearSmtpPassword ? true : undefined,
      });
      setUsingEnvFallback(Boolean(updated.usingEnvFallback));
      setMaskedResendKey(updated.resendApiKeyMasked || null);
      reset({
        provider: updated.provider,
        fromName: updated.fromName,
        fromEmail: updated.fromEmail,
        replyToEmail: updated.replyToEmail || '',
        resendApiKey: '',
        hasExistingResendKey: Boolean(updated.hasResendApiKey),
        clearResendApiKey: false,
        smtpPreset: updated.smtpPreset,
        smtpHost: updated.smtpHost || '',
        smtpPort: updated.smtpPort,
        smtpSecurity: updated.smtpSecurity,
        smtpUsername: updated.smtpUsername || '',
        smtpPassword: '',
        hasExistingSmtpPassword: Boolean(updated.hasSmtpPassword),
        clearSmtpPassword: false,
      });
      toast.success(EMAIL_SETTINGS_TEXTS.SAVE_SUCCESS);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_SETTINGS_TEXTS.SAVE_ERROR;
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  });

  const handleTestEmailChange = (value: string) => {
    setTestTargetEmail(value);
    if (testError) setTestError(null);
  };

  const handleSendTestEmail = async () => {
    if (isDirty) {
      toast.error(EMAIL_SETTINGS_TEXTS.TEST_UNSAVED_WARNING);
      return;
    }
    const email = testTargetEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setTestError(EMAIL_SETTINGS_TEXTS.TEST_REQUIRED);
      return;
    }
    if (isTesting) return;

    setIsTesting(true);
    setTestError(null);
    try {
      const res = await emailSettingsApi.sendTestEmail(email);
      toast.success(res.message || EMAIL_SETTINGS_TEXTS.TEST_SUCCESS);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_SETTINGS_TEXTS.TEST_ERROR;
      toast.error(msg);
    } finally {
      setIsTesting(false);
      setLogsRefreshSignal((prev) => prev + 1);
    }
  };

  const provider = watch('provider');
  const smtpPreset = watch('smtpPreset');
  const hasExistingResendKey = watch('hasExistingResendKey');
  const clearResendApiKey = watch('clearResendApiKey');
  const hasExistingSmtpPassword = watch('hasExistingSmtpPassword');
  const clearSmtpPassword = watch('clearSmtpPassword');

  return {
    form,
    isFetching,
    isSaving,
    isTesting,
    isDirty,
    usingEnvFallback,
    maskedResendKey,
    provider,
    smtpPreset,
    hasExistingResendKey,
    clearResendApiKey,
    hasExistingSmtpPassword,
    clearSmtpPassword,
    testTargetEmail,
    testError,
    logsRefreshSignal,
    handleProviderChange,
    handleSmtpPresetChange,
    handleClearResendKey,
    handleClearSmtpPassword,
    handleSave,
    handleTestEmailChange,
    handleSendTestEmail,
  };
};
