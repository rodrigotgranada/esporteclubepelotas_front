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
import { Layers } from 'lucide-react';
import { useRoleAdminDrawer } from '../../../hooks/useRoleAdminDrawer';
import {
  ROLE_ADMIN_DRAWER_TEXTS,
  type CoreModuleOption,
} from './RoleAdminDrawer.constants';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';

interface RoleAdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  role: any | null;
  isOwner?: boolean;
  onSaveSuccess: () => void;
}

export const RoleAdminDrawer = ({
  isOpen,
  onClose,
  role,
  isOwner = false,
  onSaveSuccess,
}: RoleAdminDrawerProps) => {
  const {
    form,
    isLoading,
    permissionGroups,
    handleTogglePermission,
    handleToggleModuleAll,
    handleApplyPermissionGroup,
    handleSubmit,
  } = useRoleAdminDrawer(role, onSaveSuccess);
  const { modules } = useSystemModulesStore();
  const isImmutable = Boolean(role?.isImmutable);
  const isOwnerRole = (role?.name || role) === 'OWNER';
  const isReadOnly = isImmutable || !isOwner;

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const permissions = watch('permissions') || [];
  const canAccessAdmin = Boolean(watch('canAccessAdmin'));
  const mergedModules: CoreModuleOption[] = Array.from(
    new Map<string, CoreModuleOption>(
      [...ROLE_ADMIN_DRAWER_TEXTS.CORE_MODULES, ...modules].map((m) => [m.slug, m]),
    ).values(),
  );

  const drawerTitle = !role
    ? ROLE_ADMIN_DRAWER_TEXTS.TITLE_CREATE
    : isReadOnly
      ? ROLE_ADMIN_DRAWER_TEXTS.TITLE_VIEW
      : ROLE_ADMIN_DRAWER_TEXTS.TITLE_EDIT;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={drawerTitle}
      size="md"
    >
      <Form onSubmit={handleSubmit} className="flex flex-col h-full mt-4">
        <LayoutContainer className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
          <LayoutContainer className="space-y-4">
            <FormField
              label={ROLE_ADMIN_DRAWER_TEXTS.LABEL_NAME}
              error={errors.name?.message}
            >
              <Input
                {...register('name', {
                  onChange: (e) => {
                    e.target.value = e.target.value.toUpperCase().replace(/\s+/g, '_');
                  },
                })}
                disabled={isImmutable || isReadOnly || isLoading}
                placeholder={ROLE_ADMIN_DRAWER_TEXTS.PLACEHOLDER_NAME}
              />
            </FormField>

            <FormField
              label={ROLE_ADMIN_DRAWER_TEXTS.LABEL_LABEL}
              error={errors.label?.message}
            >
              <Input
                {...register('label')}
                disabled={isReadOnly || isLoading}
                placeholder={ROLE_ADMIN_DRAWER_TEXTS.PLACEHOLDER_LABEL}
              />
            </FormField>

            <FormField
              label={ROLE_ADMIN_DRAWER_TEXTS.LABEL_DESCRIPTION}
              error={errors.description?.message}
            >
              <Input
                {...register('description')}
                disabled={isReadOnly || isLoading}
                placeholder={ROLE_ADMIN_DRAWER_TEXTS.PLACEHOLDER_DESCRIPTION}
              />
            </FormField>

            <LayoutContainer className="bg-surface border border-border/60 rounded-xl p-3.5">
              <Checkbox
                id="can-access-admin"
                label={ROLE_ADMIN_DRAWER_TEXTS.LABEL_CAN_ACCESS_ADMIN}
                description={ROLE_ADMIN_DRAWER_TEXTS.DESC_CAN_ACCESS_ADMIN}
                checked={canAccessAdmin || isOwnerRole}
                disabled={isReadOnly || isLoading}
                onChange={(e) => setValue('canAccessAdmin', e.target.checked)}
              />
            </LayoutContainer>
          </LayoutContainer>

            <LayoutContainer className="border-t border-border pt-4">
            <Text as="p" className="text-sm font-bold text-text-primary mb-4">
              {ROLE_ADMIN_DRAWER_TEXTS.PERMISSIONS_TITLE}
            </Text>

            {isImmutable && isOwnerRole && (
              <LayoutContainer className="bg-warning/10 border border-warning/30 p-3 rounded-lg mb-4">
                <Text as="p" className="text-xs text-warning">
                  {ROLE_ADMIN_DRAWER_TEXTS.OWNER_WARNING}
                </Text>
              </LayoutContainer>
            )}

            {isImmutable && !isOwnerRole && (
              <LayoutContainer className="bg-warning/10 border border-warning/30 p-3 rounded-lg mb-4">
                <Text as="p" className="text-xs text-warning">
                  {ROLE_ADMIN_DRAWER_TEXTS.IMMUTABLE_WARNING}
                </Text>
              </LayoutContainer>
            )}

            {!isOwner && !isImmutable && (
              <LayoutContainer className="bg-primary/10 border border-primary/30 p-3 rounded-lg mb-4">
                <Text as="p" className="text-xs text-text-primary">
                  {ROLE_ADMIN_DRAWER_TEXTS.READ_ONLY_WARNING}
                </Text>
              </LayoutContainer>
            )}

            {!isReadOnly && permissionGroups.length > 0 && (
              <LayoutContainer className="bg-surface border border-border/60 rounded-xl p-4 mb-4 space-y-2.5">
                <LayoutContainer className="flex items-center gap-2">
                  <Layers size={15} className="text-primary shrink-0" />
                  <Text as="span" className="text-xs font-bold text-text-primary uppercase tracking-wider">
                    {ROLE_ADMIN_DRAWER_TEXTS.PRESETS.TITLE}
                  </Text>
                </LayoutContainer>
                <Text as="p" className="text-xs text-text-secondary">
                  {ROLE_ADMIN_DRAWER_TEXTS.PRESETS.SUBTITLE}
                </Text>
                <LayoutContainer className="flex flex-wrap gap-2 pt-1">
                  {permissionGroups.map((group) => (
                    <Button
                      key={group.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      onClick={() => handleApplyPermissionGroup(group, 'merge')}
                      className="text-xs px-3 py-1.5 h-auto"
                    >
                      {group.label}
                    </Button>
                  ))}
                </LayoutContainer>
              </LayoutContainer>
            )}

            <LayoutContainer className="space-y-4">
              {mergedModules.map((mod) => {
                const moduleName = mod.name;
                const moduleSlug = mod.slug;
                const allowedActions =
                  mod.allowedActions && mod.allowedActions.length > 0
                    ? mod.allowedActions
                    : ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.map((a) => a.action);
                const visibleActions = ROLE_ADMIN_DRAWER_TEXTS.CRUD_ACTIONS.filter((a) =>
                  allowedActions.includes(a.action),
                );
                const hasAllModulePerms = visibleActions.every((a) =>
                  permissions.includes(`${moduleSlug}.${a.action}`),
                );

                return (
                  <LayoutContainer key={moduleSlug} className="bg-surface border border-border/50 rounded-xl p-4">
                    <LayoutContainer className="flex items-center justify-between gap-2 mb-3">
                      <Text as="span" className="text-sm font-bold text-text-primary">
                        {moduleName}
                      </Text>
                      {!isReadOnly && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isLoading}
                          onClick={() => handleToggleModuleAll(moduleSlug, allowedActions)}
                          className="text-xs px-2.5 py-1 h-auto border border-border/60"
                        >
                          {hasAllModulePerms
                            ? ROLE_ADMIN_DRAWER_TEXTS.BUTTON_MODULE_CLEAR
                            : ROLE_ADMIN_DRAWER_TEXTS.BUTTON_MODULE_ALL}
                        </Button>
                      )}
                    </LayoutContainer>
                    <LayoutContainer className="flex flex-wrap gap-4 mt-2">
                      {visibleActions.map((action) => {
                        const permKey = `${moduleSlug}.${action.action}`;
                        const isChecked = permissions.includes(permKey) || isOwnerRole;

                        return (
                          <Checkbox
                            key={permKey}
                            label={action.label}
                            checked={isChecked}
                            onChange={() => handleTogglePermission(permKey)}
                            disabled={isReadOnly || isLoading}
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
          <Button type="button" variant="outline" size="md" className="flex-1" onClick={onClose}>
            {isReadOnly ? ROLE_ADMIN_DRAWER_TEXTS.BUTTON_CLOSE : ROLE_ADMIN_DRAWER_TEXTS.BUTTON_CANCEL}
          </Button>
          {!isReadOnly && (
            <Button type="submit" variant="primary" size="md" className="flex-1" isLoading={isLoading}>
              {ROLE_ADMIN_DRAWER_TEXTS.BUTTON_SAVE}
            </Button>
          )}
        </LayoutContainer>
      </Form>
    </Drawer>
  );
};
