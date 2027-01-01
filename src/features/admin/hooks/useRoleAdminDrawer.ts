import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import {
  ROLE_ADMIN_DRAWER_TEXTS,
  type RoleCrudAction,
} from '../ui/components/roles/RoleAdminDrawer.constants';
import { adminService, PermissionGroupItem } from '../services/admin.service';
import { roleAdminSchema, RoleAdminFormData } from '../schemas/roles/role-admin.schema';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';

const defaultRoleValues: RoleAdminFormData = {
  name: '',
  label: '',
  description: '',
  permissions: [],
  canAccessAdmin: false,
};

const ALL_CRUD_KEYS = ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.map((a) => a.action);

export const useRoleAdminDrawer = (role: any, onSaveSuccess: () => void) => {
  const [isLoading, setIsLoading] = useState(false);
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroupItem[]>([]);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);

  const form = useForm<RoleAdminFormData>({
    resolver: zodResolver(roleAdminSchema),
    defaultValues: defaultRoleValues,
  });

  const loadPermissionGroups = useCallback(async () => {
    try {
      setIsLoadingGroups(true);
      const data = await adminService.getPermissionGroups();
      setPermissionGroups(data || []);
    } catch {
      // Falha silenciosa ao carregar presets para não bloquear edição de cargos
    } finally {
      setIsLoadingGroups(false);
    }
  }, []);

  useEffect(() => {
    loadPermissionGroups();
  }, [loadPermissionGroups]);

  useRealtimeEvents('permission-groups', () => {
    loadPermissionGroups();
  });

  useEffect(() => {
    if (role) {
      form.reset({
        name: role.name || '',
        label: role.label || '',
        description: role.description || '',
        permissions: role.permissions || [],
        canAccessAdmin: Boolean(role.canAccessAdmin),
      });
    } else {
      form.reset(defaultRoleValues);
    }
  }, [role, form]);

  const handleTogglePermission = (permissionKey: string) => {
    const current = form.getValues('permissions') || [];
    if (current.includes(permissionKey)) {
      form.setValue(
        'permissions',
        current.filter((p) => p !== permissionKey),
      );
    } else {
      form.setValue('permissions', [...current, permissionKey]);
    }
  };

  const handleToggleModuleAll = (moduleSlug: string, allowedActions?: RoleCrudAction[]) => {
    const current = form.getValues('permissions') || [];
    const actions = allowedActions && allowedActions.length > 0 ? allowedActions : ALL_CRUD_KEYS;
    const modulePerms = actions.map((action) => `${moduleSlug}.${action}`);
    const hasAll = modulePerms.every((perm) => current.includes(perm));

    if (hasAll) {
      form.setValue(
        'permissions',
        current.filter((p) => !modulePerms.includes(p)),
      );
    } else {
      form.setValue('permissions', Array.from(new Set([...current, ...modulePerms])));
    }
  };

  const handleApplyPermissionGroup = (group: PermissionGroupItem, mode: 'merge' | 'replace' = 'merge') => {
    const groupPerms = Array.isArray(group.permissions) ? group.permissions : [];
    const current = form.getValues('permissions') || [];
    const nextPermissions =
      mode === 'replace'
        ? [...groupPerms]
        : Array.from(new Set([...current, ...groupPerms]));

    form.setValue('permissions', nextPermissions);
    if (groupPerms.length > 0 && !form.getValues('canAccessAdmin')) {
      form.setValue('canAccessAdmin', true);
    }
    toast.success(ROLE_ADMIN_DRAWER_TEXTS.PRESETS.APPLIED_TOAST(group.label));
  };

  const handleSubmit = form.handleSubmit(async (data: RoleAdminFormData) => {
    setIsLoading(true);

    try {
      if (role) {
        await adminService.updateRole(role._id || role.id, data);
        toast.success(ROLE_ADMIN_DRAWER_TEXTS.MESSAGES.SUCCESS_UPDATE);
      } else {
        await adminService.createRole(data);
        toast.success(ROLE_ADMIN_DRAWER_TEXTS.MESSAGES.SUCCESS_CREATE);
      }
      onSaveSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || ROLE_ADMIN_DRAWER_TEXTS.MESSAGES.ERROR_SAVE);
    } finally {
      setIsLoading(false);
    }
  });

  return {
    form,
    isLoading,
    permissionGroups,
    isLoadingGroups,
    handleTogglePermission,
    handleToggleModuleAll,
    handleApplyPermissionGroup,
    handleSubmit,
  };
};
