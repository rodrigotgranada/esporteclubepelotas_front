'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { adminPromotionsService } from '../../services/admin-promotions.service';
import { promotionSchema, PromotionFormData } from '../../schemas/promotion.schema';
import { ADMIN_PROMOTIONS_TEXTS } from '../../constants/admin-promotions.constants';
import {
  CreatePromotionPayload,
  PromotionClickMode,
} from '@/features/promotions/types/promotions.types';
import {
  useTransactionalSave,
  verifyUploadedUrl,
  stripBlobUrl,
} from '@/shared/hooks/useTransactionalSave';

interface UsePromotionAdminDrawerProps {
  isOpen: boolean;
  promotionId: string | null;
  onSaveSuccess: () => void;
  onClose: () => void;
}

export const usePromotionAdminDrawer = ({
  isOpen,
  promotionId,
  onSaveSuccess,
  onClose,
}: UsePromotionAdminDrawerProps) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const { isSaving, savingLabel, runTransactionalSave } = useTransactionalSave({
    uploadingMedia: ADMIN_PROMOTIONS_TEXTS.DRAWER.BUTTON_UPLOADING,
    savingDb: ADMIN_PROMOTIONS_TEXTS.DRAWER.BUTTON_SAVING,
  });

  const form = useForm<PromotionFormData>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      title: '',
      imageUrl: '',
      targetUrl: '',
      buttonLabel: '',
      clickMode: 'BUTTON_ONLY',
      showButton: true,
      isActive: true,
    },
  });

  const resetAll = useCallback(() => {
    form.reset({
      title: '',
      imageUrl: '',
      targetUrl: '',
      buttonLabel: '',
      clickMode: 'BUTTON_ONLY',
      showButton: true,
      isActive: true,
    });
    setImageFile(null);
    setPreviewUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
  }, [form]);

  useEffect(() => {
    if (!isOpen) {
      resetAll();
      return;
    }

    if (promotionId) {
      setIsLoadingDetails(true);
      adminPromotionsService
        .getPromotionById(promotionId)
        .then((promo) => {
          const mode: PromotionClickMode = promo.clickMode === 'FULL_IMAGE' ? 'FULL_IMAGE' : 'BUTTON_ONLY';
          form.reset({
            title: promo.title || '',
            imageUrl: promo.imageUrl || '',
            targetUrl: promo.targetUrl || '',
            buttonLabel: promo.buttonLabel || '',
            clickMode: mode,
            showButton: mode === 'BUTTON_ONLY' ? true : promo.showButton !== false,
            isActive: Boolean(promo.isActive),
          });
          setPreviewUrl(promo.imageUrl || null);
          setImageFile(null);
        })
        .catch(() => {
          toast.error(ADMIN_PROMOTIONS_TEXTS.TOAST.LOAD_ERROR);
          onClose();
        })
        .finally(() => {
          setIsLoadingDetails(false);
        });
    } else {
      resetAll();
    }
  }, [isOpen, promotionId, form, onClose, resetAll]);

  const handleCropSave = useCallback(
    (blob: Blob) => {
      const file = new File([blob], 'promocao.jpg', { type: blob.type || 'image/jpeg' });
      const nextPreview = URL.createObjectURL(blob);
      setImageFile(file);
      setPreviewUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return nextPreview;
      });
    },
    [],
  );

  const handleImageRemove = useCallback(() => {
    setImageFile(null);
    setPreviewUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return null;
    });
    form.setValue('imageUrl', '');
  }, [form]);

  const onSubmit = form.handleSubmit((data: PromotionFormData) => {
    const existingPublicUrl = stripBlobUrl(data.imageUrl || '', '');
    if (!imageFile && !existingPublicUrl) {
      toast.error(ADMIN_PROMOTIONS_TEXTS.DRAWER.ARTWORK_REQUIRED_ERROR);
      return;
    }

    runTransactionalSave({
      hasPendingMedia: Boolean(imageFile),
      uploadMedia: async () => {
        if (!imageFile) return { uploadedUrl: existingPublicUrl };
        const res = await adminPromotionsService.uploadImage(imageFile);
        return { uploadedUrl: verifyUploadedUrl(res) };
      },
      saveToDb: async (uploadResult) => {
        const finalImageUrl = uploadResult?.uploadedUrl || existingPublicUrl;
        const clickMode = data.clickMode;
        const showButton = clickMode === 'BUTTON_ONLY' ? true : Boolean(data.showButton);
        const payload: CreatePromotionPayload = {
          title: data.title.trim(),
          imageUrl: finalImageUrl,
          targetUrl: data.targetUrl?.trim() || null,
          buttonLabel: showButton ? data.buttonLabel?.trim() || null : null,
          clickMode,
          showButton,
          isActive: Boolean(data.isActive),
        };

        if (promotionId) {
          return await adminPromotionsService.updatePromotion(promotionId, payload);
        }
        return await adminPromotionsService.createPromotion(payload);
      },
      onConfirmed: () => {
        toast.success(
          promotionId
            ? ADMIN_PROMOTIONS_TEXTS.TOAST.UPDATED
            : ADMIN_PROMOTIONS_TEXTS.TOAST.CREATED,
        );
        resetAll();
        onSaveSuccess();
      },
      onError: () => {
        toast.error(ADMIN_PROMOTIONS_TEXTS.TOAST.SAVE_ERROR);
      },
    });
  });

  const clickMode = form.watch('clickMode');
  const showButton = form.watch('showButton');

  const handleClickModeChange = useCallback(
    (nextMode: PromotionClickMode) => {
      form.setValue('clickMode', nextMode, { shouldDirty: true, shouldValidate: true });
      if (nextMode === 'BUTTON_ONLY') {
        form.setValue('showButton', true, { shouldDirty: true });
      }
    },
    [form],
  );

  return {
    form,
    previewUrl,
    clickMode,
    showButton,
    isLoadingDetails,
    isSaving,
    savingLabel,
    handleClickModeChange,
    handleCropSave,
    handleImageRemove,
    onSubmit,
  };
};
