import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSettingsStore, Settings } from '@/store/useSettingsStore';
import { useAuthStore } from '@/store/useAuthStore';
import { settingsApi } from '@/shared/api/settings.api';
import toast from 'react-hot-toast';
import { GENERAL_SETTINGS_TEXTS } from '../../ui/components/settings/general/GeneralSettingsTab.constants';
import {
  isBlobUrl,
  sanitizeMediaUrlList,
  stripBlobUrl,
  useTransactionalSave,
  verifyUploadedUrl,
} from '@/shared/hooks/useTransactionalSave';
import {
  generalSettingsSchema,
  GeneralSettingsFormData,
} from '../../schemas/settings/general-settings.schema';
import { getUserRoleNames } from '../../constants/admin-rbac.constants';

export const useGeneralSettingsTab = () => {
  const { settings, setSettings } = useSettingsStore();
  const { user } = useAuthStore();
  const isOwner = getUserRoleNames(user).includes('OWNER');
  const isFetching = false;
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [comingSoonFileToUpload, setComingSoonFileToUpload] = useState<File | null>(null);
  const comingSoonFileInputRef = useRef<HTMLInputElement>(null);

  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);

  const { isSaving, savingLabel, runTransactionalSave } = useTransactionalSave({
    uploadingMedia: GENERAL_SETTINGS_TEXTS.BUTTON_UPLOADING_LOGO,
    savingDb: GENERAL_SETTINGS_TEXTS.BUTTON_SAVING,
  });

  const form = useForm<GeneralSettingsFormData>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
      clubName: 'Esporte Clube Pelotas',
      clubLogoUrl: null,
      clubLogoGallery: [],
      newsletterIsActive: true,
      publicAuthEnabled: true,
      comingSoonEnabled: false,
      comingSoonImageUrl: null,
      developerCreditEnabled: false,
      developerCreditName: '',
      developerCreditUrl: '',
    },
  });

  const previewLogo = form.watch('clubLogoUrl');
  const gallery = form.watch('clubLogoGallery') || [];
  const newsletterIsActive = form.watch('newsletterIsActive');
  const publicAuthEnabled = form.watch('publicAuthEnabled');
  const comingSoonEnabled = form.watch('comingSoonEnabled');
  const comingSoonImageUrl = form.watch('comingSoonImageUrl');
  const developerCreditEnabled = form.watch('developerCreditEnabled');
  const developerCreditName = form.watch('developerCreditName') || '';
  const developerCreditUrl = form.watch('developerCreditUrl') || '';

  useEffect(() => {
    if (settings) {
      form.setValue('clubName', settings.clubName || '');
      form.setValue(
        'newsletterIsActive',
        settings.newsletterIsActive !== undefined ? settings.newsletterIsActive : true,
      );
      form.setValue(
        'publicAuthEnabled',
        settings.publicAuthEnabled !== undefined ? settings.publicAuthEnabled : true,
      );
      form.setValue('comingSoonEnabled', Boolean(settings.comingSoonEnabled));
      if (!comingSoonFileToUpload) {
        form.setValue('comingSoonImageUrl', settings.comingSoonImageUrl || null);
      }
      form.setValue('developerCreditEnabled', Boolean(settings.developerCreditEnabled));
      form.setValue('developerCreditName', settings.developerCreditName || '');
      form.setValue('developerCreditUrl', settings.developerCreditUrl || '');
      form.setValue(
        'clubLogoGallery',
        settings.clubLogoGallery?.length
          ? settings.clubLogoGallery
          : settings.clubLogoUrl
            ? [settings.clubLogoUrl]
            : [],
      );
      if (!fileToUpload) {
        form.setValue('clubLogoUrl', settings.clubLogoUrl || null);
      }
    }
  }, [settings, fileToUpload, form]);

  useEffect(() => {
    return () => {
      if (previewLogo && isBlobUrl(previewLogo)) {
        URL.revokeObjectURL(previewLogo);
      }
    };
  }, [previewLogo]);

  useEffect(() => {
    return () => {
      if (comingSoonImageUrl && isBlobUrl(comingSoonImageUrl)) {
        URL.revokeObjectURL(comingSoonImageUrl);
      }
    };
  }, [comingSoonImageUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (cropImageSrc && isBlobUrl(cropImageSrc)) {
        URL.revokeObjectURL(cropImageSrc);
      }
      const url = URL.createObjectURL(file);
      setOriginalFile(file);
      setCropImageSrc(url);
      setIsCropModalOpen(true);
    }
  };

  const handleCropSave = (croppedBlob: Blob) => {
    if (previewLogo && isBlobUrl(previewLogo)) {
      URL.revokeObjectURL(previewLogo);
    }
    const url = URL.createObjectURL(croppedBlob);
    form.setValue('clubLogoUrl', url);
    setFileToUpload(new File([croppedBlob], 'logo.png', { type: 'image/png' }));
    setIsCropModalOpen(false);
  };

  const handleUseOriginal = () => {
    if (cropImageSrc && originalFile) {
      form.setValue('clubLogoUrl', cropImageSrc);
      setFileToUpload(originalFile);
      setIsCropModalOpen(false);
    }
  };

  const handleSelectFromGallery = (url: string) => {
    form.setValue('clubLogoUrl', url);
    setFileToUpload(null);
  };

  const handleRemoveFromGallery = (url: string) => {
    const newGallery = gallery.filter((item) => item !== url);
    form.setValue('clubLogoGallery', newGallery);
  };

  const handleTriggerComingSoonUpload = () => {
    comingSoonFileInputRef.current?.click();
  };

  const handleComingSoonFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (comingSoonImageUrl && isBlobUrl(comingSoonImageUrl)) {
      URL.revokeObjectURL(comingSoonImageUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setComingSoonFileToUpload(file);
    form.setValue('comingSoonImageUrl', blobUrl, { shouldValidate: true });
    e.target.value = '';
  };

  const handleRemoveComingSoonImage = () => {
    if (comingSoonImageUrl && isBlobUrl(comingSoonImageUrl)) {
      URL.revokeObjectURL(comingSoonImageUrl);
    }
    setComingSoonFileToUpload(null);
    form.setValue('comingSoonImageUrl', null, { shouldValidate: true });
    form.setValue('comingSoonEnabled', false, { shouldValidate: true });
  };

  const handleSave = form.handleSubmit(async (data: GeneralSettingsFormData) => {
    await runTransactionalSave<
      { uploadedLogoUrl?: string; uploadedComingSoonUrl?: string } | undefined,
      Settings
    >({
      hasPendingMedia: Boolean(fileToUpload || comingSoonFileToUpload),
      uploadMedia: async () => {
        const uploadedLogoUrl = fileToUpload
          ? verifyUploadedUrl(await settingsApi.uploadLogoMedia(fileToUpload))
          : undefined;
        const uploadedComingSoonUrl = comingSoonFileToUpload
          ? verifyUploadedUrl(await settingsApi.uploadComingSoonImage(comingSoonFileToUpload))
          : undefined;
        return { uploadedLogoUrl, uploadedComingSoonUrl };
      },
      saveToDb: async (uploaded) => {
        const finalUrl = uploaded?.uploadedLogoUrl
          ? uploaded.uploadedLogoUrl
          : stripBlobUrl(data.clubLogoUrl, settings?.clubLogoUrl || '');

        let finalGallery = sanitizeMediaUrlList(data.clubLogoGallery);
        if (finalUrl && !finalGallery.includes(finalUrl)) {
          finalGallery = [finalUrl, ...finalGallery];
        }

        const payload: Record<string, unknown> = {
          clubName: data.clubName.trim(),
          clubLogoUrl: finalUrl,
          clubLogoGallery: finalGallery,
          newsletterIsActive: data.newsletterIsActive !== undefined ? data.newsletterIsActive : true,
          publicAuthEnabled: data.publicAuthEnabled !== undefined ? data.publicAuthEnabled : true,
        };

        if (isOwner) {
          const finalComingSoonUrl = uploaded?.uploadedComingSoonUrl
            ? uploaded.uploadedComingSoonUrl
            : stripBlobUrl(data.comingSoonImageUrl, settings?.comingSoonImageUrl || '');
          payload.comingSoonEnabled = Boolean(data.comingSoonEnabled);
          payload.comingSoonImageUrl = finalComingSoonUrl || '';
          payload.developerCreditEnabled = Boolean(data.developerCreditEnabled);
          payload.developerCreditName = (data.developerCreditName || '').trim();
          payload.developerCreditUrl = (data.developerCreditUrl || '').trim();
        }

        const res = await settingsApi.updateSettings(payload);
        return res;
      },
      onConfirmed: (savedSettings) => {
        toast.success(GENERAL_SETTINGS_TEXTS.TOAST_SUCCESS);
        setSettings(savedSettings);
        form.setValue('clubLogoUrl', savedSettings.clubLogoUrl || null);
        form.setValue('clubLogoGallery', savedSettings.clubLogoGallery || []);
        form.setValue('comingSoonEnabled', Boolean(savedSettings.comingSoonEnabled));
        form.setValue('comingSoonImageUrl', savedSettings.comingSoonImageUrl || null);
        setFileToUpload(null);
        setComingSoonFileToUpload(null);
      },
      onError: (err: any) => {
        console.error('Failed to update general settings:', err);
        toast.error(err?.response?.data?.message || err?.message || GENERAL_SETTINGS_TEXTS.TOAST_ERROR);
      },
    });
  });

  return {
    form,
    isOwner,
    isSaving,
    savingLabel,
    isFetching,
    previewLogo,
    gallery,
    newsletterIsActive,
    setNewsletterIsActive: (val: boolean) => form.setValue('newsletterIsActive', val),
    publicAuthEnabled,
    setPublicAuthEnabled: (val: boolean) => form.setValue('publicAuthEnabled', val),
    comingSoonEnabled,
    setComingSoonEnabled: (val: boolean) =>
      form.setValue('comingSoonEnabled', val, { shouldValidate: true }),
    comingSoonImageUrl,
    comingSoonFileInputRef,
    handleTriggerComingSoonUpload,
    handleComingSoonFileChange,
    handleRemoveComingSoonImage,
    developerCreditEnabled,
    setDeveloperCreditEnabled: (val: boolean) =>
      form.setValue('developerCreditEnabled', val, { shouldValidate: true }),
    developerCreditName,
    developerCreditUrl,
    isCropModalOpen,
    setIsCropModalOpen,
    cropImageSrc,
    handleFileChange,
    handleCropSave,
    handleUseOriginal,
    handleSelectFromGallery,
    handleRemoveFromGallery,
    handleSave,
  };
};
