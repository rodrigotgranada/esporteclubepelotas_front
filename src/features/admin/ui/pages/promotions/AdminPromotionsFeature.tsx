'use client';

import React from 'react';
import { Plus, Megaphone, ExternalLink, Edit2, Trash2 } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  Badge,
  Switch,
  Spinner,
  SafeImage,
} from '@/shared/ui/components';
import { ConfirmModal } from '@/shared/ui/components/molecules/ConfirmModal';
import { ADMIN_PROMOTIONS_TEXTS } from '../../../constants/admin-promotions.constants';
import { useAdminPromotionsList } from '../../../hooks/promotions/useAdminPromotionsList';
import { PromotionAdminDrawer } from '../../components/promotions/PromotionAdminDrawer';

export const AdminPromotionsFeature: React.FC = () => {
  const {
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
  } = useAdminPromotionsList();

  return (
    <LayoutContainer className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <LayoutContainer className="flex flex-col gap-1">
          <Title level="h1" className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            {ADMIN_PROMOTIONS_TEXTS.PAGE_TITLE}
          </Title>
          <Text as="p" className="text-text-secondary text-sm sm:text-base">
            {ADMIN_PROMOTIONS_TEXTS.PAGE_SUBTITLE}
          </Text>
        </LayoutContainer>

        <Button
          type="button"
          variant="primary"
          onClick={openCreateDrawer}
          leftIcon={<Plus className="w-4 h-4" />}
          className="shrink-0 font-bold"
        >
          {ADMIN_PROMOTIONS_TEXTS.BTN_NEW}
        </Button>
      </LayoutContainer>

      {/* Single-Active Notice */}
      <LayoutContainer className="p-4 rounded-xl border border-primary/30 bg-primary/10 flex items-center gap-3">
        <Megaphone className="w-5 h-5 text-primary shrink-0" />
        <Text className="text-xs sm:text-sm text-text-primary font-medium">
          {ADMIN_PROMOTIONS_TEXTS.NOTICE_SINGLE_ACTIVE}
        </Text>
      </LayoutContainer>

      {/* Loading / Empty / List */}
      {isLoading ? (
        <LayoutContainer className="flex flex-col items-center justify-center p-16 bg-surface border border-border rounded-2xl">
          <Spinner size={36} text={ADMIN_PROMOTIONS_TEXTS.LOADING} />
        </LayoutContainer>
      ) : promotions.length === 0 ? (
        <LayoutContainer className="flex flex-col items-center justify-center text-center gap-3 p-14 bg-surface border border-dashed border-border rounded-2xl">
          <Megaphone className="w-10 h-10 text-primary/70" />
          <Title level="h3" className="text-lg font-bold text-text-primary">
            {ADMIN_PROMOTIONS_TEXTS.EMPTY_TITLE}
          </Title>
          <Text className="text-sm text-text-secondary max-w-md">
            {ADMIN_PROMOTIONS_TEXTS.EMPTY_DESC}
          </Text>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {promotions.map((promo) => (
            <LayoutContainer
              key={promo.id}
              className={`rounded-2xl bg-surface border overflow-hidden flex flex-col transition-all ${
                promo.isActive ? 'border-primary shadow-md' : 'border-border'
              }`}
            >
              <LayoutContainer className="relative w-full aspect-[16/10] bg-background">
                <SafeImage
                  src={promo.imageUrl}
                  alt={promo.title}
                  fill
                  className="object-cover"
                  fallbackSrc="/images/pelotas-logo.png"
                />
                <LayoutContainer className="absolute top-3 left-3">
                  <Badge variant={promo.isActive ? 'success' : 'default'} size="sm" className="font-bold">
                    {promo.isActive
                      ? ADMIN_PROMOTIONS_TEXTS.STATUS_ACTIVE
                      : ADMIN_PROMOTIONS_TEXTS.STATUS_INACTIVE}
                  </Badge>
                </LayoutContainer>
              </LayoutContainer>

              <LayoutContainer className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <LayoutContainer className="flex flex-col gap-1.5">
                  <Title level="h3" className="text-base font-bold text-text-primary line-clamp-2">
                    {promo.title}
                  </Title>
                  {promo.targetUrl ? (
                    <Text className="text-xs text-primary flex items-center gap-1 truncate">
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      {promo.targetUrl}
                    </Text>
                  ) : (
                    <Text className="text-xs text-text-secondary">
                      {ADMIN_PROMOTIONS_TEXTS.NO_LINK}
                    </Text>
                  )}
                  <LayoutContainer className="flex flex-wrap gap-1.5 pt-0.5">
                    <Badge variant="default" size="sm">
                      {promo.clickMode === 'FULL_IMAGE'
                        ? ADMIN_PROMOTIONS_TEXTS.MODE_BADGE_FULL_IMAGE
                        : ADMIN_PROMOTIONS_TEXTS.MODE_BADGE_BUTTON}
                    </Badge>
                    {promo.clickMode === 'FULL_IMAGE' && promo.showButton === false && (
                      <Badge variant="warning" size="sm">
                        {ADMIN_PROMOTIONS_TEXTS.MODE_BADGE_NO_BUTTON}
                      </Badge>
                    )}
                  </LayoutContainer>
                </LayoutContainer>

                <LayoutContainer className="flex flex-col gap-3 pt-3 border-t border-border">
                  <Switch
                    id={`toggle-promo-${promo.id}`}
                    label={ADMIN_PROMOTIONS_TEXTS.SWITCH_LABEL}
                    checked={Boolean(promo.isActive)}
                    disabled={togglingId === promo.id}
                    onChange={(nextVal) => handleToggleActive(promo, nextVal)}
                  />

                  <LayoutContainer className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDrawer(promo.id)}
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                      className="text-xs"
                    >
                      {ADMIN_PROMOTIONS_TEXTS.BTN_EDIT}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openDeleteModal(promo)}
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      className="text-xs text-[#ea580c] hover:bg-[#ea580c]/10"
                    >
                      {ADMIN_PROMOTIONS_TEXTS.BTN_DELETE}
                    </Button>
                  </LayoutContainer>
                </LayoutContainer>
              </LayoutContainer>
            </LayoutContainer>
          ))}
        </LayoutContainer>
      )}

      {/* Drawer */}
      <PromotionAdminDrawer
        isOpen={drawerOpen}
        onClose={closeDrawer}
        promotionId={selectedPromotionId}
        onSaveSuccess={handleDrawerSuccess}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        title={ADMIN_PROMOTIONS_TEXTS.DELETE_MODAL.TITLE}
        description={
          deleteTarget
            ? ADMIN_PROMOTIONS_TEXTS.DELETE_MODAL.DESC(deleteTarget.title)
            : ''
        }
        confirmText={ADMIN_PROMOTIONS_TEXTS.DELETE_MODAL.CONFIRM}
        cancelText={ADMIN_PROMOTIONS_TEXTS.DELETE_MODAL.CANCEL}
        variant="danger"
        isLoading={isDeleting}
      />
    </LayoutContainer>
  );
};
