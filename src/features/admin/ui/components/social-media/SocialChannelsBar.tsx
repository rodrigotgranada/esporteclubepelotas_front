'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutContainer,
  Title,
  Text,
  Badge,
  Switch,
  Button,
  Input,
  FormField,
} from '@/shared/ui/components';
import { Globe, Camera, Music2, Settings2, Check, X, KeyRound } from 'lucide-react';
import { SocialChannelItem, SocialPlatform } from '../../../services/admin-social-media.service';
import { ADMIN_SOCIAL_MEDIA_TEXTS } from '../../../constants/admin-social-media.constants';
import { useSocialChannelEditor } from '../../../hooks/social-media/useSocialChannelEditor';

interface SocialChannelCardProps {
  isOwner: boolean;
  channel: SocialChannelItem;
  isToggling: boolean;
  isSavingMeta: boolean;
  onToggle: (platform: SocialPlatform) => void;
  onSaveMeta: (platform: SocialPlatform, handle: string, bioLinkCta: string) => Promise<void>;
}

function renderPlatformIcon(platform: SocialPlatform) {
  if (platform === 'FACEBOOK') return <Globe className="w-4 h-4 text-primary" />;
  if (platform === 'INSTAGRAM') return <Camera className="w-4 h-4 text-primary" />;
  return <Music2 className="w-4 h-4 text-primary" />;
}

const SocialChannelCard: React.FC<SocialChannelCardProps> = ({
  isOwner,
  channel,
  isToggling,
  isSavingMeta,
  onToggle,
  onSaveMeta,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS;
  const {
    isEditing,
    handleDraft,
    setHandleDraft,
    ctaDraft,
    setCtaDraft,
    handleOpenEdit,
    handleCancelEdit,
    handleSave,
  } = useSocialChannelEditor(channel, onSaveMeta);

  return (
    <LayoutContainer
      className={`rounded-2xl border p-4 transition-all ${
        channel.enabled ? 'border-primary/40 bg-surface' : 'border-border bg-surface/40 opacity-75'
      }`}
    >
      <LayoutContainer className="flex items-start justify-between gap-3">
        <LayoutContainer className="flex items-center gap-2.5">
          <LayoutContainer className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
            {renderPlatformIcon(channel.platform)}
          </LayoutContainer>
          <LayoutContainer className="flex flex-col">
            <Text className="text-sm font-bold text-text-primary">{channel.displayName}</Text>
            <Text className="text-xs text-text-secondary">
              {channel.accountHandle || '@ecpelotas'}
            </Text>
          </LayoutContainer>
        </LayoutContainer>

        <Switch
          checked={channel.enabled}
          onChange={() => onToggle(channel.platform)}
          disabled={isToggling}
        />
      </LayoutContainer>

      <LayoutContainer className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <LayoutContainer className="flex items-center gap-1.5">
          <Badge variant={channel.enabled ? 'success' : 'default'} size="sm">
            {channel.enabled ? texts.STATUS_ENABLED : texts.STATUS_DISABLED}
          </Badge>
          <Badge variant="primary" size="sm">
            {channel.publishMode === 'LIVE' ? texts.MODE_LIVE : texts.MODE_PREVIEW}
          </Badge>
        </LayoutContainer>

        {!isEditing && (
          <LayoutContainer className="flex items-center gap-1">
            {isOwner && (
              <Link href={`/gestao/redes-sociais/configuracoes?network=${channel.platform}`}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<KeyRound className="w-3.5 h-3.5" />}
                  className="text-xs px-2 py-1"
                >
                  {texts.BTN_CREDENTIALS}
                </Button>
              </Link>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleOpenEdit}
              leftIcon={<Settings2 className="w-3.5 h-3.5" />}
              className="text-xs px-2 py-1"
            >
              CTA
            </Button>
          </LayoutContainer>
        )}
      </LayoutContainer>

      {isEditing && (
        <LayoutContainer className="mt-4 pt-3 border-t border-border space-y-3">
          <FormField label={texts.LABEL_HANDLE}>
            <Input
              value={handleDraft}
              onChange={(e) => setHandleDraft(e.target.value)}
              disabled={isSavingMeta}
            />
          </FormField>
          <FormField label={texts.LABEL_CTA}>
            <Input
              value={ctaDraft}
              onChange={(e) => setCtaDraft(e.target.value)}
              disabled={isSavingMeta}
            />
          </FormField>
          <LayoutContainer className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancelEdit}
              disabled={isSavingMeta}
              leftIcon={<X className="w-3.5 h-3.5" />}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSave}
              isLoading={isSavingMeta}
              leftIcon={<Check className="w-3.5 h-3.5" />}
            >
              {texts.SAVE_CHANNEL_BTN}
            </Button>
          </LayoutContainer>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};

interface SocialChannelsBarProps {
  isOwner?: boolean;
  channels: SocialChannelItem[];
  togglingPlatform: SocialPlatform | null;
  savingChannelPlatform: SocialPlatform | null;
  onToggleChannel: (platform: SocialPlatform) => void;
  onUpdateChannelMeta: (platform: SocialPlatform, handle: string, cta: string) => Promise<void>;
}

export const SocialChannelsBar: React.FC<SocialChannelsBarProps> = ({
  isOwner = false,
  channels,
  togglingPlatform,
  savingChannelPlatform,
  onToggleChannel,
  onUpdateChannelMeta,
}) => {
  const texts = ADMIN_SOCIAL_MEDIA_TEXTS.CHANNELS;

  return (
    <LayoutContainer className="rounded-2xl border border-border bg-surface/60 p-5 space-y-4">
      <LayoutContainer>
        <Title level="h2" className="text-base font-bold text-text-primary">
          {texts.SECTION_TITLE}
        </Title>
        <Text className="text-xs text-text-secondary mt-0.5">
          {texts.SECTION_SUBTITLE}
        </Text>
      </LayoutContainer>

      <LayoutContainer className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {channels.map((channel) => (
          <SocialChannelCard
            key={channel.platform}
            isOwner={isOwner}
            channel={channel}
            isToggling={togglingPlatform === channel.platform}
            isSavingMeta={savingChannelPlatform === channel.platform}
            onToggle={onToggleChannel}
            onSaveMeta={onUpdateChannelMeta}
          />
        ))}
      </LayoutContainer>
    </LayoutContainer>
  );
};
