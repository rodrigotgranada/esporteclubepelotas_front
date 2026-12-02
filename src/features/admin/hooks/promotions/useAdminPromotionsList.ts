'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { adminPromotionsService } from '../../services/admin-promotions.service';
import { ADMIN_PROMOTIONS_TEXTS } from '../../constants/admin-promotions.constants';
import { PromotionItem } from '@/features/promotions/types/promotions.types';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';

export const useAdminPromotionsList = () => {
  const [promotions, setPromotions] = useState<PromotionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedPromotionId, setSelectedPromotionId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PromotionItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const mutatingRef = useRef(false);

  const loadPromotions = useCallback(async (options?: { silent?: boolean }) => {
    try {
      if (!options?.silent) {
        setIsLoading(true);
      }
      const list = await adminPromotionsService.listPromotions();
      setPromotions(Array.isArray(list) ? list : []);
    } catch {
      if (!options?.silent) {
        toast.error(ADMIN_PROMOTIONS_TEXTS.TOAST.LOAD_ERROR);
      }
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadPromotions();
  }, [loadPromotions]);

  useRealtimeEvents('promotions', () => {
    loadPromotions({ silent: true });
  });

  const openCreateDrawer = () => {
    setSelectedPromotionId(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (id: string) => {
    setSelectedPromotionId(id);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setSelectedPromotionId(null);
  };

  const handleDrawerSuccess = () => {
    closeDrawer();
    loadPromotions({ silent: true });
  };

  const handleToggleActive = async (promo: PromotionItem, nextActive: boolean) => {
    if (mutatingRef.current) return;
    mutatingRef.current = true;
    setTogglingId(promo.id);
    try {
      await adminPromotionsService.toggleStatus(promo.id, nextActive);
      toast.success(
        nextActive
          ? ADMIN_PROMOTIONS_TEXTS.TOAST.ACTIVATED
          : ADMIN_PROMOTIONS_TEXTS.TOAST.DEACTIVATED,
      );
      await loadPromotions({ silent: true });
    } catch {
      toast.error(ADMIN_PROMOTIONS_TEXTS.TOAST.STATUS_ERROR);
    } finally {
      mutatingRef.current = false;
      setTogglingId(null);
    }
  };

  const openDeleteModal = (promo: PromotionItem) => {
    setDeleteTarget(promo);
  };

  const closeDeleteModal = () => {
    setDeleteTarget(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || mutatingRef.current) return;
    mutatingRef.current = true;
    setIsDeleting(true);
    try {
      await adminPromotionsService.deletePromotion(deleteTarget.id);
      toast.success(ADMIN_PROMOTIONS_TEXTS.TOAST.DELETED);
      setDeleteTarget(null);
      await loadPromotions({ silent: true });
    } catch {
      toast.error(ADMIN_PROMOTIONS_TEXTS.TOAST.DELETE_ERROR);
    } finally {
      mutatingRef.current = false;
      setIsDeleting(false);
    }
  };

  return {
    promotions,
    isLoading,
    drawerOpen,
    selectedPromotionId,
    openCreateDrawer,
    openEditDrawer,
    closeDrawer,
    handleDrawerSuccess,
    togglingId,
    handleToggleActive,
    deleteTarget,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  };
};
