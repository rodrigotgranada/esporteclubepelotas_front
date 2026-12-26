import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { adminService, PermissionGroupItem } from '../services/admin.service';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { PERMISSION_GROUP_TEXTS } from '../ui/components/roles/PermissionGroupDrawer.constants';

export const usePermissionGroupsList = () => {
  const [groups, setGroups] = useState<PermissionGroupItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<PermissionGroupItem | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<PermissionGroupItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadGroups = useCallback(async (options?: { silent?: boolean }) => {
    try {
      if (!options?.silent) {
        setIsLoading(true);
      }
      const res = await adminService.getPermissionGroups();
      setGroups(res || []);
    } catch (error: any) {
      console.error('Erro ao carregar grupos de permissões:', error?.message);
      if (!options?.silent) {
        toast.error(PERMISSION_GROUP_TEXTS.MESSAGES.ERROR_LOAD);
      }
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useRealtimeEvents('permission-groups', () => {
    loadGroups({ silent: true });
  });

  const handleCreateGroup = () => {
    setSelectedGroup(null);
    setIsDrawerOpen(true);
  };

  const handleEditGroup = (group: PermissionGroupItem) => {
    setSelectedGroup(group);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedGroup(null);
  };

  const handleRequestDelete = (group: PermissionGroupItem) => {
    setGroupToDelete(group);
  };

  const handleCancelDelete = () => {
    if (!isDeleting) {
      setGroupToDelete(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!groupToDelete || isDeleting) return;
    try {
      setIsDeleting(true);
      await adminService.deletePermissionGroup(groupToDelete.id);
      toast.success(PERMISSION_GROUP_TEXTS.MESSAGES.SUCCESS_DELETE);
      setGroupToDelete(null);
      await loadGroups({ silent: true });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || PERMISSION_GROUP_TEXTS.MESSAGES.ERROR_DELETE);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    groups,
    isLoading,
    isDrawerOpen,
    selectedGroup,
    groupToDelete,
    isDeleting,
    loadGroups,
    handleCreateGroup,
    handleEditGroup,
    handleCloseDrawer,
    handleRequestDelete,
    handleCancelDelete,
    handleConfirmDelete,
  };
};
