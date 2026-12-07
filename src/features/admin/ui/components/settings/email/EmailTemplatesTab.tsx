'use client';

import React from 'react';
import { Controller } from 'react-hook-form';
import {
  Badge,
  Button,
  ColorInput,
  FileTriggerButton,
  Form,
  FormField,
  HtmlPreviewFrame,
  Input,
  LayoutContainer,
  Option,
  SafeImage,
  Select,
  Spinner,
  Switch,
  Text,
  Textarea,
  Title,
} from '@/shared/ui/components';
import {
  Palette,
  Save,
  RotateCcw,
  Monitor,
  Smartphone,
  Upload,
  Trash2,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { EMAIL_TEMPLATES_TEXTS } from './EmailTemplatesTab.constants';
import { useEmailTemplatesTab } from '@/features/admin/hooks/settings/useEmailTemplatesTab';

export const EmailTemplatesTab = () => {
  const {
    form,
    templates,
    selectedKey,
    selectedTemplate,
    isLoading,
    isSaving,
    isResetting,
    isUploadingBanner,
    isPreviewLoading,
    isSendingTest,
    isDirty,
    previewViewport,
    setPreviewViewport,
    previewHtml,
    previewSubject,
    testTargetEmail,
    testError,
    handleSelectTemplate,
    handleInsertVariable,
    handleUploadBanner,
    handleRemoveBanner,
    handleSave,
    handleResetDefault,
    handleTestEmailChange,
    handleSendTest,
  } = useEmailTemplatesTab();

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = form;

  const bannerUrl = watch('bannerUrl');

  if (isLoading) {
    return (
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-10 flex items-center justify-center">
        <Spinner text={EMAIL_TEMPLATES_TEXTS.LOADING} />
      </LayoutContainer>
    );
  }

  if (templates.length === 0) {
    return (
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-10 text-center">
        <Text as="p" className="text-sm text-text-secondary">
          {EMAIL_TEMPLATES_TEXTS.LIST_EMPTY}
        </Text>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer className="flex flex-col gap-6">
      {/* Cabeçalho e Seletor de Tipo */}
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
        <LayoutContainer className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
          <LayoutContainer className="flex flex-col gap-1">
            <LayoutContainer className="flex items-center gap-2">
              <Palette className="w-6 h-6 text-primary shrink-0" />
              <Title level="h2" className="text-xl font-bold text-text-primary">
                {EMAIL_TEMPLATES_TEXTS.TITLE}
              </Title>
            </LayoutContainer>
            <Text as="p" className="text-sm text-text-secondary">
              {EMAIL_TEMPLATES_TEXTS.SUBTITLE}
            </Text>
          </LayoutContainer>

          {selectedTemplate && (
            <Badge
              variant={selectedTemplate.active ? 'success' : 'default'}
              className="w-fit shrink-0"
            >
              {selectedTemplate.active
                ? EMAIL_TEMPLATES_TEXTS.BADGE_ACTIVE
                : EMAIL_TEMPLATES_TEXTS.BADGE_DEFAULT}
            </Badge>
          )}
        </LayoutContainer>

        <LayoutContainer className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          <FormField label={EMAIL_TEMPLATES_TEXTS.SELECT_LABEL}>
            <Select
              value={selectedKey}
              onChange={(e) => handleSelectTemplate(e.target.value)}
            >
              {templates.map((tpl) => (
                <Option key={tpl.templateKey} value={tpl.templateKey}>
                  {tpl.name}
                </Option>
              ))}
            </Select>
          </FormField>

          {selectedTemplate?.description && (
            <Text as="p" className="text-xs sm:text-sm text-text-secondary pb-2">
              {selectedTemplate.description}
            </Text>
          )}
        </LayoutContainer>
      </LayoutContainer>

      {/* Grid: Editor à Esquerda + Preview ao Vivo à Direita */}
      <LayoutContainer className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <LayoutContainer className="xl:col-span-6 bg-surface border border-border rounded-2xl p-6 flex flex-col gap-5">
          <Form onSubmit={handleSave} className="flex flex-col gap-5">
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onChange={field.onChange}
                  label={EMAIL_TEMPLATES_TEXTS.FIELD_ACTIVE_LABEL}
                  description={EMAIL_TEMPLATES_TEXTS.FIELD_ACTIVE_DESC}
                />
              )}
            />

            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_SUBJECT}
              error={errors.subject?.message}
            >
              <Input {...register('subject')} />
            </FormField>

            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_PREHEADER}
              error={errors.preheader?.message}
            >
              <Input {...register('preheader')} />
            </FormField>

            <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label={EMAIL_TEMPLATES_TEXTS.FIELD_HEADER_TITLE}
                error={errors.headerTitle?.message}
              >
                <Input {...register('headerTitle')} />
              </FormField>

              <FormField
                label={EMAIL_TEMPLATES_TEXTS.FIELD_HEADER_SUBTITLE}
                error={errors.headerSubtitle?.message}
              >
                <Input {...register('headerSubtitle')} />
              </FormField>
            </LayoutContainer>

            <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="headerBgColor"
                control={control}
                render={({ field }) => (
                  <ColorInput
                    label={EMAIL_TEMPLATES_TEXTS.FIELD_HEADER_BG_COLOR}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.headerBgColor?.message}
                  />
                )}
              />

              <Controller
                name="accentColor"
                control={control}
                render={({ field }) => (
                  <ColorInput
                    label={EMAIL_TEMPLATES_TEXTS.FIELD_ACCENT_COLOR}
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.accentColor?.message}
                  />
                )}
              />
            </LayoutContainer>

            {/* Upload de Banner */}
            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_BANNER_URL}
              error={errors.bannerUrl?.message}
            >
              <LayoutContainer className="flex flex-col gap-3">
                <LayoutContainer className="flex flex-col sm:flex-row gap-2">
                  <LayoutContainer className="flex-1">
                    <Input
                      {...register('bannerUrl')}
                      placeholder={EMAIL_TEMPLATES_TEXTS.FIELD_BANNER_PLACEHOLDER}
                    />
                  </LayoutContainer>
                  <FileTriggerButton
                    variant="outline"
                    size="md"
                    isLoading={isUploadingBanner}
                    onFileSelected={handleUploadBanner}
                    leftIcon={<Upload className="w-4 h-4" />}
                    className="shrink-0"
                  >
                    {isUploadingBanner
                      ? EMAIL_TEMPLATES_TEXTS.UPLOADING_BANNER
                      : EMAIL_TEMPLATES_TEXTS.BTN_UPLOAD_BANNER}
                  </FileTriggerButton>
                  {bannerUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      onClick={handleRemoveBanner}
                      leftIcon={<Trash2 className="w-4 h-4" />}
                      className="text-[#ea580c] shrink-0"
                    >
                      {EMAIL_TEMPLATES_TEXTS.BTN_REMOVE_BANNER}
                    </Button>
                  )}
                </LayoutContainer>

                {bannerUrl && (
                  <LayoutContainer className="rounded-xl border border-border overflow-hidden max-h-36">
                    <SafeImage
                      src={bannerUrl}
                      alt={EMAIL_TEMPLATES_TEXTS.FIELD_BANNER_URL}
                      className="w-full h-32 object-cover"
                    />
                  </LayoutContainer>
                )}
              </LayoutContainer>
            </FormField>

            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_HEADING}
              error={errors.heading?.message}
            >
              <Input {...register('heading')} />
            </FormField>

            {selectedTemplate && selectedTemplate.availableVariables.length > 0 && (
              <LayoutContainer className="flex flex-col gap-2 rounded-xl border border-border bg-background/50 p-3.5">
                <Text as="span" className="text-xs font-semibold text-text-secondary">
                  {EMAIL_TEMPLATES_TEXTS.VARIABLES_TITLE}
                </Text>
                <LayoutContainer className="flex flex-wrap gap-2">
                  {selectedTemplate.availableVariables.map((variable) => (
                    <Button
                      key={variable}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleInsertVariable(variable)}
                      className="font-mono text-xs"
                    >
                      {`{{${variable}}}`}
                    </Button>
                  ))}
                </LayoutContainer>
              </LayoutContainer>
            )}

            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_BODY_HTML}
              error={errors.bodyHtml?.message}
            >
              <Textarea {...register('bodyHtml')} rows={7} className="font-mono text-xs" />
            </FormField>

            <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label={EMAIL_TEMPLATES_TEXTS.FIELD_CTA_LABEL}
                error={errors.ctaLabel?.message}
              >
                <Input {...register('ctaLabel')} />
              </FormField>

              <FormField
                label={EMAIL_TEMPLATES_TEXTS.FIELD_CTA_URL}
                error={errors.ctaUrlPlaceholder?.message}
              >
                <Input {...register('ctaUrlPlaceholder')} />
              </FormField>
            </LayoutContainer>

            <FormField
              label={EMAIL_TEMPLATES_TEXTS.FIELD_FOOTER_TEXT}
              error={errors.footerText?.message}
            >
              <Input {...register('footerText')} />
            </FormField>

            <LayoutContainer className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                size="md"
                isLoading={isResetting}
                onClick={handleResetDefault}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                {isResetting
                  ? EMAIL_TEMPLATES_TEXTS.RESETTING
                  : EMAIL_TEMPLATES_TEXTS.BTN_RESET}
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSaving}
                leftIcon={<Save className="w-4 h-4" />}
              >
                {isSaving ? EMAIL_TEMPLATES_TEXTS.SAVING : EMAIL_TEMPLATES_TEXTS.BTN_SAVE}
              </Button>
            </LayoutContainer>
          </Form>
        </LayoutContainer>

        {/* Coluna de Preview Live + Teste */}
        <LayoutContainer className="xl:col-span-6 flex flex-col gap-6">
          <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
            <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
              <Title level="h3" className="text-lg font-bold text-text-primary">
                {EMAIL_TEMPLATES_TEXTS.PREVIEW_TITLE}
              </Title>

              <LayoutContainer className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={previewViewport === 'DESKTOP' ? 'primary' : 'outline'}
                  onClick={() => setPreviewViewport('DESKTOP')}
                  leftIcon={<Monitor className="w-4 h-4" />}
                >
                  {EMAIL_TEMPLATES_TEXTS.PREVIEW_DESKTOP}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={previewViewport === 'MOBILE' ? 'primary' : 'outline'}
                  onClick={() => setPreviewViewport('MOBILE')}
                  leftIcon={<Smartphone className="w-4 h-4" />}
                >
                  {EMAIL_TEMPLATES_TEXTS.PREVIEW_MOBILE}
                </Button>
              </LayoutContainer>
            </LayoutContainer>

            <LayoutContainer className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-background/60 border border-border">
              <Text as="span" className="text-xs text-text-secondary">
                {EMAIL_TEMPLATES_TEXTS.PREVIEW_SUBJECT_PREFIX}{' '}
                <Text as="span" className="font-semibold text-text-primary">
                  {previewSubject}
                </Text>
              </Text>
              {isPreviewLoading && (
                <Text as="span" className="text-[11px] text-primary font-medium">
                  {EMAIL_TEMPLATES_TEXTS.PREVIEW_UPDATING}
                </Text>
              )}
            </LayoutContainer>

            <HtmlPreviewFrame
              title={EMAIL_TEMPLATES_TEXTS.PREVIEW_TITLE}
              html={previewHtml}
              viewport={previewViewport}
            />
          </LayoutContainer>

          {/* Disparo de Teste deste Template */}
          <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4">
            <Title level="h3" className="text-base font-bold text-text-primary">
              {EMAIL_TEMPLATES_TEXTS.TEST_SECTION_TITLE}
            </Title>

            {isDirty && (
              <LayoutContainer className="rounded-xl border border-[#ea580c]/40 bg-[#ea580c]/10 p-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#ea580c] shrink-0" />
                <Text as="p" className="text-xs text-[#ea580c] font-medium">
                  {EMAIL_TEMPLATES_TEXTS.TEST_UNSAVED_WARNING}
                </Text>
              </LayoutContainer>
            )}

            <LayoutContainer className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <LayoutContainer className="flex-1">
                <FormField
                  label={EMAIL_TEMPLATES_TEXTS.TEST_EMAIL_LABEL}
                  error={testError || undefined}
                >
                  <Input
                    type="email"
                    value={testTargetEmail}
                    onChange={(e) => handleTestEmailChange(e.target.value)}
                    placeholder={EMAIL_TEMPLATES_TEXTS.TEST_EMAIL_PLACEHOLDER}
                    disabled={isSendingTest}
                  />
                </FormField>
              </LayoutContainer>

              <Button
                type="button"
                variant="outline"
                size="md"
                isLoading={isSendingTest}
                disabled={isDirty}
                onClick={handleSendTest}
                leftIcon={<Send className="w-4 h-4" />}
                className="shrink-0"
              >
                {isSendingTest
                  ? EMAIL_TEMPLATES_TEXTS.SENDING_TEST
                  : EMAIL_TEMPLATES_TEXTS.BTN_SEND_TEST}
              </Button>
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
