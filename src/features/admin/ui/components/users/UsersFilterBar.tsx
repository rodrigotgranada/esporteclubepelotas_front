import React from 'react';
import { LayoutContainer, Button, Input, Select, Option } from '@/shared/ui/components';
import { Search, Plus, FileDown } from 'lucide-react';
import { ADMIN_TEXTS } from '../../../constants/admin.constants';

interface UsersFilterBarProps {
  search: string;
  setSearch: (value: string) => void;
  roleFilter: string;
  setRoleFilter: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  onAddUser: () => void;
  onExport: () => void;
  availableRoles: any[];
  canCreate?: boolean;
}

export const UsersFilterBar = ({ 
  search, setSearch, 
  roleFilter, setRoleFilter, 
  statusFilter, setStatusFilter, 
  onAddUser,
  onExport,
  availableRoles,
  canCreate = true,
}: UsersFilterBarProps) => {
  return (
    <LayoutContainer className="flex flex-col xl:flex-row justify-between gap-4 mt-8 w-full min-w-0">
      <LayoutContainer className="flex flex-col sm:flex-row gap-4 w-full flex-1">
        {/* Search */}
        <LayoutContainer className="w-full sm:flex-1 relative min-w-[200px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 z-10" />
          <Input 
            type="text" 
            placeholder={ADMIN_TEXTS.USERS_SEARCH_PLACEHOLDER}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 w-full"
          />
        </LayoutContainer>

        {/* Filters */}
        <LayoutContainer className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <LayoutContainer className="w-full sm:w-48 shrink-0">
            <Select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <Option value="">{ADMIN_TEXTS.USERS_FILTER_ROLES_ALL}</Option>
              {availableRoles.map((r: any) => {
                const roleValue = r.name || (typeof r._id === 'string' ? r._id : r.id);
                return (
                  <Option key={roleValue} value={roleValue}>
                    {r.label || r.name}
                  </Option>
                );
              })}
            </Select>
          </LayoutContainer>

          <LayoutContainer className="w-full sm:w-48 shrink-0">
            <Select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <Option value="ALL">{ADMIN_TEXTS.USERS_FILTER_STATUS_ALL}</Option>
              <Option value="ACTIVE">{ADMIN_TEXTS.USERS_FILTER_STATUS_ACTIVE}</Option>
              <Option value="PENDING">{ADMIN_TEXTS.USERS_FILTER_STATUS_PENDING}</Option>
              <Option value="BLOCKED">{ADMIN_TEXTS.USERS_FILTER_STATUS_BLOCKED}</Option>
              <Option value="INACTIVE">{ADMIN_TEXTS.USERS_FILTER_STATUS_INACTIVE}</Option>
            </Select>
          </LayoutContainer>
        </LayoutContainer>
      </LayoutContainer>

      {/* Action Buttons */}
      <LayoutContainer className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
        <Button variant="outline" size="md" onClick={onExport} className="w-full sm:w-auto flex items-center justify-center gap-2 flex-shrink-0 h-[42px] border-secondary/30 text-secondary hover:bg-secondary/10">
          <FileDown size={18} />
          Exportar CSV
        </Button>
        {canCreate && (
          <Button variant="primary" size="md" onClick={onAddUser} className="w-full sm:w-auto flex items-center justify-center gap-2 flex-shrink-0 h-[42px]">
            <Plus size={18} />
            {ADMIN_TEXTS.USER_DRAWER_TITLE_CREATE}
          </Button>
        )}
      </LayoutContainer>
    </LayoutContainer>
  );
};
