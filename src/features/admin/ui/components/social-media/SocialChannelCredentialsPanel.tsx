'use client';

import React from 'react';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  Input,
  Select,
  Option,
  Switch,
  FormField,
  Form,
} from '@/shared/ui/components';
import {
  Globe,
  Camera,
  Music2,
  KeyRound,
  Save,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Sparkles,
} from 'lucide-react';
import {
  SocialChannelCredentialsItem,
  SocialCredentialValidationResult,
  SocialPlatform,
  SocialPublishMode,
} from '../../../services/admin-social-media.service';
import {
  ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS,
  SOCIAL_PLATFORM_CONFIG_META,
} from '../../../constants/admin-social-media-config.constants';
import type { SocialChannelFormDraft } from '../../../hooks/social-media/useSocialMediaConfig';

interface SocialChannelCredentialsPanelProps {
  channel: SocialChannelCredentialsItem;
  draft: SocialChannelFormDraft;
  facebookAppId: string;
  isSaving: boolean;
  isValidating: boolean;
  validationResult: SocialCredentialValidationResult | null;
  onChangeField: <K extends keyof SocialChannelFormDraft>(
    field: K,
    value: SocialChannelFormDraft[K],
  ) => void;
  onClearSecret: (flag: 'clearAppSecret' | 'clearAccessToken' | 'clearRefreshToken') => void;
  onFillSuggestedRedirectUri: () => void;
  onCopyMetaAppFromFacebook: () => void;
  onSave: (e: React.FormEvent) => Promise<void>;
  onValidate: () => Promise<void>;
}

function renderPlatformBadgeIcon(platform: SocialPlatform) {
  if (platform === 'FACEBOOK') return <Globe className="w-5 h-5 text-primary" />;
  if (platform === 'INSTAGRAM') return <Camera className="w-5 h-5 text-primary" />;
  return <Music2 className="w-5 h-5 text-primary" />;
}

interface SecretInputBlockProps {
  label: string;
  placeholder: string;
  value: string;
  hasExisting: boolean;
  maskedValue?: string | null;
  willClear: boolean;
  isDisabled: boolean;
  onChange: (val: string) => void;
  onClear: () => void;
}

const SecretInputBlock: React.FC<SecretInputBlockProps> = ({
  label,
  placeholder,
  value,
  hasExisting,
  maskedValue,
  willClear,
  isDisabled,
  onChange,
  onClear,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS;
  const description = willClear
    ? texts.SECRET_WILL_CLEAR
    : hasExisting
      ? `${texts.SECRET_SAVED_HINT} ${maskedValue || '******'}. ${texts.SECRET_KEEP_OR_REPLACE}`
      : undefined;

  return (
    <FormField label={label} description={description}>
      <LayoutContainer className="flex flex-col sm:flex-row gap-2">
        <LayoutContainer className="flex-1">
          <Input
            type="password"
            autoComplete="new-password"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={isDisabled}
            placeholder={placeholder}
          />
        </LayoutContainer>
        {hasExisting && !willClear && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={isDisabled}
            leftIcon={<Trash2 className="w-4 h-4 text-[#ea580c]" />}
            className="shrink-0 border-[#ea580c]/40 text-[#ea580c] hover:bg-[#ea580c]/10"
          >
            {texts.BTN_CLEAR_SECRET}
          </Button>
        )}
      </LayoutContainer>
    </FormField>
  );
};

export const SocialChannelCredentialsPanel: React.FC<SocialChannelCredentialsPanelProps> = ({
  channel,
  draft,
  facebookAppId,
  isSaving,
  isValidating,
  validationResult,
  onChangeField,
  onClearSecret,
  onFillSuggestedRedirectUri,
  onCopyMetaAppFromFacebook,
  onSave,
  onValidate,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_CONFIG_TEXTS;
  const meta = SOCIAL_PLATFORM_CONFIG_META[channel.platform];
  const isBusy = isSaving || isValidating;

  return (
    <LayoutContainer className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6">
      <LayoutContainer className="pb-5 border-b border-border flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <LayoutContainer className="flex items-start gap-3">
          <LayoutContainer className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
            {renderPlatformBadgeIcon(channel.platform)}
          </LayoutContainer>
          <LayoutContainer className="space-y-1">
            <Title level="h2" className="text-lg font-bold text-text-primary">
              {meta.TITLE}
            </Title>
            <Text className="text-xs sm:text-sm text-text-secondary">{meta.SUBTITLE}</Text>
          </LayoutContainer>
        </LayoutContainer>

        <LayoutContainer className="flex flex-wrap items-center gap-2 shrink-0">
          <Badge variant={draft.enabled ? 'success' : 'default'} size="sm">
            {draft.enabled ? texts.STATUS_ENABLED : texts.STATUS_DISABLED}
          </Badge>
          <Badge variant="primary" size="sm">
            {draft.publishMode === 'LIVE' ? texts.MODE_LIVE : texts.MODE_PREVIEW}
          </Badge>
          <Badge variant={channel.connected ? 'success' : 'default'} size="sm">
            {channel.connected ? texts.CONNECTED : texts.DISCONNECTED}
          </Badge>
        </LayoutContainer>
      </LayoutContainer>

      <LayoutContainer className="rounded-xl border border-primary/35 bg-primary/10 p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <Text className="text-xs sm:text-sm text-text-primary">{texts.SECURITY_NOTICE}</Text>
      </LayoutContainer>

      <Form onSubmit={onSave} className="space-y-6">
        {/* Status & Modo de Operação */}
        <LayoutContainer className="space-y-4">
          <Title level="h3" className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {texts.SECTION_CHANNEL_STATUS}
          </Title>

          <LayoutContainer className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <LayoutContainer className="rounded-xl border border-border p-4 flex items-center justify-between gap-4">
              <LayoutContainer className="space-y-0.5">
                <Text className="text-sm font-semibold text-text-primary">
                  {texts.FIELD_ENABLED_LABEL}
                </Text>
                <Text className="text-xs text-text-secondary">{texts.FIELD_ENABLED_DESC}</Text>
              </LayoutContainer>
              <Switch
                checked={draft.enabled}
                onChange={(checked) => onChangeField('enabled', checked)}
                disabled={isBusy}
              />
            </LayoutContainer>

            <FormField
              label={texts.FIELD_PUBLISH_MODE_LABEL}
              description={texts.FIELD_PUBLISH_MODE_DESC}
            >
              <Select
                value={draft.publishMode}
                onChange={(e) => onChangeField('publishMode', e.target.value as SocialPublishMode)}
                disabled={isBusy}
              >
                <Option value="PREVIEW">{texts.OPTION_MODE_PREVIEW}</Option>
                <Option value="LIVE">{texts.OPTION_MODE_LIVE}</Option>
              </Select>
            </FormField>
          </LayoutContainer>
        </LayoutContainer>

        {/* Identificação & CTA */}
        <LayoutContainer className="border-t border-border pt-5 space-y-4">
          <Title level="h3" className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            {texts.SECTION_PROFILE}
          </Title>

          <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label={texts.FIELD_DISPLAY_NAME}>
              <Input
                value={draft.displayName}
                onChange={(e) => onChangeField('displayName', e.target.value)}
                disabled={isBusy}
              />
            </FormField>

            <FormField label={texts.FIELD_HANDLE}>
              <Input
                value={draft.accountHandle}
                onChange={(e) => onChangeField('accountHandle', e.target.value)}
                disabled={isBusy}
              />
            </FormField>
          </LayoutContainer>

          <FormField label={texts.FIELD_BIO_CTA}>
            <Input
              value={draft.bioLinkCta}
              onChange={(e) => onChangeField('bioLinkCta', e.target.value)}
              disabled={isBusy}
            />
          </FormField>
        </LayoutContainer>

        {/* Credenciais do Aplicativo */}
        <LayoutContainer className="border-t border-border pt-5 space-y-4">
          <LayoutContainer className="flex flex-wrap items-center justify-between gap-2">
            <LayoutContainer className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary" />
              <Title level="h3" className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                {texts.SECTION_CREDENTIALS}
              </Title>
            </LayoutContainer>

            {channel.platform === 'INSTAGRAM' && facebookAppId.trim() && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onCopyMetaAppFromFacebook}
                disabled={isBusy}
                leftIcon={<Copy className="w-3.5 h-3.5" />}
              >
                {texts.BTN_COPY_META_FROM_FB}
              </Button>
            )}
          </LayoutContainer>

          <LayoutContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <LayoutContainer className="sm:col-span-2">
              <FormField label={meta.APP_ID_LABEL}>
                <Input
                  value={draft.appId}
                  onChange={(e) => onChangeField('appId', e.target.value)}
                  disabled={isBusy}
                  placeholder={meta.APP_ID_PLACEHOLDER}
                />
              </FormField>
            </LayoutContainer>

            <FormField label={texts.FIELD_API_VERSION}>
              <Input
                value={draft.apiVersion}
                onChange={(e) => onChangeField('apiVersion', e.target.value)}
                disabled={isBusy}
                placeholder={meta.DEFAULT_API_VERSION}
              />
            </FormField>
          </LayoutContainer>

          <SecretInputBlock
            label={meta.APP_SECRET_LABEL}
            placeholder={meta.APP_SECRET_PLACEHOLDER}
            value={draft.appSecret}
            hasExisting={channel.hasAppSecret}
            maskedValue={channel.appSecretMasked}
            willClear={draft.clearAppSecret}
            isDisabled={isBusy}
            onChange={(val) => onChangeField('appSecret', val)}
            onClear={() => onClearSecret('clearAppSecret')}
          />

          <FormField label={meta.EXTERNAL_ACCOUNT_LABEL} description={meta.EXTERNAL_ACCOUNT_HINT}>
            <Input
              value={draft.externalAccountId}
              onChange={(e) => onChangeField('externalAccountId', e.target.value)}
              disabled={isBusy}
              placeholder={meta.EXTERNAL_ACCOUNT_PLACEHOLDER}
            />
          </FormField>

          <SecretInputBlock
            label={meta.TOKEN_LABEL}
            placeholder={meta.TOKEN_PLACEHOLDER}
            value={draft.accessToken}
            hasExisting={channel.hasAccessToken}
            maskedValue={channel.accessTokenMasked}
            willClear={draft.clearAccessToken}
            isDisabled={isBusy}
            onChange={(val) => onChangeField('accessToken', val)}
            onClear={() => onClearSecret('clearAccessToken')}
          />

          <SecretInputBlock
            label={texts.FIELD_REFRESH_TOKEN}
            placeholder={texts.FIELD_REFRESH_TOKEN_PLACEHOLDER}
            value={draft.refreshToken}
            hasExisting={channel.hasRefreshToken}
            maskedValue={channel.refreshTokenMasked}
            willClear={draft.clearRefreshToken}
            isDisabled={isBusy}
            onChange={(val) => onChangeField('refreshToken', val)}
            onClear={() => onClearSecret('clearRefreshToken')}
          />

          {channel.platform === 'TIKTOK' && (
            <FormField label={texts.FIELD_PRIVACY_LEVEL}>
              <Select
                value={draft.defaultPrivacyLevel || 'SELF_ONLY'}
                onChange={(e) => onChangeField('defaultPrivacyLevel', e.target.value)}
                disabled={isBusy}
              >
                <Option value="SELF_ONLY">{texts.PRIVACY_SELF_ONLY}</Option>
                <Option value="MUTUAL_FOLLOW_FRIENDS">{texts.PRIVACY_MUTUAL}</Option>
                <Option value="PUBLIC_TO_EVERYONE">{texts.PRIVACY_PUBLIC}</Option>
              </Select>
            </FormField>
          )}

          <FormField label={texts.FIELD_REDIRECT_URI}>
            <LayoutContainer className="flex flex-col sm:flex-row gap-2">
              <LayoutContainer className="flex-1">
                <Input
                  value={draft.redirectUri}
                  onChange={(e) => onChangeField('redirectUri', e.target.value)}
                  disabled={isBusy}
                />
              </LayoutContainer>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onFillSuggestedRedirectUri}
                disabled={isBusy}
                leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                className="shrink-0"
              >
                {texts.BTN_FILL_SUGGESTED_URI}
              </Button>
            </LayoutContainer>
          </FormField>
        </LayoutContainer>

        {validationResult && (
          <LayoutContainer
            className={`rounded-xl border p-4 flex items-start gap-3 ${
              validationResult.valid
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-[#ea580c]/40 bg-[#ea580c]/10'
            }`}
          >
            {validationResult.valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#ea580c] shrink-0 mt-0.5" />
            )}
            <LayoutContainer className="space-y-0.5">
              <Text className="text-xs sm:text-sm font-semibold text-text-primary">
                {validationResult.message}
              </Text>
              {validationResult.accountLabel && (
                <Text className="text-xs text-text-secondary">
                  {validationResult.accountLabel}
                </Text>
              )}
            </LayoutContainer>
          </LayoutContainer>
        )}

        {channel.lastValidatedAt && !validationResult && (
          <Text className="text-xs text-text-secondary">
            {`${texts.LAST_VALIDATED_PREFIX} ${new Date(channel.lastValidatedAt).toLocaleString('pt-BR')}`}
          </Text>
        )}

        <LayoutContainer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={onValidate}
            isLoading={isValidating}
            disabled={isSaving}
            leftIcon={<ShieldCheck className="w-4 h-4" />}
          >
            {isValidating ? texts.BTN_VALIDATING : texts.BTN_VALIDATE}
          </Button>

          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
            disabled={isValidating}
            leftIcon={<Save className="w-4 h-4" />}
            className="px-7 font-bold"
          >
            {isSaving ? texts.BTN_SAVING : texts.BTN_SAVE}
          </Button>
        </LayoutContainer>
      </Form>
    </LayoutContainer>
  );
};
