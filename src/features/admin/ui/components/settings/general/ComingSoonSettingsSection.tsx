'use client';

import React from 'react';
import {
  LayoutContainer,
  Text,
  Button,
  Input,
  Switch,
  Badge,
  SafeImage,
  FormField,
} from '@/shared/ui/components';
import { Lock, ImagePlus, Trash2, Eye } from 'lucide-react';
import { GENERAL_SETTINGS_TEXTS } from './GeneralSettingsTab.constants';

interface ComingSoonSettingsSectionProps {
  enabled: boolean;
  onToggleEnabled: (value: boolean) => void;
  imageUrl: string | null | undefined;
  errorMessage?: string;
  isSaving: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onTriggerUpload: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: () => void;
}

export const ComingSoonSettingsSection: React.FC<ComingSoonSettingsSectionProps> = ({
  enabled,
  onToggleEnabled,
  imageUrl,
  errorMessage,
  isSaving,
  fileInputRef,
  onTriggerUpload,
  onFileChange,
  onRemoveImage,
}) => {
  return (
    <LayoutContainer className="p-4 sm:p-5 rounded-xl border border-primary/30 bg-surface/50 space-y-4 mt-4">
      <LayoutContainer className="flex flex-wrap items-center justify-between gap-2">
        <LayoutContainer className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary shrink-0" />
          <Text className="text-sm font-bold text-text-primary">
            {GENERAL_SETTINGS_TEXTS.COMING_SOON_SECTION_TITLE}
          </Text>
        </LayoutContainer>
        <Badge variant="primary" size="sm">
          {GENERAL_SETTINGS_TEXTS.COMING_SOON_OWNER_BADGE}
        </Badge>
      </LayoutContainer>

      <LayoutContainer className="flex items-center justify-between gap-4 pt-1">
        <LayoutContainer className="flex flex-col">
          <Text className="text-sm font-semibold text-text-primary">
            {GENERAL_SETTINGS_TEXTS.LABEL_COMING_SOON_ENABLED}
          </Text>
          <Text className="text-xs text-text-secondary">
            {GENERAL_SETTINGS_TEXTS.DESCRIPTION_COMING_SOON_ENABLED}
          </Text>
        </LayoutContainer>
        <Switch
          checked={enabled}
          onChange={onToggleEnabled}
          disabled={isSaving}
        />
      </LayoutContainer>

      {enabled && (
        <LayoutContainer className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-text-primary">
          <Badge variant="primary" size="sm">
            {GENERAL_SETTINGS_TEXTS.COMING_SOON_ACTIVE_BADGE}
          </Badge>
          <Text as="span" className="text-text-secondary">
            {GENERAL_SETTINGS_TEXTS.COMING_SOON_ACTIVE_NOTICE}
          </Text>
        </LayoutContainer>
      )}

      <FormField
        label={GENERAL_SETTINGS_TEXTS.LABEL_COMING_SOON_IMAGE}
        error={errorMessage}
      >
        <LayoutContainer className="space-y-3 pt-1">
          <LayoutContainer className="hidden">
            <Input
              type="file"
              ref={fileInputRef}
              onChange={onFileChange}
              accept="image/png, image/jpeg, image/webp"
            />
          </LayoutContainer>

          {imageUrl ? (
            <LayoutContainer className="relative w-full h-48 sm:h-60 rounded-xl border border-border bg-[#071126] overflow-hidden">
              <SafeImage
                src={imageUrl}
                alt={GENERAL_SETTINGS_TEXTS.COMING_SOON_ALT}
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-contain p-2"
                fallbackSrc="/images/pelotas-logo.png"
              />
            </LayoutContainer>
          ) : (
            <LayoutContainer className="w-full h-36 rounded-xl border border-dashed border-border bg-background/40 flex flex-col items-center justify-center gap-2 px-4 text-center">
              <Eye className="w-6 h-6 text-text-secondary" />
              <Text className="text-xs text-text-secondary">
                {GENERAL_SETTINGS_TEXTS.COMING_SOON_EMPTY_TEXT}
              </Text>
            </LayoutContainer>
          )}

          <LayoutContainer className="flex flex-wrap items-center justify-between gap-2">
            <Text className="text-xs text-text-secondary">
              {GENERAL_SETTINGS_TEXTS.COMING_SOON_IMAGE_HINT}
            </Text>

            <LayoutContainer className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onTriggerUpload}
                disabled={isSaving}
                leftIcon={<ImagePlus className="w-4 h-4" />}
              >
                {imageUrl
                  ? GENERAL_SETTINGS_TEXTS.BUTTON_CHANGE_COMING_SOON_IMAGE
                  : GENERAL_SETTINGS_TEXTS.BUTTON_SELECT_COMING_SOON_IMAGE}
              </Button>

              {imageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onRemoveImage}
                  disabled={isSaving}
                  className="text-[#ea580c] hover:text-[#ea580c]"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                >
                  {GENERAL_SETTINGS_TEXTS.BUTTON_REMOVE_COMING_SOON_IMAGE}
                </Button>
              )}
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>
      </FormField>
    </LayoutContainer>
  );
};
