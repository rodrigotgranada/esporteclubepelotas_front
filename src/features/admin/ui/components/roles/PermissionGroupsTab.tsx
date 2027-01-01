'use client';

import React from 'react';
import {
  LayoutContainer,
  Text,
  Badge,
  Button,
  Spinner,
  ConfirmModal,
} from '@/shared/ui/components';
import { Layers, Edit2, Trash2, Lock } from 'lucide-react';
import { PermissionGroupItem } from '../../../services/admin.service';
import { PERMISSION_GROUP_TEXTS } from './PermissionGroupDrawer.constants';
import { PermissionGroupDrawer } from './PermissionGroupDrawer';

interface PermissionGroupsTabProps {
  groups: PermissionGroupItem[];
  isLoading: boolean;
  isOwner: boolean;
  isDrawerOpen: boolean;
  selectedGroup: PermissionGroupItem | null;
  groupToDelete: PermissionGroupItem | null;
  isDeleting: boolean;
  onEditGroup: (group: PermissionGroupItem) => void;
  onCloseDrawer: () => void;
  onSaveSuccess: () => void;
  onRequestDelete: (group: PermissionGroupItem) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

export const PermissionGroupsTab = ({
  groups,
  isLoading,
  isOwner,
  isDrawerOpen,
  selectedGroup,
  groupToDelete,
  isDeleting,
  onEditGroup,
  onCloseDrawer,
  onSaveSuccess,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: PermissionGroupsTabProps) => {
  return (
    <LayoutContainer className="mt-4 space-y-4">
      <LayoutContainer className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <LayoutContainer className="space-y-1">
          <Text as="p" className="text-sm font-bold text-text-primary">
            {PERMISSION_GROUP_TEXTS.TAB_TITLE}
          </Text>
          <Text as="p" className="text-xs text-text-secondary">
            {PERMISSION_GROUP_TEXTS.TAB_SUBTITLE}
          </Text>
        </LayoutContainer>
        {!isOwner && (
          <Badge variant="warning" size="sm">
            <Lock size={12} className="mr-1" />
            {PERMISSION_GROUP_TEXTS.OWNER_ONLY_NOTICE}
          </Badge>
        )}
      </LayoutContainer>

      {isLoading ? (
        <Spinner
          text={PERMISSION_GROUP_TEXTS.LOADING}
          className="bg-surface border border-border rounded-2xl py-12"
        />
      ) : groups.length === 0 ? (
        <LayoutContainer className="bg-surface border border-border rounded-2xl p-10 text-center">
          <Text className="text-text-secondary">{PERMISSION_GROUP_TEXTS.EMPTY_STATE}</Text>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((group) => {
            const perms = Array.isArray(group.permissions) ? group.permissions : [];

            return (
              <LayoutContainer
                key={group.id}
                className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <LayoutContainer className="space-y-3">
                  <LayoutContainer className="flex items-start justify-between gap-3">
                    <LayoutContainer className="flex items-start gap-3">
                      <LayoutContainer className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0 mt-0.5">
                        <Layers size={18} />
                      </LayoutContainer>
                      <LayoutContainer>
                        <Text as="p" className="text-sm font-bold text-text-primary">
                          {group.label}
                        </Text>
                        <Text as="p" className="text-xs text-text-muted font-mono">
                          {group.name}
                        </Text>
                      </LayoutContainer>
                    </LayoutContainer>
                    <LayoutContainer className="flex flex-wrap items-center justify-end gap-1.5">
                      {group.canAccessAdmin !== false && (
                        <Badge variant="success" size="sm">
                          {PERMISSION_GROUP_TEXTS.BADGE_ADMIN_ACCESS}
                        </Badge>
                      )}
                      <Badge variant="primary" size="sm">
                        {PERMISSION_GROUP_TEXTS.PERMISSIONS_COUNT(perms.length)}
                      </Badge>
                    </LayoutContainer>
                  </LayoutContainer>

                  {group.description && (
                    <Text as="p" className="text-xs text-text-secondary leading-relaxed">
                      {group.description}
                    </Text>
                  )}

                  <LayoutContainer className="flex flex-wrap gap-1.5">
                    {perms.slice(0, 8).map((perm) => (
                      <Badge key={perm} variant="default" size="sm" className="text-[10px]">
                        {perm}
                      </Badge>
                    ))}
                    {perms.length > 8 && (
                      <Badge variant="default" size="sm" className="text-[10px]">
                        +{perms.length - 8}
                      </Badge>
                    )}
                  </LayoutContainer>
                </LayoutContainer>

                {isOwner && (
                  <LayoutContainer className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      leftIcon={<Edit2 size={14} />}
                      onClick={() => onEditGroup(group)}
                    >
                      {PERMISSION_GROUP_TEXTS.CARD_ACTIONS.EDIT}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 size={14} />}
                      onClick={() => onRequestDelete(group)}
                      className="text-error hover:text-error"
                    >
                      {PERMISSION_GROUP_TEXTS.CARD_ACTIONS.DELETE}
                    </Button>
                  </LayoutContainer>
                )}
              </LayoutContainer>
            );
          })}
        </LayoutContainer>
      )}

      <PermissionGroupDrawer
        isOpen={isDrawerOpen}
        onClose={onCloseDrawer}
        group={selectedGroup}
        onSaveSuccess={onSaveSuccess}
      />

      <ConfirmModal
        isOpen={Boolean(groupToDelete)}
        onClose={onCancelDelete}
        onConfirm={onConfirmDelete}
        title={PERMISSION_GROUP_TEXTS.DELETE_MODAL.TITLE}
        description={PERMISSION_GROUP_TEXTS.DELETE_MODAL.DESCRIPTION(groupToDelete?.label || '')}
        confirmText={PERMISSION_GROUP_TEXTS.DELETE_MODAL.CONFIRM}
        cancelText={PERMISSION_GROUP_TEXTS.DELETE_MODAL.CANCEL}
        variant="danger"
        isLoading={isDeleting}
      />
    </LayoutContainer>
  );
};
