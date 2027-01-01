'use client';

import React from 'react';
import { LayoutContainer, Title, Text, Select, Option } from '@/shared/ui/components';
import { ConfirmModal } from '@/shared/ui/components/molecules/ConfirmModal';
import { ADMIN_TEXTS, getHighestHierarchyRole } from '../../../constants/admin.constants';
import { getUserRoleNames } from '../../../constants/admin-rbac.constants';
import { useUsersList } from '../../../hooks/users/useUsersList';
import { useModulePermissions } from '../../../hooks/useModulePermissions';
import { UsersFilterBar } from '../../components/users/UsersFilterBar';
import { UsersList } from '../../components/users/UsersList';
import { useAuthStore } from '@/store/useAuthStore';
import { UserAdminDrawer } from '../../components/users/UserAdminDrawer';

export const UsersListFeature = () => {
  const { user: currentUser } = useAuthStore();
  const currentUserRoleNames = getUserRoleNames(currentUser);
  const currentUserRole = getHighestHierarchyRole(currentUserRoleNames.length > 0 ? currentUserRoleNames : ['ADMIN']);
  const { canCreate, canUpdate } = useModulePermissions('users');

  const {
    users,
    total,
    page,
    setPage,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    limit,
    totalPages,
    isLoading,
    loadUsers,
    handleExportCsv,
    selectedUserIds,
    toggleUserSelection,
    selectAllUsers,
    handleBulkUpdateStatus,
    handleBulkUpdateRole,
    availableRoles,
    isDrawerOpen,
    selectedUser,
    statusModal,
    handleAddUser,
    handleEditUser,
    handleDrawerClose,
    handleSaveSuccess,
    confirmToggleStatus,
    closeStatusModal,
    executeToggleStatus,
  } = useUsersList();

  return (
    <LayoutContainer className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <LayoutContainer>
        <Title level="h1" className="text-3xl font-black text-text-primary">{ADMIN_TEXTS.USERS_TITLE}</Title>
        <Text className="text-text-secondary mt-1">{ADMIN_TEXTS.USERS_SUBTITLE}</Text>
      </LayoutContainer>

      <UsersFilterBar
        search={search}
        setSearch={setSearch}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onAddUser={handleAddUser}
        onExport={handleExportCsv}
        availableRoles={availableRoles}
        canCreate={canCreate}
      />

      {canUpdate && selectedUserIds.length > 0 && (
        <LayoutContainer className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
          <Text className="font-bold text-primary">
            {ADMIN_TEXTS.USERS_BULK_SELECTED_COUNT(selectedUserIds.length)}
          </Text>
          <LayoutContainer className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Select
              className="text-sm"
              onChange={(e) => {
                if (e.target.value) {
                  handleBulkUpdateRole(e.target.value);
                  e.target.value = '';
                }
              }}
              defaultValue=""
            >
              <Option value="" disabled>{ADMIN_TEXTS.USERS_BULK_CHANGE_ROLE_PLACEHOLDER}</Option>
              {availableRoles.map((r) => (
                <Option key={r._id || r.id} value={r._id || r.id || ''}>{r.label || r.name}</Option>
              ))}
            </Select>

            <Select
              className="text-sm"
              onChange={(e) => {
                if (e.target.value) {
                  handleBulkUpdateStatus(e.target.value);
                  e.target.value = '';
                }
              }}
              defaultValue=""
            >
              <Option value="" disabled>{ADMIN_TEXTS.USERS_BULK_CHANGE_STATUS_PLACEHOLDER}</Option>
              <Option value="ACTIVE">{ADMIN_TEXTS.USERS_FILTER_STATUS_ACTIVE}</Option>
              <Option value="PENDING">{ADMIN_TEXTS.USERS_FILTER_STATUS_PENDING}</Option>
              <Option value="BLOCKED">{ADMIN_TEXTS.USERS_FILTER_STATUS_BLOCKED}</Option>
              <Option value="INACTIVE">{ADMIN_TEXTS.USERS_FILTER_STATUS_INACTIVE}</Option>
            </Select>
          </LayoutContainer>
        </LayoutContainer>
      )}

      <UsersList
        users={users}
        onToggleStatus={confirmToggleStatus}
        onEditUser={handleEditUser}
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        setPage={setPage}
        currentUserRole={currentUserRole}
        isLoading={isLoading}
        selectedUserIds={selectedUserIds}
        toggleUserSelection={toggleUserSelection}
        selectAllUsers={selectAllUsers}
        canUpdate={canUpdate}
      />

      <UserAdminDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        user={selectedUser}
        onSaveSuccess={handleSaveSuccess}
      />

      <ConfirmModal
        isOpen={statusModal.isOpen}
        onClose={closeStatusModal}
        onConfirm={executeToggleStatus}
        title={statusModal.user?.status === 'BLOCKED' ? 'Desbloquear Usuário' : 'Bloquear Usuário'}
        description={`Tem certeza que deseja ${statusModal.user?.status === 'BLOCKED' ? 'desbloquear' : 'bloquear'} o usuário ${statusModal.user?.firstName}?`}
        confirmText="Sim, continuar"
        variant="warning"
      />
    </LayoutContainer>
  );
};
