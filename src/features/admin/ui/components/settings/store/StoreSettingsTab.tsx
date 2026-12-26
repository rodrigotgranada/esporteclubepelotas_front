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
  Switch,
  Badge,
  Form,
} from '@/shared/ui/components';
import { ShoppingBag, Save } from 'lucide-react';
import { STORE_SETTINGS_TEXTS } from './StoreSettingsTab.constants';
import { useStoreSettingsTab } from '@/features/admin/hooks/settings/useStoreSettingsTab';

export const StoreSettingsTab = () => {
  const { form, isLoading, handleSave } = useStoreSettingsTab();

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = form;

  const isStoreActive = Boolean(watch('storeIsOnlineActive'));

  return (
    <LayoutContainer className="max-w-3xl bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
      <LayoutContainer className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <LayoutContainer className="flex flex-col gap-1">
          <LayoutContainer className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-primary shrink-0" />
            <Title level="h2" className="text-xl font-bold text-text-primary">
              {STORE_SETTINGS_TEXTS.TITLE}
            </Title>
          </LayoutContainer>
          <Text as="p" className="text-sm text-text-secondary">
            {STORE_SETTINGS_TEXTS.DESCRIPTION}
          </Text>
        </LayoutContainer>

        <Badge variant={isStoreActive ? 'success' : 'default'} className="shrink-0 w-fit">
          {isStoreActive
            ? STORE_SETTINGS_TEXTS.STATUS_ACTIVE_BADGE
            : STORE_SETTINGS_TEXTS.STATUS_INACTIVE_BADGE}
        </Badge>
      </LayoutContainer>

      <Form onSubmit={handleSave} className="flex flex-col gap-6">
        <LayoutContainer className="bg-background/60 border border-border/80 rounded-xl p-4 sm:p-5">
          <Controller
            control={control}
            name="storeIsOnlineActive"
            render={({ field }) => (
              <Switch
                id="store-links-active-switch"
                checked={Boolean(field.value)}
                onChange={field.onChange}
                disabled={isLoading}
                label={STORE_SETTINGS_TEXTS.SWITCH_ACTIVE_LABEL}
                description={STORE_SETTINGS_TEXTS.SWITCH_ACTIVE_DESC}
              />
            )}
          />
        </LayoutContainer>

        <FormField
          label={STORE_SETTINGS_TEXTS.FIELD_URL_LABEL}
          description={STORE_SETTINGS_TEXTS.FIELD_URL_DESCRIPTION}
          error={errors.storeExternalUrl?.message}
        >
          <Input
            {...register('storeExternalUrl')}
            disabled={isLoading}
            placeholder={STORE_SETTINGS_TEXTS.FIELD_URL_PLACEHOLDER}
          />
        </FormField>

        <LayoutContainer className="pt-2 border-t border-border flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            leftIcon={<Save className="w-4 h-4" />}
          >
            {isLoading ? STORE_SETTINGS_TEXTS.SAVING_BUTTON : STORE_SETTINGS_TEXTS.BUTTON_SAVE}
          </Button>
        </LayoutContainer>
      </Form>
    </LayoutContainer>
  );
};
