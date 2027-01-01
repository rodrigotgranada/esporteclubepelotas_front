import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import { adminService, PermissionGroupItem } from '../services/admin.service';
import {
  permissionGroupSchema,
  PermissionGroupFormData,
} from '../schemas/roles/permission-group.schema';
import { PERMISSION_GROUP_TEXTS } from '../ui/components/roles/PermissionGroupDrawer.constants';
import {
  ROLE_ADMIN_DRAWER_TEXTS,
  type RoleCrudAction,
} from '../ui/components/roles/RoleAdminDrawer.constants';

const DEFAULT_VALUES: PermissionGroupFormData = {
  name: '',
  label: '',
  description: '',
  canAccessAdmin: true,
  permissions: [],
};

const CRUD_KEYS = ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.map((a) => a.action);

export const usePermissionGroupDrawer = (
  group: PermissionGroupItem | null,
  isOpen: boolean,
  onSaveSuccess: () => void,
) => {
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<PermissionGroupFormData>({
    resolver: zodResolver(permissionGroupSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (group) {
      form.reset({
        name: group.name || '',
        label: group.label || '',
        description: group.description || '',
        canAccessAdmin: group.canAccessAdmin ?? true,
        permissions: Array.isArray(group.permissions) ? [...group.permissions] : [],
      });
    } else {
      form.reset(DEFAULT_VALUES);
    }
  }, [group, isOpen, form]);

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
    const actions = allowedActions && allowedActions.length > 0 ? allowedActions : CRUD_KEYS;
    const modulePerms = actions.map((action) => `${moduleSlug}.${action}`);
    const hasAll = modulePerms.every((perm) => current.includes(perm));

    if (hasAll) {
      form.setValue(
        'permissions',
        current.filter((p) => !modulePerms.includes(p)),
      );
    } else {
      const merged = Array.from(new Set([...current, ...modulePerms]));
      form.setValue('permissions', merged);
    }
  };

  const handleSubmit = form.handleSubmit(async (data: PermissionGroupFormData) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      if (group) {
        await adminService.updatePermissionGroup(group.id, {
          label: data.label,
          description: data.description || '',
          canAccessAdmin: data.canAccessAdmin,
          permissions: data.permissions,
        });
        toast.success(PERMISSION_GROUP_TEXTS.MESSAGES.SUCCESS_UPDATE);
      } else {
        await adminService.createPermissionGroup({
          name: data.name,
          label: data.label,
          description: data.description || '',
          canAccessAdmin: data.canAccessAdmin,
          permissions: data.permissions,
        });
        toast.success(PERMISSION_GROUP_TEXTS.MESSAGES.SUCCESS_CREATE);
      }
      onSaveSuccess();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || PERMISSION_GROUP_TEXTS.MESSAGES.ERROR_SAVE);
    } finally {
      setIsSaving(false);
    }
  });

  return {
    form,
    isSaving,
    handleTogglePermission,
    handleToggleModuleAll,
    handleSubmit,
  };
};
