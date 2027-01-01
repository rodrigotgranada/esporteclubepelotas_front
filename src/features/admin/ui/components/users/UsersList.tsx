import React from 'react';
import { LayoutContainer, Text, Button, Table, TableHeader, TableRow, TableHead, TableBody, TableCell, Badge, Spinner, Checkbox, UserAvatar } from '@/shared/ui/components';
import { Shield, ShieldAlert, CheckCircle, Layers } from 'lucide-react';
import { UserAdminData } from '@/features/admin/services/admin.service';
import { ADMIN_TEXTS, USER_STATUS_MAP, USER_ROLE_MAP, canManageTargetUser } from '../../../constants/admin.constants';
import { getUserRoleObjects, getUserRoleNames } from '../../../constants/admin-rbac.constants';
import { formatCPF } from '@/shared/utils/formatters';

import { UserMobileCard } from './UserMobileCard';

interface UsersListProps {
  users: UserAdminData[];
  onToggleStatus: (user: UserAdminData) => void;
  onEditUser: (user: UserAdminData) => void;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  setPage: (page: number | ((p: number) => number)) => void;
  currentUserRole: string;
  isLoading?: boolean;
  selectedUserIds: string[];
  toggleUserSelection: (id: string) => void;
  selectAllUsers: (selectAll: boolean) => void;
  canUpdate?: boolean;
}

export const UsersList = ({
  users,
  onToggleStatus,
  onEditUser,
  page,
  limit,
  total,
  totalPages,
  setPage,
  currentUserRole,
  isLoading,
  selectedUserIds,
  toggleUserSelection,
  selectAllUsers,
  canUpdate = true,
}: UsersListProps) => {
  return (
    <LayoutContainer className="mt-6 flex flex-col gap-4 w-full min-w-0">
      {/* Mobile/Tablet View: Cards */}
      <LayoutContainer className="flex flex-col gap-4 xl:hidden">
        {users.map(user => (
          <UserMobileCard 
            key={user.id} 
            user={user} 
            onEditUser={onEditUser} 
            onToggleStatus={onToggleStatus} 
            currentUserRole={currentUserRole}
            canUpdate={canUpdate}
          />
        ))}
        {isLoading ? (
          <Spinner text="Carregando usuários..." className="bg-surface border border-border rounded-xl" />
        ) : users.length === 0 && (
          <LayoutContainer className="bg-surface border border-border rounded-xl p-8 text-center text-text-secondary">
            {ADMIN_TEXTS.USERS_TABLE_EMPTY}
          </LayoutContainer>
        )}
      </LayoutContainer>

      {/* Desktop View: Table */}
      <LayoutContainer className="hidden xl:block w-full min-w-0 bg-surface border border-border rounded-2xl overflow-hidden">
        <LayoutContainer className="overflow-x-auto w-full">
          <Table className="min-w-[800px] w-full">
            <TableHeader>
              <TableRow>
                {canUpdate && (
                  <TableHead className="w-12">
                    <Checkbox 
                      label=""
                      checked={users.length > 0 && selectedUserIds.length === users.length}
                      onChange={(e) => selectAllUsers(e.target.checked)}
                    />
                  </TableHead>
                )}
                <TableHead>{ADMIN_TEXTS.USERS_TABLE_HEADER_USER}</TableHead>
                <TableHead>{ADMIN_TEXTS.USERS_TABLE_HEADER_CPF}</TableHead>
                <TableHead>{ADMIN_TEXTS.USERS_TABLE_HEADER_ROLE}</TableHead>
                <TableHead>{ADMIN_TEXTS.USERS_TABLE_HEADER_STATUS}</TableHead>
                <TableHead className="text-right">{ADMIN_TEXTS.USERS_TABLE_HEADER_ACTIONS}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map(user => {
                const roleObjs = getUserRoleObjects(user);
                const userRoleNames = getUserRoleNames(user);
                const canEdit = canUpdate && canManageTargetUser(currentUserRole, userRoleNames);
                return (
                  <TableRow key={user.id} className={`${canEdit ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'} ${selectedUserIds.includes(user.id) ? 'bg-primary/5' : ''}`} onClick={() => canEdit && onEditUser(user)}>
                    {canUpdate && (
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          label=""
                          checked={selectedUserIds.includes(user.id)}
                          onChange={() => toggleUserSelection(user.id)}
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <LayoutContainer className="flex items-center gap-3">
                        <LayoutContainer className="w-10 h-10 rounded-full bg-surface overflow-hidden relative border border-border flex items-center justify-center text-primary font-bold text-sm">
                          <UserAvatar
                            src={user.avatarUrl}
                            alt={`${user.firstName} ${user.lastName}`}
                            fallbackInitials={`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || 'U'}
                            sizes="40px"
                          />
                        </LayoutContainer>
                        <LayoutContainer>
                          <LayoutContainer className="flex items-center gap-2">
                            <Text className="text-sm font-bold text-text-primary">{user.firstName} {user.lastName}</Text>
                            {user.emailVerified ? (
                              <Text as="span" title="E-mail Verificado"><CheckCircle size={14} className="text-success" /></Text>
                            ) : (
                              <Badge variant="warning" size="sm">{USER_STATUS_MAP.PENDING.toUpperCase()}</Badge>
                            )}
                          </LayoutContainer>
                          <Text className="text-xs text-text-secondary">{user.email}</Text>
                        </LayoutContainer>
                      </LayoutContainer>
                    </TableCell>
                    <TableCell className="text-sm text-text-secondary">{formatCPF(user.cpf) || '-'}</TableCell>
                    <TableCell>
                      <LayoutContainer className="flex flex-wrap gap-1.5">
                        {roleObjs.map((r, idx) => {
                          const rName = (r.name || '').toUpperCase();
                          const rLabel = r.label || USER_ROLE_MAP[rName] || r.name;
                          return (
                            <Badge
                              key={r.id || r._id || rName || idx}
                              variant={rName === 'ADMIN' || rName === 'OWNER' ? 'primary' : 'default'}
                              size="md"
                            >
                              {rName === 'ADMIN' || rName === 'OWNER' ? <Shield size={12} /> : null}
                              {rLabel}
                            </Badge>
                          );
                        })}
                        {(user.permissionGroups || []).map((group) => (
                          <Badge
                            key={`group-${group.id}`}
                            variant="default"
                            size="md"
                          >
                            <Layers size={12} />
                            {group.label || group.name}
                          </Badge>
                        ))}
                      </LayoutContainer>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === 'ACTIVE' ? 'success' : user.status === 'BLOCKED' ? 'danger' : user.status === 'INACTIVE' ? 'default' : 'warning'} size="md">
                        {user.status === 'ACTIVE' ? <CheckCircle size={12} /> : user.status === 'BLOCKED' ? <ShieldAlert size={12} /> : null}
                        {USER_STATUS_MAP[user.status] || user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {canEdit && (
                        <LayoutContainer className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            onClick={(e) => { e.stopPropagation(); onEditUser(user); }}
                            className="text-xs px-3 py-1.5 text-secondary hover:text-text-primary"
                          >
                            {ADMIN_TEXTS.USERS_TABLE_EDIT}
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={(e) => { e.stopPropagation(); onToggleStatus(user); }}
                            className={`text-xs px-3 py-1.5 ${user.status === 'BLOCKED' ? 'text-success hover:text-text-primary' : 'text-warning hover:text-text-primary'}`}
                          >
                            {user.status === 'BLOCKED' ? ADMIN_TEXTS.USERS_ACTION_UNBLOCK : ADMIN_TEXTS.USERS_ACTION_BLOCK}
                          </Button>
                        </LayoutContainer>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={canUpdate ? 6 : 5} className="py-12">
                    <Spinner text="Carregando usuários..." />
                  </TableCell>
                </TableRow>
              ) : users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={canUpdate ? 6 : 5} className="text-center text-text-secondary py-12">{ADMIN_TEXTS.USERS_TABLE_EMPTY}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </LayoutContainer>
      </LayoutContainer>

      {/* Pagination */}
      <LayoutContainer className="border-t border-border p-4 flex items-center justify-between bg-background">
        <Text className="text-xs text-text-secondary">{ADMIN_TEXTS.USERS_PAGINATION_SHOWING} {(page - 1) * limit + 1} {ADMIN_TEXTS.USERS_PAGINATION_TO} {Math.min(page * limit, total)} {ADMIN_TEXTS.USERS_PAGINATION_OF} {total} {ADMIN_TEXTS.USERS_PAGINATION_USERS}</Text>
        <LayoutContainer className="flex gap-2">
          <Button variant="ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="text-xs px-3 py-1.5 disabled:opacity-50">{ADMIN_TEXTS.USERS_PAGINATION_PREV}</Button>
          <Button variant="ghost" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="text-xs px-3 py-1.5 disabled:opacity-50">{ADMIN_TEXTS.USERS_PAGINATION_NEXT}</Button>
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
