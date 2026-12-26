import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import {
  adminService,
  ModuleRoleAccessItem,
  SystemModuleAccessResponse,
} from '../services/admin.service';
import { MODULE_ACCESS_MODAL_TEXTS } from '../ui/components/modules/ModuleAccessModal.constants';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';

const ALL_CRUD_ACTIONS = MODULE_ACCESS_MODAL_TEXTS.CRUD_ACTIONS.map((a) => a.action);

export interface RoleGrantState {
  roleId: string;
  canAccessAdmin: boolean;
  actions: string[];
}

export const useModuleAccessModal = (
  moduleId: string | null,
  isOpen: boolean,
  onClose: () => void,
  onSaved?: () => void,
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [moduleInfo, setModuleInfo] = useState<SystemModuleAccessResponse['module'] | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [roles, setRoles] = useState<ModuleRoleAccessItem[]>([]);
  const [grantsByRoleId, setGrantsByRoleId] = useState<Record<string, RoleGrantState>>({});
  const { fetchModules } = useSystemModulesStore();

  const loadAccess = useCallback(async () => {
    if (!moduleId) return;
    try {
      setIsLoading(true);
      const data = await adminService.getSystemModuleAccess(moduleId);
      setModuleInfo(data.module);
      setIsActive(Boolean(data.module?.isActive));
      setRoles(data.roles || []);

      const initialGrants: Record<string, RoleGrantState> = {};
      (data.roles || []).forEach((role) => {
        initialGrants[role.roleId] = {
          roleId: role.roleId,
          canAccessAdmin: Boolean(role.canAccessAdmin),
          actions: Array.isArray(role.actions) ? [...role.actions] : [],
        };
      });
      setGrantsByRoleId(initialGrants);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || MODULE_ACCESS_MODAL_TEXTS.MESSAGES.ERROR_LOAD);
      onClose();
    } finally {
      setIsLoading(false);
    }
  }, [moduleId, onClose]);

  useEffect(() => {
    if (isOpen && moduleId) {
      loadAccess();
    } else if (!isOpen) {
      setModuleInfo(null);
      setRoles([]);
      setGrantsByRoleId({});
    }
  }, [isOpen, moduleId, loadAccess]);

  const isRoleLocked = (roleName: string) => {
    const normalized = (roleName || '').trim().toUpperCase();
    return normalized === 'OWNER' || normalized === 'ADMIN';
  };

  const handleToggleActive = (checked: boolean) => {
    setIsActive(checked);
  };

  const handleToggleAdminAccess = (roleId: string, checked: boolean) => {
    setGrantsByRoleId((prev) => {
      const current = prev[roleId] || { roleId, canAccessAdmin: false, actions: [] };
      return {
        ...prev,
        [roleId]: { ...current, canAccessAdmin: checked },
      };
    });
  };

  const handleToggleAction = (roleId: string, action: string) => {
    setGrantsByRoleId((prev) => {
      const current = prev[roleId] || { roleId, canAccessAdmin: false, actions: [] };
      const exists = current.actions.includes(action);
      const nextActions = exists
        ? current.actions.filter((a) => a !== action)
        : [...current.actions, action];

      return {
        ...prev,
        [roleId]: {
          ...current,
          actions: nextActions,
        },
      };
    });
  };

  const handleToggleAllActions = (roleId: string) => {
    setGrantsByRoleId((prev) => {
      const current = prev[roleId] || { roleId, canAccessAdmin: false, actions: [] };
      const hasAll = ALL_CRUD_ACTIONS.every((a) => current.actions.includes(a));
      return {
        ...prev,
        [roleId]: {
          ...current,
          actions: hasAll ? [] : [...ALL_CRUD_ACTIONS],
        },
      };
    });
  };

  const handleSave = async () => {
    if (!moduleId || isSaving) return;

    try {
      setIsSaving(true);
      const roleGrants = roles
        .filter((role) => !isRoleLocked(role.name))
        .map((role) => {
          const state = grantsByRoleId[role.roleId] || {
            roleId: role.roleId,
            canAccessAdmin: role.canAccessAdmin,
            actions: role.actions || [],
          };
          return {
            roleId: role.roleId,
            canAccessAdmin: state.canAccessAdmin,
            actions: state.actions,
          };
        });

      await adminService.updateSystemModuleAccess(moduleId, {
        isActive,
        roleGrants,
      });

      toast.success(MODULE_ACCESS_MODAL_TEXTS.MESSAGES.SUCCESS_SAVE);
      await fetchModules(true);
      onSaved?.();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || MODULE_ACCESS_MODAL_TEXTS.MESSAGES.ERROR_SAVE);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isLoading,
    isSaving,
    moduleInfo,
    isActive,
    roles,
    grantsByRoleId,
    isRoleLocked,
    handleToggleActive,
    handleToggleAdminAccess,
    handleToggleAction,
    handleToggleAllActions,
    handleSave,
  };
};
