import { startTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { loginSchema, LoginForm } from '../schemas';
import { authRepository } from '../repositories';
import { AUTH_TEXTS } from '../constants';
import { Toast } from '@/shared/ui/components';
import { isSafeRelativeRedirect } from '@/shared/utils';
import { hasAdminPanelAccess } from '@/features/admin/constants/admin-rbac.constants';

export type LoginMode = 'public' | 'admin';

export const useLogin = (mode: LoginMode = 'public') => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);
  const setPendingVerificationEmail = useAuthStore((state) => state.setPendingVerificationEmail);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    const cleanCpf = data.cpf.replace(/\D/g, '');
    try {
      const response = await authRepository.login({
        ...data,
        cpf: cleanCpf,
        adminPortal: mode === 'admin',
      });
      const { accessToken, user } = response;

      if (mode === 'admin' && !hasAdminPanelAccess(user)) {
        logout();
        Toast.error(AUTH_TEXTS.ADMIN_LOGIN_FORBIDDEN_ERROR);
        return;
      }

      setAuth(accessToken, user);

      startTransition(() => {
        if (user.status === 'PENDING') {
          setPendingVerificationEmail(user.email);
          const currentReturnUrl = searchParams.get('returnUrl');
          if (currentReturnUrl) {
            router.push(`/verify-email?returnUrl=${encodeURIComponent(currentReturnUrl)}`);
          } else {
            router.push('/verify-email');
          }
        } else if (user.mustChangePassword) {
          router.push('/change-temporary-password');
        } else {
          const fallbackRoute = mode === 'admin' ? '/gestao' : '/';
          router.push(
            isSafeRelativeRedirect(searchParams.get('returnUrl'))
              ? searchParams.get('returnUrl')!
              : fallbackRoute,
          );
        }
      });
    } catch (error: unknown) {
      const err = error as {
        response?: { status?: number; data?: { message?: string; email?: string } };
      };

      if (err.response?.status === 401) {
        Toast.error('CPF ou senha incorretos.');
      } else if (
        (err.response?.status === 403 || err.response?.status === 400) &&
        err.response?.data?.message
      ) {
        Toast.error(err.response.data.message);
      } else {
        Toast.error('Ocorreu um erro ao fazer login. Tente novamente.');
      }
    }
  };

  return {
    form,
    onSubmit,
  };
};
