'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import {
  EmailTemplate,
  emailTemplatesApi,
  UpdateEmailTemplatePayload,
} from '@/shared/api/email-templates.api';
import { uploadMedia } from '@/shared/services/media-upload.service';
import {
  EmailTemplateFormValues,
  emailTemplateSchema,
} from '@/features/admin/schemas/settings/email-template.schema';
import { EMAIL_TEMPLATES_TEXTS } from '@/features/admin/ui/components/settings/email/EmailTemplatesTab.constants';

export type PreviewViewport = 'DESKTOP' | 'MOBILE';

function mapTemplateToForm(template: EmailTemplate): EmailTemplateFormValues {
  return {
    subject: template.subject,
    preheader: template.preheader || '',
    headerBgColor: template.headerBgColor || '#0f2d59',
    accentColor: template.accentColor || '#fbc02d',
    headerTitle: template.headerTitle || 'Esporte Clube Pelotas',
    headerSubtitle: template.headerSubtitle || '',
    logoUrl: template.logoUrl || null,
    bannerUrl: template.bannerUrl || null,
    heading: template.heading,
    bodyHtml: template.bodyHtml,
    ctaLabel: template.ctaLabel || '',
    ctaUrlPlaceholder: template.ctaUrlPlaceholder || '',
    footerText: template.footerText || '',
    active: template.active,
  };
}

function buildPayload(values: EmailTemplateFormValues): UpdateEmailTemplatePayload {
  return {
    subject: values.subject.trim(),
    preheader: values.preheader?.trim() || '',
    headerBgColor: values.headerBgColor.trim(),
    accentColor: values.accentColor.trim(),
    headerTitle: values.headerTitle.trim(),
    headerSubtitle: values.headerSubtitle?.trim() || '',
    logoUrl: values.logoUrl || null,
    bannerUrl: values.bannerUrl || null,
    heading: values.heading.trim(),
    bodyHtml: values.bodyHtml,
    ctaLabel: values.ctaLabel?.trim() || '',
    ctaUrlPlaceholder: values.ctaUrlPlaceholder?.trim() || '',
    footerText: values.footerText?.trim() || '',
    active: values.active,
  };
}

export const useEmailTemplatesTab = () => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('DESKTOP');
  const [previewHtml, setPreviewHtml] = useState('');
  const [previewSubject, setPreviewSubject] = useState('');
  const [testTargetEmail, setTestTargetEmail] = useState('');
  const [testError, setTestError] = useState<string | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveLockRef = useRef(false);

  const form = useForm<EmailTemplateFormValues>({
    resolver: zodResolver(emailTemplateSchema),
    defaultValues: {
      subject: '',
      preheader: '',
      headerBgColor: '#0f2d59',
      accentColor: '#fbc02d',
      headerTitle: 'Esporte Clube Pelotas',
      headerSubtitle: '',
      logoUrl: null,
      bannerUrl: null,
      heading: '',
      bodyHtml: '',
      ctaLabel: '',
      ctaUrlPlaceholder: '',
      footerText: '',
      active: true,
    },
  });

  const {
    reset,
    watch,
    setValue,
    getValues,
    handleSubmit,
    formState: { isDirty },
  } = form;

  const selectedTemplate =
    templates.find((tpl) => tpl.templateKey === selectedKey) ?? null;

  const fetchPreview = useCallback(
    async (key: string, values: EmailTemplateFormValues) => {
      if (!key) return;
      const parsed = emailTemplateSchema.safeParse(values);
      if (!parsed.success) return;

      setIsPreviewLoading(true);
      try {
        const res = await emailTemplatesApi.previewTemplate(key, buildPayload(parsed.data));
        setPreviewHtml(res.html);
        setPreviewSubject(res.subject);
      } catch {
        // Preview ignora erro transitório de digitação
      } finally {
        setIsPreviewLoading(false);
      }
    },
    [],
  );

  const loadTemplates = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await emailTemplatesApi.listTemplates();
      setTemplates(list);
      if (list.length > 0) {
        const first = list[0];
        setSelectedKey(first.templateKey);
        const mapped = mapTemplateToForm(first);
        reset(mapped);
        await fetchPreview(first.templateKey, mapped);
      }
    } catch {
      toast.error(EMAIL_TEMPLATES_TEXTS.TOAST_LOADED_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, [fetchPreview, reset]);

  useEffect(() => {
    loadTemplates();
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    };
  }, [loadTemplates]);

  const watchedValues = watch();

  useEffect(() => {
    if (!selectedKey || isLoading) return;
    if (previewTimerRef.current) clearTimeout(previewTimerRef.current);

    previewTimerRef.current = setTimeout(() => {
      fetchPreview(selectedKey, watchedValues);
    }, 350);
  }, [fetchPreview, isLoading, selectedKey, JSON.stringify(watchedValues)]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectTemplate = async (nextKey: string) => {
    setSelectedKey(nextKey);
    const target = templates.find((tpl) => tpl.templateKey === nextKey);
    if (!target) return;
    const mapped = mapTemplateToForm(target);
    reset(mapped);
    await fetchPreview(nextKey, mapped);
  };

  const handleInsertVariable = (variable: string) => {
    const token = `{{${variable}}}`;
    const currentBody = getValues('bodyHtml') || '';
    setValue('bodyHtml', `${currentBody} ${token}`.trimStart(), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleUploadBanner = async (file: File) => {
    if (isUploadingBanner) return;
    setIsUploadingBanner(true);
    try {
      const result = await uploadMedia(file, {
        endpoint: '/admin/email-templates/upload-banner',
        folder: 'email-templates',
        prefix: 'banner',
      });
      setValue('bannerUrl', result.url, { shouldDirty: true, shouldValidate: true });
      toast.success(EMAIL_TEMPLATES_TEXTS.TOAST_BANNER_UPLOADED);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_TEMPLATES_TEXTS.TOAST_BANNER_ERROR;
      toast.error(msg);
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const handleRemoveBanner = () => {
    setValue('bannerUrl', null, { shouldDirty: true, shouldValidate: true });
  };

  const handleSave = handleSubmit(async (data) => {
    if (!selectedKey || saveLockRef.current) return;
    saveLockRef.current = true;
    setIsSaving(true);
    try {
      const updated = await emailTemplatesApi.updateTemplate(
        selectedKey,
        buildPayload(data),
      );
      setTemplates((prev) =>
        prev.map((item) => (item.templateKey === updated.templateKey ? updated : item)),
      );
      const mapped = mapTemplateToForm(updated);
      reset(mapped);
      await fetchPreview(updated.templateKey, mapped);
      toast.success(EMAIL_TEMPLATES_TEXTS.TOAST_SAVED);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_TEMPLATES_TEXTS.TOAST_SAVE_ERROR;
      toast.error(msg);
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  });

  const handleResetDefault = async () => {
    if (!selectedKey || isResetting) return;
    setIsResetting(true);
    try {
      const restored = await emailTemplatesApi.resetTemplate(selectedKey);
      setTemplates((prev) =>
        prev.map((item) => (item.templateKey === restored.templateKey ? restored : item)),
      );
      const mapped = mapTemplateToForm(restored);
      reset(mapped);
      await fetchPreview(restored.templateKey, mapped);
      toast.success(EMAIL_TEMPLATES_TEXTS.TOAST_RESET_DONE);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_TEMPLATES_TEXTS.TOAST_RESET_ERROR;
      toast.error(msg);
    } finally {
      setIsResetting(false);
    }
  };

  const handleTestEmailChange = (value: string) => {
    setTestTargetEmail(value);
    if (testError) setTestError(null);
  };

  const handleSendTest = async () => {
    if (!selectedKey || isSendingTest) return;
    if (isDirty) {
      toast.error(EMAIL_TEMPLATES_TEXTS.TEST_UNSAVED_WARNING);
      return;
    }
    const email = testTargetEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setTestError(EMAIL_TEMPLATES_TEXTS.TEST_EMAIL_INVALID);
      return;
    }
    setIsSendingTest(true);
    setTestError(null);
    try {
      const res = await emailTemplatesApi.sendTemplateTest(selectedKey, email);
      toast.success(res.message || EMAIL_TEMPLATES_TEXTS.TOAST_TEST_SENT);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        EMAIL_TEMPLATES_TEXTS.TOAST_TEST_ERROR;
      toast.error(msg);
    } finally {
      setIsSendingTest(false);
    }
  };

  return {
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
  };
};
