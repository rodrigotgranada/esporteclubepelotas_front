'use client';

import React, { useState } from 'react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Badge,
  Spinner,
} from '@/shared/ui/components';
import { Shield, Plus, Edit2, Eye, KeyRound, Grid, Layers } from 'lucide-react';
import { RoleAdminDrawer } from '../../components/roles/RoleAdminDrawer';
import { RoleMobileCard } from '../../components/roles/RoleMobileCard';
import { RolesMatrixSection } from '../../components/roles/RolesMatrixSection';
import { PermissionGroupsTab } from '../../components/roles/PermissionGroupsTab';
import { useRolesList } from '../../../hooks/useRolesList';
import { usePermissionGroupsList } from '../../../hooks/usePermissionGroupsList';
import { ROLES_FEATURE_TEXTS } from './RolesFeature.constants';
import { useAuthStore } from '@/store/useAuthStore';
import { getUserRoleNames } from '../../../constants/admin-rbac.constants';

export const RolesFeature = () => {
  const [activeTab, setActiveTab] = useState<'roles' | 'matrix' | 'groups'>('roles');
  const { user } = useAuthStore();
  const isOwner = getUserRoleNames(user).includes('OWNER');
  const {
    roles,
    isLoading,
    isDrawerOpen,
    setIsDrawerOpen,
    selectedRole,
    loadRoles,
    handleAddRole,
    handleEditRole,
  } = useRolesList();

  const {
    groups,
    isLoading: isLoadingGroups,
    isDrawerOpen: isGroupDrawerOpen,
    selectedGroup,
    groupToDelete,
    isDeleting: isDeletingGroup,
    loadGroups,
    handleCreateGroup,
    handleEditGroup,
    handleCloseDrawer: handleCloseGroupDrawer,
    handleRequestDelete: handleRequestDeleteGroup,
    handleCancelDelete: handleCancelDeleteGroup,
    handleConfirmDelete: handleConfirmDeleteGroup,
  } = usePermissionGroupsList();

  return (
    <LayoutContainer className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <LayoutContainer className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <LayoutContainer>
          <Title level="h1" className="text-3xl font-black text-text-primary">
            {ROLES_FEATURE_TEXTS.TITLE}
          </Title>
          <Text className="text-text-secondary mt-1">
            {ROLES_FEATURE_TEXTS.SUBTITLE}
          </Text>
        </LayoutContainer>

        {activeTab === 'roles' && isOwner && (
          <Button variant="primary" onClick={handleAddRole} className="flex items-center gap-2">
            <Plus size={18} /> {ROLES_FEATURE_TEXTS.BUTTON_NEW_ROLE}
          </Button>
        )}

        {activeTab === 'groups' && isOwner && (
          <Button variant="primary" onClick={handleCreateGroup} className="flex items-center gap-2">
            <Plus size={18} /> {ROLES_FEATURE_TEXTS.BUTTON_NEW_GROUP}
          </Button>
        )}
      </LayoutContainer>

      {/* Tabs Switcher */}
      <LayoutContainer className="flex items-center flex-wrap gap-2 border-b border-border pb-1">
        <Button
          type="button"
          variant={activeTab === 'roles' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('roles')}
          className="flex items-center gap-2 font-bold text-xs"
        >
          <KeyRound className="w-4 h-4" />
          <Text as="span">{ROLES_FEATURE_TEXTS.TAB_ROLES}</Text>
        </Button>

        <Button
          type="button"
          variant={activeTab === 'groups' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('groups')}
          className="flex items-center gap-2 font-bold text-xs"
        >
          <Layers className="w-4 h-4" />
          <Text as="span">{ROLES_FEATURE_TEXTS.TAB_GROUPS}</Text>
        </Button>

        <Button
          type="button"
          variant={activeTab === 'matrix' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('matrix')}
          className="flex items-center gap-2 font-bold text-xs"
        >
          <Grid className="w-4 h-4" />
          <Text as="span">{ROLES_FEATURE_TEXTS.TAB_MATRIX}</Text>
        </Button>
      </LayoutContainer>

      {activeTab === 'matrix' ? (
        <RolesMatrixSection roles={roles} groups={groups} />
      ) : activeTab === 'groups' ? (
        <PermissionGroupsTab
          groups={groups}
          isLoading={isLoadingGroups}
          isOwner={isOwner}
          isDrawerOpen={isGroupDrawerOpen}
          selectedGroup={selectedGroup}
          groupToDelete={groupToDelete}
          isDeleting={isDeletingGroup}
          onEditGroup={handleEditGroup}
          onCloseDrawer={handleCloseGroupDrawer}
          onSaveSuccess={() => {
            handleCloseGroupDrawer();
            loadGroups({ silent: true });
          }}
          onRequestDelete={handleRequestDeleteGroup}
          onCancelDelete={handleCancelDeleteGroup}
          onConfirmDelete={handleConfirmDeleteGroup}
        />
      ) : (
        <LayoutContainer className="mt-4 flex flex-col gap-4 w-full min-w-0">
          {/* Mobile/Tablet View */}
          <LayoutContainer className="flex flex-col gap-4 xl:hidden">
            {roles.map((role, index) => {
              let roleKey = role.name || `role-${index}`;
              if (typeof role._id === 'string') roleKey = role._id;
              else if (
                role._id &&
                typeof role._id.toString === 'function' &&
                role._id.toString() !== '[object Object]'
              )
                roleKey = role._id.toString();
              return (
                <RoleMobileCard
                  key={roleKey}
                  role={role}
                  canEdit={isOwner}
                  onEditRole={handleEditRole}
                />
              );
            })}
            {isLoading ? (
              <Spinner text="Carregando cargos..." className="bg-surface border border-border rounded-xl" />
            ) : (
              roles.length === 0 && (
                <LayoutContainer className="bg-surface border border-border rounded-xl p-8 text-center text-text-secondary">
                  {ROLES_FEATURE_TEXTS.EMPTY_STATE}
                </LayoutContainer>
              )
            )}
          </LayoutContainer>

          {/* Desktop View */}
          <LayoutContainer className="hidden xl:block w-full min-w-0 bg-surface border border-border rounded-2xl overflow-hidden">
            <LayoutContainer className="overflow-x-auto w-full">
              <Table className="min-w-[800px] w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead>{ROLES_FEATURE_TEXTS.TABLE_HEADERS.ROLE}</TableHead>
                    <TableHead>{ROLES_FEATURE_TEXTS.TABLE_HEADERS.DESCRIPTION}</TableHead>
                    <TableHead>{ROLES_FEATURE_TEXTS.TABLE_HEADERS.PERMISSIONS}</TableHead>
                    <TableHead>{ROLES_FEATURE_TEXTS.TABLE_HEADERS.STATUS}</TableHead>
                    <TableHead className="text-right">{ROLES_FEATURE_TEXTS.TABLE_HEADERS.ACTIONS}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role, index) => {
                    let roleKey = role.name || `role-${index}`;
                    if (typeof role._id === 'string') roleKey = role._id;
                    else if (
                      role._id &&
                      typeof role._id.toString === 'function' &&
                      role._id.toString() !== '[object Object]'
                    )
                      roleKey = role._id.toString();

                    return (
                      <TableRow
                        key={roleKey}
                        className="cursor-pointer"
                        onClick={() => handleEditRole(role)}
                      >
                        <TableCell>
                          <LayoutContainer className="flex items-center gap-2">
                            {role.isImmutable && <Shield size={14} className="text-primary" />}
                            <LayoutContainer>
                              <Text className="text-sm font-bold text-text-primary">
                                {role.label || role.name}
                              </Text>
                              <Text className="text-xs text-text-secondary font-mono">{role.name}</Text>
                            </LayoutContainer>
                          </LayoutContainer>
                        </TableCell>
                        <TableCell className="text-sm text-text-secondary">
                          {role.description}
                        </TableCell>
                        <TableCell>
                          <LayoutContainer className="flex flex-wrap gap-1">
                            {(role.permissions || []).slice(0, 3).map((perm: string) => (
                              <Badge key={perm} variant="default" size="sm" className="text-[10px]">
                                {perm}
                              </Badge>
                            ))}
                            {(role.permissions?.length || 0) > 3 && (
                              <Badge variant="default" size="sm" className="text-[10px] bg-white/10">
                                +{(role.permissions?.length || 0) - 3}
                              </Badge>
                            )}
                            {(!role.permissions || role.permissions.length === 0) && (
                              <span className="text-xs text-text-secondary">
                                {ROLES_FEATURE_TEXTS.BADGES.NONE}
                              </span>
                            )}
                          </LayoutContainer>
                        </TableCell>
                        <TableCell>
                          <LayoutContainer className="flex flex-wrap gap-1.5">
                            <Badge variant={role.isImmutable ? 'primary' : 'default'} size="sm">
                              {role.isImmutable
                                ? ROLES_FEATURE_TEXTS.BADGES.SYSTEM
                                : ROLES_FEATURE_TEXTS.BADGES.CUSTOM}
                            </Badge>
                            {role.canAccessAdmin && (
                              <Badge variant="success" size="sm">
                                {ROLES_FEATURE_TEXTS.BADGES.ADMIN_ACCESS}
                              </Badge>
                            )}
                          </LayoutContainer>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditRole(role);
                            }}
                            className="text-xs px-3 py-1.5 text-secondary hover:text-text-primary inline-flex items-center gap-2"
                          >
                            {isOwner && !role.isImmutable ? (
                              <>
                                <Edit2 size={14} /> {ROLES_FEATURE_TEXTS.BUTTON_EDIT}
                              </>
                            ) : (
                              <>
                                <Eye size={14} /> {ROLES_FEATURE_TEXTS.BUTTON_VIEW}
                              </>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-12">
                        <Spinner text="Carregando cargos..." />
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-text-secondary py-12">
                          {ROLES_FEATURE_TEXTS.EMPTY_STATE}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </LayoutContainer>
          </LayoutContainer>
        </LayoutContainer>
      )}

      <RoleAdminDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        role={selectedRole}
        isOwner={isOwner}
        onSaveSuccess={() => {
          setIsDrawerOpen(false);
          loadRoles();
        }}
      />
    </LayoutContainer>
  );
};
