'use client';

import React from 'react';
import {
  Drawer,
  Input,
  Button,
  LayoutContainer,
  Form,
  Text,
  Checkbox,
  FormField,
} from '@/shared/ui/components';
import { PermissionGroupItem } from '../../../services/admin.service';
import { usePermissionGroupDrawer } from '../../../hooks/usePermissionGroupDrawer';
import { PERMISSION_GROUP_TEXTS } from './PermissionGroupDrawer.constants';
import { ROLE_ADMIN_DRAWER_TEXTS, type CoreModuleOption } from './RoleAdminDrawer.constants';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';

interface PermissionGroupDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  group: PermissionGroupItem | null;
  onSaveSuccess: () => void;
}

export const PermissionGroupDrawer = ({
  isOpen,
  onClose,
  group,
  onSaveSuccess,
}: PermissionGroupDrawerProps) => {
  const { form, isSaving, handleTogglePermission, handleToggleModuleAll, handleSubmit } =
    usePermissionGroupDrawer(group, isOpen, onSaveSuccess);
  const { modules } = useSystemModulesStore();

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const permissions = watch('permissions') || [];
  const canAccessAdmin = watch('canAccessAdmin');
  const mergedModules: CoreModuleOption[] = Array.from(
    new Map<string, CoreModuleOption>(
      [...ROLE_ADMIN_DRAWER_TEXTS.CORE_MODULES, ...modules].map((m) => [m.slug, m]),
    ).values(),
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={group ? PERMISSION_GROUP_TEXTS.DRAWER.TITLE_EDIT : PERMISSION_GROUP_TEXTS.DRAWER.TITLE_CREATE}
      size="md"
    >
      <Form onSubmit={handleSubmit} className="flex flex-col h-full mt-4">
        <LayoutContainer className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
          <LayoutContainer className="space-y-4">
            <FormField
              label={PERMISSION_GROUP_TEXTS.DRAWER.LABEL_NAME}
              error={errors.name?.message}
              description={group ? PERMISSION_GROUP_TEXTS.DRAWER.HINT_NAME_IMMUTABLE : undefined}
            >
              <Input
                {...register('name', {
                  onChange: (e) => {
                    e.target.value = e.target.value.toUpperCase().replace(/\s+/g, '_');
                  },
                })}
                disabled={Boolean(group) || isSaving}
                placeholder={PERMISSION_GROUP_TEXTS.DRAWER.PLACEHOLDER_NAME}
              />
            </FormField>

            <FormField
              label={PERMISSION_GROUP_TEXTS.DRAWER.LABEL_LABEL}
              error={errors.label?.message}
            >
              <Input
                {...register('label')}
                disabled={isSaving}
                placeholder={PERMISSION_GROUP_TEXTS.DRAWER.PLACEHOLDER_LABEL}
              />
            </FormField>

            <FormField
              label={PERMISSION_GROUP_TEXTS.DRAWER.LABEL_DESCRIPTION}
              error={errors.description?.message}
            >
              <Input
                {...register('description')}
                disabled={isSaving}
                placeholder={PERMISSION_GROUP_TEXTS.DRAWER.PLACEHOLDER_DESCRIPTION}
              />
            </FormField>

            <LayoutContainer className="bg-surface border border-border/60 rounded-xl p-3.5">
              <Checkbox
                id="group-can-access-admin"
                label={PERMISSION_GROUP_TEXTS.DRAWER.LABEL_CAN_ACCESS_ADMIN}
                description={PERMISSION_GROUP_TEXTS.DRAWER.DESC_CAN_ACCESS_ADMIN}
                checked={Boolean(canAccessAdmin)}
                disabled={isSaving}
                onChange={(e) => setValue('canAccessAdmin', e.target.checked)}
              />
            </LayoutContainer>
          </LayoutContainer>

          <LayoutContainer className="border-t border-border pt-4">
            <Text as="p" className="text-sm font-bold text-text-primary mb-4">
              {PERMISSION_GROUP_TEXTS.DRAWER.PERMISSIONS_TITLE}
            </Text>

            <LayoutContainer className="space-y-4">
              {mergedModules.map((mod) => {
                const moduleSlug = mod.slug;
                const allowedActions =
                  mod.allowedActions && mod.allowedActions.length > 0
                    ? mod.allowedActions
                    : ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.map((a) => a.action);
                const visibleActions = ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.filter((a) =>
                  allowedActions.includes(a.action),
                );
                const modulePerms = visibleActions.map((a) => `${moduleSlug}.${a.action}`);
                const hasAll = modulePerms.every((p) => permissions.includes(p));

                return (
                  <LayoutContainer
                    key={moduleSlug}
                    className="bg-surface border border-border/50 rounded-xl p-4"
                  >
                    <LayoutContainer className="flex items-center justify-between gap-2 mb-3">
                      <Text as="span" className="text-sm font-bold text-text-primary">
                        {mod.name}
                      </Text>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isSaving}
                        onClick={() => handleToggleModuleAll(moduleSlug, allowedActions)}
                        className="text-xs px-2.5 py-1 h-auto border border-border/60"
                      >
                        {hasAll
                          ? PERMISSION_GROUP_TEXTS.DRAWER.BUTTON_CLEAR
                          : PERMISSION_GROUP_TEXTS.DRAWER.BUTTON_ALL}
                      </Button>
                    </LayoutContainer>

                    <LayoutContainer className="flex flex-wrap gap-4 mt-2">
                      {visibleActions.map((action) => {
                        const permKey = `${moduleSlug}.${action.action}`;
                        const isChecked = permissions.includes(permKey);

                        return (
                          <Checkbox
                            key={permKey}
                            label={action.label}
                            checked={isChecked}
                            disabled={isSaving}
                            onChange={() => handleTogglePermission(permKey)}
                          />
                        );
                      })}
                    </LayoutContainer>
                  </LayoutContainer>
                );
              })}
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>

        <LayoutContainer className="mt-6 pt-6 border-t border-border flex gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            className="flex-1"
            onClick={onClose}
            disabled={isSaving}
          >
            {PERMISSION_GROUP_TEXTS.DRAWER.BUTTON_CANCEL}
          </Button>
          <Button type="submit" variant="primary" size="md" className="flex-1" isLoading={isSaving}>
            {PERMISSION_GROUP_TEXTS.DRAWER.BUTTON_SAVE}
          </Button>
        </LayoutContainer>
      </Form>
    </Drawer>
  );
};
