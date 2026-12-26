'use client';

import React from 'react';
import {
  Modal,
  LayoutContainer,
  Title,
  Text,
  Badge,
  Switch,
  Checkbox,
  Button,
  Spinner,
} from '@/shared/ui/components';
import { Lock, Shield, Settings2 } from 'lucide-react';
import { useModuleAccessModal } from '../../../hooks/useModuleAccessModal';
import { MODULE_ACCESS_MODAL_TEXTS } from './ModuleAccessModal.constants';

interface ModuleAccessModalProps {
  isOpen: boolean;
  moduleId: string | null;
  onClose: () => void;
  onSaved?: () => void;
}

export const ModuleAccessModal = ({
  isOpen,
  moduleId,
  onClose,
  onSaved,
}: ModuleAccessModalProps) => {
  const {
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
  } = useModuleAccessModal(moduleId, isOpen, onClose, onSaved);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="3xl" noPadding>
      <LayoutContainer className="flex flex-col max-h-[88vh]">
        {/* Header */}
        <LayoutContainer className="p-6 border-b border-border pr-12">
          <LayoutContainer className="flex items-center gap-3">
            <LayoutContainer className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <Settings2 size={20} />
            </LayoutContainer>
            <LayoutContainer>
              <Title level="h3" className="text-xl font-black text-text-primary m-0">
                {moduleInfo?.name || MODULE_ACCESS_MODAL_TEXTS.TITLE}
              </Title>
              {moduleInfo && (
                <LayoutContainer className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant="default" size="sm">
                    {moduleInfo.slug}
                  </Badge>
                  {moduleInfo.description && (
                    <Text as="span" className="text-xs text-text-secondary">
                      {moduleInfo.description}
                    </Text>
                  )}
                </LayoutContainer>
              )}
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>

        {/* Body */}
        <LayoutContainer className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {isLoading ? (
            <LayoutContainer className="py-12">
              <Spinner text={MODULE_ACCESS_MODAL_TEXTS.LOADING} />
            </LayoutContainer>
          ) : (
            <>
              {/* Toggle Ativo */}
              <LayoutContainer className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <LayoutContainer className="space-y-1">
                  <Text as="p" className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    {MODULE_ACCESS_MODAL_TEXTS.SECTION_STATUS_TITLE}
                  </Text>
                  <Text as="p" className="text-sm font-bold text-text-primary">
                    {MODULE_ACCESS_MODAL_TEXTS.SWITCH_ACTIVE_LABEL}
                  </Text>
                  <Text as="p" className="text-xs text-text-secondary">
                    {MODULE_ACCESS_MODAL_TEXTS.SWITCH_ACTIVE_DESC}
                  </Text>
                </LayoutContainer>
                <Switch
                  id="module-access-active-switch"
                  checked={isActive}
                  onChange={handleToggleActive}
                  disabled={isSaving}
                />
              </LayoutContainer>

              {/* Matriz de Cargos */}
              <LayoutContainer className="space-y-3">
                <LayoutContainer>
                  <Text as="p" className="text-sm font-bold text-text-primary">
                    {MODULE_ACCESS_MODAL_TEXTS.SECTION_ROLES_TITLE}
                  </Text>
                  <Text as="p" className="text-xs text-text-secondary mt-0.5">
                    {MODULE_ACCESS_MODAL_TEXTS.SECTION_ROLES_DESC}
                  </Text>
                </LayoutContainer>

                <LayoutContainer className="space-y-3">
                  {roles.map((role) => {
                    const locked = isRoleLocked(role.name);
                    const grant = grantsByRoleId[role.roleId] || {
                      roleId: role.roleId,
                      canAccessAdmin: role.canAccessAdmin,
                      actions: role.actions || [],
                    };
                    const hasAllActions = MODULE_ACCESS_MODAL_TEXTS.CRUD_ACTIONS.every((a) =>
                      grant.actions.includes(a.action),
                    );

                    return (
                      <LayoutContainer
                        key={role.roleId}
                        className="bg-surface border border-border/70 rounded-xl p-4 space-y-3"
                      >
                        <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <LayoutContainer className="flex items-center gap-2 flex-wrap">
                            <Shield size={16} className="text-primary shrink-0" />
                            <Text as="span" className="text-sm font-bold text-text-primary">
                              {role.label || role.name}
                            </Text>
                            <Badge variant="default" size="sm">
                              {role.name}
                            </Badge>
                            {locked ? (
                              <Badge variant="warning" size="sm">
                                <Lock size={11} className="mr-1" />
                                {MODULE_ACCESS_MODAL_TEXTS.NATIVE_BADGE}
                              </Badge>
                            ) : (
                              <Badge variant={role.isImmutable ? 'primary' : 'default'} size="sm">
                                {role.isImmutable
                                  ? MODULE_ACCESS_MODAL_TEXTS.SYSTEM_BADGE
                                  : MODULE_ACCESS_MODAL_TEXTS.CUSTOM_BADGE}
                              </Badge>
                            )}
                          </LayoutContainer>

                          {!locked && (
                            <LayoutContainer className="flex items-center gap-3 flex-wrap">
                              <Checkbox
                                id={`admin-access-${role.roleId}`}
                                label={MODULE_ACCESS_MODAL_TEXTS.LABEL_ADMIN_ACCESS}
                                checked={grant.canAccessAdmin}
                                disabled={isSaving}
                                onChange={(e) => handleToggleAdminAccess(role.roleId, e.target.checked)}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isSaving}
                                onClick={() => handleToggleAllActions(role.roleId)}
                                className="text-xs px-2.5 py-1 h-auto border border-border/60"
                              >
                                {hasAllActions
                                  ? MODULE_ACCESS_MODAL_TEXTS.BUTTON_CLEAR_ALL
                                  : MODULE_ACCESS_MODAL_TEXTS.BUTTON_SELECT_ALL}
                              </Button>
                            </LayoutContainer>
                          )}
                        </LayoutContainer>

                        <LayoutContainer className="flex flex-wrap gap-5 pt-2 border-t border-border/40">
                          {MODULE_ACCESS_MODAL_TEXTS.CRUD_ACTIONS.map((item) => {
                            const checked = locked || grant.actions.includes(item.action);
                            return (
                              <Checkbox
                                key={`${role.roleId}-${item.action}`}
                                id={`perm-${role.roleId}-${item.action}`}
                                label={item.label}
                                checked={checked}
                                disabled={locked || isSaving}
                                onChange={() => handleToggleAction(role.roleId, item.action)}
                              />
                            );
                          })}
                        </LayoutContainer>
                      </LayoutContainer>
                    );
                  })}
                </LayoutContainer>
              </LayoutContainer>
            </>
          )}
        </LayoutContainer>

        {/* Footer */}
        <LayoutContainer className="p-6 border-t border-border flex justify-end gap-3 bg-surface/50 rounded-b-2xl">
          <Button type="button" variant="outline" size="md" onClick={onClose} disabled={isSaving}>
            {MODULE_ACCESS_MODAL_TEXTS.BUTTON_CANCEL}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={isSaving}
            disabled={isLoading || isSaving}
            onClick={handleSave}
          >
            {MODULE_ACCESS_MODAL_TEXTS.BUTTON_SAVE}
          </Button>
        </LayoutContainer>
      </LayoutContainer>
    </Modal>
  );
};
