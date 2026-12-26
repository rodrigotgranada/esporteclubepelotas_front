'use client';

import React from 'react';
import { AlertTriangle, Database, MailCheck, Send, Shield } from 'lucide-react';
import {
  Badge,
  Button,
  DateText,
  Form,
  FormField,
  Input,
  LayoutContainer,
  Text,
  Title,
} from '@/shared/ui/components';
import { useBackupSettingsTab } from '@/features/admin/hooks/settings/useBackupSettingsTab';
import { BACKUP_SETTINGS_TEXTS } from './BackupSettingsTab.constants';

export const BackupSettingsTab = () => {
  const {
    form,
    isSending,
    lastBackup,
    backupConfig,
    errorMessage,
    handleTriggerBackup,
    formatBytesToKb,
  } = useBackupSettingsTab();

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <LayoutContainer className="animate-in fade-in duration-300 space-y-6">
      <LayoutContainer className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
        <LayoutContainer className="space-y-1 max-w-2xl">
          <LayoutContainer className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-primary shrink-0" />
            <Title level="h2" className="text-xl font-bold text-text-primary">
              {BACKUP_SETTINGS_TEXTS.TITLE}
            </Title>
            <Badge variant="primary" size="sm">
              <Shield className="w-3 h-3 mr-1" />
              <Text as="span">{BACKUP_SETTINGS_TEXTS.OWNER_BADGE}</Text>
            </Badge>
          </LayoutContainer>
          <Text className="text-sm text-text-secondary">
            {BACKUP_SETTINGS_TEXTS.SUBTITLE}
          </Text>
        </LayoutContainer>
      </LayoutContainer>

      <Form
        onSubmit={handleTriggerBackup}
        className="p-5 sm:p-6 rounded-2xl border border-border bg-surface/60 space-y-5"
      >
        <FormField
          label={BACKUP_SETTINGS_TEXTS.FIELD_TARGET_EMAIL_LABEL}
          error={errors.targetEmail?.message}
        >
          <Input
            type="email"
            placeholder={BACKUP_SETTINGS_TEXTS.FIELD_TARGET_EMAIL_PLACEHOLDER}
            disabled={isSending}
            {...register('targetEmail')}
          />
        </FormField>

        <Text className="text-xs text-text-secondary leading-relaxed">
          {BACKUP_SETTINGS_TEXTS.FIELD_TARGET_EMAIL_HINT}
        </Text>

        {backupConfig?.onboardingMode && (
          <LayoutContainer className="p-3.5 rounded-xl border border-primary/35 bg-primary/10 space-y-1">
            <Text className="text-xs font-bold text-primary">
              {BACKUP_SETTINGS_TEXTS.ONBOARDING_WARNING_TITLE}
            </Text>
            <Text className="text-xs text-text-secondary leading-relaxed">
              {BACKUP_SETTINGS_TEXTS.ONBOARDING_WARNING_DESC}
            </Text>
          </LayoutContainer>
        )}

        <LayoutContainer className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSending}
            disabled={isSending}
            leftIcon={<Send className="w-4 h-4" />}
          >
            {isSending
              ? BACKUP_SETTINGS_TEXTS.BUTTON_SENDING
              : BACKUP_SETTINGS_TEXTS.BUTTON_TRIGGER}
          </Button>
        </LayoutContainer>
      </Form>

      {errorMessage && (
        <LayoutContainer className="p-4 sm:p-5 rounded-2xl border border-[#ea580c]/40 bg-[#ea580c]/10 space-y-1.5">
          <LayoutContainer className="flex items-center gap-2 text-[#ea580c] font-bold text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <Text as="span">{BACKUP_SETTINGS_TEXTS.ERROR_BANNER_TITLE}</Text>
          </LayoutContainer>
          <Text className="text-xs sm:text-sm text-text-primary leading-relaxed break-words">
            {errorMessage}
          </Text>
        </LayoutContainer>
      )}

      {lastBackup && (
        <LayoutContainer className="p-5 rounded-2xl border border-success/40 bg-success/10 space-y-2">
          <LayoutContainer className="flex items-center gap-2 text-success font-bold text-sm">
            <MailCheck className="w-4 h-4 shrink-0" />
            <Text as="span">{BACKUP_SETTINGS_TEXTS.LAST_RESULT_TITLE}</Text>
          </LayoutContainer>
          <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-text-primary pt-1">
            <Text>
              <Text as="span" className="text-text-secondary font-semibold">
                {BACKUP_SETTINGS_TEXTS.LAST_RESULT_FILE}{' '}
              </Text>
              {lastBackup.filename} ({formatBytesToKb(lastBackup.sizeBytes)})
            </Text>
            <Text>
              <Text as="span" className="text-text-secondary font-semibold">
                {BACKUP_SETTINGS_TEXTS.LAST_RESULT_EMAIL}{' '}
              </Text>
              {lastBackup.recipientEmail}
            </Text>
            <Text>
              <Text as="span" className="text-text-secondary font-semibold">
                {BACKUP_SETTINGS_TEXTS.LAST_RESULT_PROVIDER}{' '}
              </Text>
              {lastBackup.provider}
            </Text>
            <Text>
              <Text as="span" className="text-text-secondary font-semibold">
                {BACKUP_SETTINGS_TEXTS.LAST_RESULT_DATE}{' '}
              </Text>
              <DateText date={lastBackup.executedAt} format="datetime" />
            </Text>
          </LayoutContainer>
        </LayoutContainer>
      )}

      <LayoutContainer className="p-4 rounded-xl border border-primary/25 bg-primary/5 space-y-1">
        <Text className="text-xs font-bold text-primary uppercase tracking-wider">
          {BACKUP_SETTINGS_TEXTS.NOTE_TITLE}
        </Text>
        <Text className="text-xs text-text-secondary leading-relaxed">
          {BACKUP_SETTINGS_TEXTS.NOTE_BODY}
        </Text>
      </LayoutContainer>
    </LayoutContainer>
  );
};
