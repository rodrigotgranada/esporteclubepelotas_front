'use client';

import React from 'react';
import { Controller } from 'react-hook-form';
import {
  LayoutContainer,
  Text,
  Title,
  Button,
  Input,
  FormField,
  Select,
  Option,
  Badge,
  Form,
  Spinner,
} from '@/shared/ui/components';
import { Mail, Save, Send, ShieldCheck, Info, Trash2, AlertTriangle } from 'lucide-react';
import { EMAIL_SETTINGS_TEXTS } from './EmailSettingsTab.constants';
import { useEmailSettingsTab } from '@/features/admin/hooks/settings/useEmailSettingsTab';
import { EmailDeliveryLogsPanel } from './EmailDeliveryLogsPanel';
import {
  EmailProviderType,
  SmtpPresetType,
  SmtpSecurityMode,
} from '@/shared/api/email-settings.api';

export const EmailSettingsTab = () => {
  const {
    form,
    isFetching,
    isSaving,
    isTesting,
    isDirty,
    usingEnvFallback,
    maskedResendKey,
    provider,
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
  } = useEmailSettingsTab();

  const {
    register,
    control,
    formState: { errors },
  } = form;

  if (isFetching) {
    return (
      <LayoutContainer className="max-w-3xl bg-surface border border-border rounded-2xl p-10 flex items-center justify-center">
        <Spinner text={EMAIL_SETTINGS_TEXTS.LOADING} />
      </LayoutContainer>
    );
  }

  const badgeLabel =
    provider === 'RESEND'
      ? EMAIL_SETTINGS_TEXTS.BADGE_RESEND
      : provider === 'SMTP'
        ? EMAIL_SETTINGS_TEXTS.BADGE_SMTP
        : EMAIL_SETTINGS_TEXTS.BADGE_MOCK;

  return (
    <LayoutContainer className="max-w-3xl flex flex-col gap-6">
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
        <LayoutContainer className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <LayoutContainer className="flex flex-col gap-1">
            <LayoutContainer className="flex items-center gap-2">
              <Mail className="w-6 h-6 text-primary shrink-0" />
              <Title level="h2" className="text-xl font-bold text-text-primary">
                {EMAIL_SETTINGS_TEXTS.TITLE}
              </Title>
            </LayoutContainer>
            <Text as="p" className="text-sm text-text-secondary">
              {EMAIL_SETTINGS_TEXTS.DESCRIPTION}
            </Text>
          </LayoutContainer>

          <Badge
            variant={provider === 'MOCK' ? 'default' : 'success'}
            className="shrink-0 w-fit"
          >
            {badgeLabel}
          </Badge>
        </LayoutContainer>

        {usingEnvFallback && (
          <LayoutContainer className="rounded-xl border border-primary/40 bg-primary/10 p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <Text as="p" className="text-xs sm:text-sm text-text-primary">
              {EMAIL_SETTINGS_TEXTS.ENV_FALLBACK_NOTICE}
            </Text>
          </LayoutContainer>
        )}

        <Form onSubmit={handleSave} className="flex flex-col gap-6">
          <FormField
            label={EMAIL_SETTINGS_TEXTS.SECTION_PROVIDER_LABEL}
            description={EMAIL_SETTINGS_TEXTS.SECTION_PROVIDER_DESC}
            error={errors.provider?.message}
          >
            <Controller
              control={control}
              name="provider"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onChange={(e) => handleProviderChange(e.target.value as EmailProviderType)}
                  disabled={isSaving}
                >
                  <Option value="RESEND">{EMAIL_SETTINGS_TEXTS.PROVIDER_RESEND}</Option>
                  <Option value="SMTP">{EMAIL_SETTINGS_TEXTS.PROVIDER_SMTP}</Option>
                  <Option value="MOCK">{EMAIL_SETTINGS_TEXTS.PROVIDER_MOCK}</Option>
                </Select>
              )}
            />
          </FormField>

          <LayoutContainer className="border-t border-border pt-5 flex flex-col gap-4">
            <Title level="h3" className="text-sm font-bold uppercase tracking-wider text-text-secondary">
              {EMAIL_SETTINGS_TEXTS.SECTION_SENDER_TITLE}
            </Title>

            <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label={EMAIL_SETTINGS_TEXTS.FIELD_FROM_NAME_LABEL}
                error={errors.fromName?.message}
              >
                <Input
                  {...register('fromName')}
                  disabled={isSaving}
                  placeholder={EMAIL_SETTINGS_TEXTS.FIELD_FROM_NAME_PLACEHOLDER}
                />
              </FormField>

              <FormField
                label={EMAIL_SETTINGS_TEXTS.FIELD_FROM_EMAIL_LABEL}
                error={errors.fromEmail?.message}
              >
                <Input
                  {...register('fromEmail')}
                  type="email"
                  disabled={isSaving}
                  placeholder={EMAIL_SETTINGS_TEXTS.FIELD_FROM_EMAIL_PLACEHOLDER}
                />
              </FormField>
            </LayoutContainer>

            <FormField
              label={EMAIL_SETTINGS_TEXTS.FIELD_REPLY_TO_LABEL}
              error={errors.replyToEmail?.message}
            >
              <Input
                {...register('replyToEmail')}
                type="email"
                disabled={isSaving}
                placeholder={EMAIL_SETTINGS_TEXTS.FIELD_REPLY_TO_PLACEHOLDER}
              />
            </FormField>
          </LayoutContainer>

          {provider === 'RESEND' && (
            <LayoutContainer className="border-t border-border pt-5 flex flex-col gap-4">
              <LayoutContainer className="flex flex-col gap-1">
                <Title level="h3" className="text-sm font-bold uppercase tracking-wider text-text-secondary">
                  {EMAIL_SETTINGS_TEXTS.SECTION_RESEND_TITLE}
                </Title>
                <Text as="p" className="text-xs text-text-secondary">
                  {EMAIL_SETTINGS_TEXTS.SECTION_RESEND_DESC}
                </Text>
              </LayoutContainer>

              <FormField
                label={EMAIL_SETTINGS_TEXTS.FIELD_RESEND_KEY_LABEL}
                description={
                  clearResendApiKey
                    ? EMAIL_SETTINGS_TEXTS.KEY_WILL_CLEAR
                    : hasExistingResendKey
                      ? `${EMAIL_SETTINGS_TEXTS.KEY_SAVED_HINT} ${maskedResendKey || '******'}. ${EMAIL_SETTINGS_TEXTS.KEY_KEEP_OR_REPLACE}`
                      : undefined
                }
                error={errors.resendApiKey?.message}
              >
                <LayoutContainer className="flex flex-col sm:flex-row gap-2">
                  <LayoutContainer className="flex-1">
                    <Input
                      {...register('resendApiKey')}
                      type="password"
                      autoComplete="new-password"
                      disabled={isSaving}
                      placeholder={EMAIL_SETTINGS_TEXTS.FIELD_RESEND_KEY_PLACEHOLDER}
                    />
                  </LayoutContainer>
                  {hasExistingResendKey && !clearResendApiKey && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleClearResendKey}
                      disabled={isSaving}
                      leftIcon={<Trash2 className="w-4 h-4 text-[#ea580c]" />}
                      className="shrink-0 border-[#ea580c]/40 text-[#ea580c] hover:bg-[#ea580c]/10"
                    >
                      {EMAIL_SETTINGS_TEXTS.BTN_CLEAR_KEY}
                    </Button>
                  )}
                </LayoutContainer>
              </FormField>
            </LayoutContainer>
          )}

          {provider === 'SMTP' && (
            <LayoutContainer className="border-t border-border pt-5 flex flex-col gap-4">
              <Title level="h3" className="text-sm font-bold uppercase tracking-wider text-text-secondary">
                {EMAIL_SETTINGS_TEXTS.SECTION_SMTP_TITLE}
              </Title>

              <FormField
                label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_PRESET_LABEL}
                error={errors.smtpPreset?.message}
              >
                <Controller
                  control={control}
                  name="smtpPreset"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(e) => handleSmtpPresetChange(e.target.value as SmtpPresetType)}
                      disabled={isSaving}
                    >
                      <Option value="MICROSOFT_365">{EMAIL_SETTINGS_TEXTS.PRESET_MICROSOFT_365}</Option>
                      <Option value="GMAIL">{EMAIL_SETTINGS_TEXTS.PRESET_GMAIL}</Option>
                      <Option value="CUSTOM">{EMAIL_SETTINGS_TEXTS.PRESET_CUSTOM}</Option>
                    </Select>
                  )}
                />
              </FormField>

              <LayoutContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <LayoutContainer className="sm:col-span-2">
                  <FormField
                    label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_HOST_LABEL}
                    error={errors.smtpHost?.message}
                  >
                    <Input
                      {...register('smtpHost')}
                      disabled={isSaving}
                      placeholder={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_HOST_PLACEHOLDER}
                    />
                  </FormField>
                </LayoutContainer>

                <FormField
                  label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_PORT_LABEL}
                  error={errors.smtpPort?.message}
                >
                  <Input
                    {...register('smtpPort', { valueAsNumber: true })}
                    type="number"
                    disabled={isSaving}
                    placeholder={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_PORT_PLACEHOLDER}
                  />
                </FormField>
              </LayoutContainer>

              <FormField
                label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_SECURITY_LABEL}
                error={errors.smtpSecurity?.message}
              >
                <Controller
                  control={control}
                  name="smtpSecurity"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value as SmtpSecurityMode)}
                      disabled={isSaving}
                    >
                      <Option value="STARTTLS">{EMAIL_SETTINGS_TEXTS.SECURITY_STARTTLS}</Option>
                      <Option value="SSL_TLS">{EMAIL_SETTINGS_TEXTS.SECURITY_SSL}</Option>
                      <Option value="NONE">{EMAIL_SETTINGS_TEXTS.SECURITY_NONE}</Option>
                    </Select>
                  )}
                />
              </FormField>

              <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_USER_LABEL}
                  error={errors.smtpUsername?.message}
                >
                  <Input
                    {...register('smtpUsername')}
                    disabled={isSaving}
                    placeholder={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_USER_PLACEHOLDER}
                  />
                </FormField>

                <FormField
                  label={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_PASS_LABEL}
                  description={
                    clearSmtpPassword
                      ? EMAIL_SETTINGS_TEXTS.PASS_WILL_CLEAR
                      : hasExistingSmtpPassword
                        ? EMAIL_SETTINGS_TEXTS.PASS_SAVED_HINT
                        : undefined
                  }
                  error={errors.smtpPassword?.message}
                >
                  <LayoutContainer className="flex flex-col gap-2">
                    <Input
                      {...register('smtpPassword')}
                      type="password"
                      autoComplete="new-password"
                      disabled={isSaving}
                      placeholder={EMAIL_SETTINGS_TEXTS.FIELD_SMTP_PASS_PLACEHOLDER}
                    />
                    {hasExistingSmtpPassword && !clearSmtpPassword && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleClearSmtpPassword}
                        disabled={isSaving}
                        leftIcon={<Trash2 className="w-4 h-4 text-[#ea580c]" />}
                        className="w-fit border-[#ea580c]/40 text-[#ea580c] hover:bg-[#ea580c]/10"
                      >
                        {EMAIL_SETTINGS_TEXTS.BTN_CLEAR_PASS}
                      </Button>
                    )}
                  </LayoutContainer>
                </FormField>
              </LayoutContainer>

              <LayoutContainer className="rounded-xl border border-border/80 bg-background/60 p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <Text as="p" className="text-xs text-text-secondary">
                  {EMAIL_SETTINGS_TEXTS.MS365_HINT}
                </Text>
              </LayoutContainer>
            </LayoutContainer>
          )}

          {provider === 'MOCK' && (
            <LayoutContainer className="rounded-xl border border-border/80 bg-background/60 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-text-secondary shrink-0 mt-0.5" />
              <Text as="p" className="text-xs sm:text-sm text-text-secondary">
                {EMAIL_SETTINGS_TEXTS.MOCK_INFO_BOX}
              </Text>
            </LayoutContainer>
          )}

          <LayoutContainer className="pt-3 border-t border-border flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              {isSaving ? EMAIL_SETTINGS_TEXTS.SAVING : EMAIL_SETTINGS_TEXTS.BTN_SAVE}
            </Button>
          </LayoutContainer>
        </Form>
      </LayoutContainer>

      {/* Teste de Envio Síncrono */}
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col gap-4">
        <LayoutContainer className="flex flex-col gap-1">
          <Title level="h3" className="text-lg font-bold text-text-primary">
            {EMAIL_SETTINGS_TEXTS.TEST_SECTION_TITLE}
          </Title>
          <Text as="p" className="text-xs sm:text-sm text-text-secondary">
            {EMAIL_SETTINGS_TEXTS.TEST_SECTION_DESC}
          </Text>
        </LayoutContainer>

        {isDirty && (
          <LayoutContainer className="rounded-xl border border-[#ea580c]/40 bg-[#ea580c]/10 p-3.5 flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#ea580c] shrink-0" />
            <Text as="p" className="text-xs sm:text-sm text-[#ea580c] font-medium">
              {EMAIL_SETTINGS_TEXTS.TEST_UNSAVED_WARNING}
            </Text>
          </LayoutContainer>
        )}

        <LayoutContainer className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <LayoutContainer className="flex-1">
            <FormField
              label={EMAIL_SETTINGS_TEXTS.TEST_EMAIL_LABEL}
              error={testError || undefined}
            >
              <Input
                type="email"
                value={testTargetEmail}
                onChange={(e) => handleTestEmailChange(e.target.value)}
                disabled={isTesting}
                placeholder={EMAIL_SETTINGS_TEXTS.TEST_EMAIL_PLACEHOLDER}
              />
            </FormField>
          </LayoutContainer>

          <Button
            type="button"
            variant="outline"
            size="md"
            isLoading={isTesting}
            disabled={isDirty}
            onClick={handleSendTestEmail}
            leftIcon={<Send className="w-4 h-4" />}
            className="shrink-0"
          >
            {isTesting ? EMAIL_SETTINGS_TEXTS.TESTING : EMAIL_SETTINGS_TEXTS.BTN_SEND_TEST}
          </Button>
        </LayoutContainer>
      </LayoutContainer>

      {/* Histórico Recente de Disparos (Passo 2) */}
      <EmailDeliveryLogsPanel refreshSignal={logsRefreshSignal} />
    </LayoutContainer>
  );
};
