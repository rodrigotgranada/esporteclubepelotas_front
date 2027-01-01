import React from 'react';
import { LayoutContainer, Text, Badge, Button, UserAvatar } from '@/shared/ui/components';
import { Shield, ShieldAlert, CheckCircle, ChevronRight, Ban, Unlock, Layers } from 'lucide-react';
import { UserAdminData } from '@/features/admin/services/admin.service';
import { ADMIN_TEXTS, USER_STATUS_MAP, USER_ROLE_MAP, canManageTargetUser } from '../../../constants/admin.constants';
import { getUserRoleObjects, getUserRoleNames } from '../../../constants/admin-rbac.constants';
import { formatCPF } from '@/shared/utils/formatters';

interface UserMobileCardProps {
  user: UserAdminData;
  onEditUser: (user: UserAdminData) => void;
  onToggleStatus: (user: UserAdminData) => void;
  currentUserRole: string;
  canUpdate?: boolean;
}

export const UserMobileCard = ({ user, onEditUser, onToggleStatus, currentUserRole, canUpdate = true }: UserMobileCardProps) => {
  const roleObjs = getUserRoleObjects(user);
  const canEdit = canUpdate && canManageTargetUser(currentUserRole, getUserRoleNames(user));

  return (
    <LayoutContainer 
      className={`bg-surface border border-border rounded-xl p-4 flex flex-col gap-4 shadow-sm transition-transform active:scale-[0.98] ${canEdit ? 'cursor-pointer' : 'opacity-70'}`}
      onClick={() => canEdit && onEditUser(user)}
    >
      <LayoutContainer className="flex items-start justify-between">
        <LayoutContainer className="flex items-center gap-3">
          <LayoutContainer className="w-12 h-12 rounded-full bg-background border border-border flex items-center justify-center text-primary font-bold overflow-hidden relative">
            <UserAvatar
              src={user.avatarUrl}
              alt={`${user.firstName} ${user.lastName}`}
              fallbackInitials={`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || 'U'}
              sizes="48px"
            />
          </LayoutContainer>
          <LayoutContainer>
            <LayoutContainer className="flex items-center gap-2">
              <Text className="text-base font-bold text-text-primary leading-none">{user.firstName} {user.lastName}</Text>
              {user.emailVerified ? (
                <Text as="span" title="E-mail Verificado"><CheckCircle size={14} className="text-success" /></Text>
              ) : (
                <Badge variant="warning" size="sm">{USER_STATUS_MAP.PENDING.toUpperCase()}</Badge>
              )}
            </LayoutContainer>
            <Text className="text-xs text-text-secondary mt-1">{user.email}</Text>
            {user.cpf && <Text className="text-xs text-text-secondary mt-0.5">CPF: {formatCPF(user.cpf)}</Text>}
          </LayoutContainer>
        </LayoutContainer>
        <ChevronRight size={20} className="text-text-secondary opacity-50" />
      </LayoutContainer>

      <LayoutContainer className="flex items-center justify-between border-t border-border pt-4">
        <LayoutContainer className="flex flex-wrap gap-2">
          {roleObjs.map((r, idx) => {
            const rName = (r.name || '').toUpperCase();
            const rLabel = r.label || USER_ROLE_MAP[rName] || r.name;
            return (
              <Badge key={r.id || r._id || rName || idx} variant={rName === 'ADMIN' || rName === 'OWNER' ? 'primary' : 'default'} size="sm">
                {rName === 'ADMIN' || rName === 'OWNER' ? <Shield size={12} /> : null}
                {rLabel}
              </Badge>
            );
          })}
          {(user.permissionGroups || []).map((group) => (
            <Badge key={`group-${group.id}`} variant="default" size="sm">
              <Layers size={12} />
              {group.label || group.name}
            </Badge>
          ))}
          <Badge variant={user.status === 'ACTIVE' ? 'success' : user.status === 'BLOCKED' ? 'danger' : user.status === 'INACTIVE' ? 'default' : 'warning'} size="sm">
            {user.status === 'ACTIVE' ? <CheckCircle size={12} /> : user.status === 'BLOCKED' ? <ShieldAlert size={12} /> : null}
            {USER_STATUS_MAP[user.status] || user.status}
          </Badge>
        </LayoutContainer>

        {canEdit && (
          <Button
            variant="ghost"
            onClick={(e) => { e.stopPropagation(); onToggleStatus(user); }}
            className={`p-2 rounded-full border border-border flex items-center justify-center shadow-sm bg-background transition-colors ${
              user.status === 'BLOCKED' ? 'text-success hover:bg-success/10 border-success/30' : 'text-danger hover:bg-danger/10 border-danger/30'
            }`}
            title={user.status === 'BLOCKED' ? ADMIN_TEXTS.USERS_ACTION_UNBLOCK : ADMIN_TEXTS.USERS_ACTION_BLOCK}
          >
            {user.status === 'BLOCKED' ? <Unlock size={14} /> : <Ban size={14} />}
          </Button>
        )}
      </LayoutContainer>
    </LayoutContainer>
  );
};
