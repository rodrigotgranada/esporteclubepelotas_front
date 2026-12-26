import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { updatePassword } from '@/services/profile.service';
import { hasAdminPanelAccess } from '@/features/admin/constants/admin-rbac.constants';
import { resolveLoginPath } from '@/shared/utils';
import { CHANGE_TEMPORARY_PASSWORD_TEXTS } from '../constants/change-temporary-password.constants';
import {
  changeTemporaryPasswordSchema,
  ChangeTemporaryPasswordForm,
} from '../schemas/auth.schemas';

export const useChangeTemporaryPassword = () => {
  const router = useRouter();
  const { user, updateUser, logout } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ChangeTemporaryPasswordForm>({
    resolver: zodResolver(changeTemporaryPasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleSubmit = form.handleSubmit(async (data: ChangeTemporaryPasswordForm) => {
    try {
      setIsLoading(true);
      await updatePassword(data.currentPassword, data.newPassword);
      updateUser({ mustChangePassword: false });
      toast.success(CHANGE_TEMPORARY_PASSWORD_TEXTS.TOAST_SUCCESS);

      if (hasAdminPanelAccess(user)) {
        router.push('/gestao');
      } else {
        const publicAuthEnabled = useSettingsStore.getState().settings?.publicAuthEnabled;
        router.push(publicAuthEnabled === false ? resolveLoginPath({ publicAuthEnabled }) : '/profile');
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || CHANGE_TEMPORARY_PASSWORD_TEXTS.TOAST_ERROR_GENERIC;
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  });

  return {
    form,
    isLoading,
    handleSubmit,
    logout,
    router,
  };
};

