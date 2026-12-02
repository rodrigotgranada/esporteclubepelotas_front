'use client';

import React from 'react';
import { Controller } from 'react-hook-form';
import { Save } from 'lucide-react';
import {
  Drawer,
  LayoutContainer,
  Text,
  Form,
  Input,
  Button,
  Switch,
  Spinner,
  FormField,
  ImageCropper,
} from '@/shared/ui/components';
import { ADMIN_PROMOTIONS_TEXTS } from '../../../constants/admin-promotions.constants';
import { usePromotionAdminDrawer } from '../../../hooks/promotions/usePromotionAdminDrawer';

export interface PromotionAdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  promotionId: string | null;
  onSaveSuccess: () => void;
}

export const PromotionAdminDrawer: React.FC<PromotionAdminDrawerProps> = ({
  isOpen,
  onClose,
  promotionId,
  onSaveSuccess,
}) => {
  const texts = ADMIN_PROMOTIONS_TEXTS.DRAWER;

  const {
    form,
    previewUrl,
    isLoadingDetails,
    isSaving,
    savingLabel,
    handleCropSave,
    handleImageRemove,
    onSubmit,
  } = usePromotionAdminDrawer({
    isOpen,
    promotionId,
    onSaveSuccess,
    onClose,
  });

  const {
    register,
    control,
    formState: { errors },
  } = form;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={promotionId ? texts.TITLE_EDIT : texts.TITLE_CREATE}
      size="lg"
    >
      {isLoadingDetails ? (
        <LayoutContainer className="flex flex-col items-center justify-center p-16">
          <Spinner size={36} />
        </LayoutContainer>
      ) : (
        <Form onSubmit={onSubmit} className="flex flex-col gap-5 p-6">
          <FormField label={texts.LABEL_TITLE} error={errors.title?.message}>
            <Input
              {...register('title')}
              placeholder={texts.PLACEHOLDER_TITLE}
              disabled={isSaving}
            />
          </FormField>

          <LayoutContainer className="flex flex-col gap-2">
            <Text as="span" className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              {texts.LABEL_ARTWORK}
            </Text>
            <ImageCropper
              initialImage={previewUrl}
              onCropSave={handleCropSave}
              onImageRemove={handleImageRemove}
              shape="rect"
              allowFreeCrop={true}
              aspect={16 / 10}
              className="w-full"
            />
            <Text as="span" className="text-[11px] text-text-secondary">
              {texts.ARTWORK_HINT}
            </Text>
          </LayoutContainer>

          <FormField
            label={texts.LABEL_TARGET_URL}
            error={errors.targetUrl?.message}
            description={texts.HINT_TARGET_URL}
          >
            <Input
              {...register('targetUrl')}
              placeholder={texts.PLACEHOLDER_TARGET_URL}
              disabled={isSaving}
            />
          </FormField>

          <FormField label={texts.LABEL_BUTTON_LABEL} error={errors.buttonLabel?.message}>
            <Input
              {...register('buttonLabel')}
              placeholder={texts.PLACEHOLDER_BUTTON_LABEL}
              disabled={isSaving}
            />
          </FormField>

          <LayoutContainer className="p-4 rounded-xl border border-border bg-surface/60">
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch
                  id="promotion-is-active"
                  label={texts.LABEL_IS_ACTIVE}
                  description={texts.DESC_IS_ACTIVE}
                  checked={Boolean(field.value)}
                  onChange={(checked) => field.onChange(checked)}
                  disabled={isSaving}
                />
              )}
            />
          </LayoutContainer>

          <LayoutContainer className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
              {texts.BUTTON_CANCEL}
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              {isSaving ? (savingLabel || texts.BUTTON_SAVING) : texts.BUTTON_SAVE}
            </Button>
          </LayoutContainer>
        </Form>
      )}
    </Drawer>
  );
};
