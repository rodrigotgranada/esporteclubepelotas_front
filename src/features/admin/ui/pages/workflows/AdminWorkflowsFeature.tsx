'use client';

import React from 'react';
import { GitBranch, RefreshCw, AlertOctagon } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  Badge,
  Input,
  Select,
  Option,
  ConfirmModal,
} from '@/shared/ui/components';
import { ADMIN_WORKFLOWS_TEXTS } from '../../../constants/admin-workflows.constants';
import { useAdminWorkflows } from '../../../hooks/useAdminWorkflows';
import { WorkflowExecutionsTable } from '../../components/workflows/WorkflowExecutionsTable';
import { WorkflowDetailsModal } from '../../components/workflows/WorkflowDetailsModal';

export const AdminWorkflowsFeature: React.FC = () => {
  const {
    executions,
    total,
    page,
    setPage,
    totalPages,
    isLoading,
    statusFilter,
    handleStatusChange,
    workflowTypeFilter,
    handleTypeChange,
    loadExecutions,
    selectedExecution,
    isLoadingDetails,
    handleOpenDetails,
    handleCloseDetails,
    reprocessTarget,
    isReprocessing,
    handleRequestReprocess,
    handleCancelReprocess,
    handleConfirmReprocess,
  } = useAdminWorkflows();

  return (
    <LayoutContainer className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <LayoutContainer className="flex items-center gap-3">
          <LayoutContainer className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
            <GitBranch className="w-6 h-6" />
          </LayoutContainer>
          <LayoutContainer className="flex flex-col">
            <Title level="h1" className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
              {ADMIN_WORKFLOWS_TEXTS.PAGE_TITLE}
            </Title>
            <Text className="text-xs sm:text-sm text-text-secondary mt-0.5">
              {ADMIN_WORKFLOWS_TEXTS.PAGE_SUBTITLE}
            </Text>
          </LayoutContainer>
        </LayoutContainer>

        <LayoutContainer className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={statusFilter === 'DEAD_LETTER' ? 'primary' : 'outline'}
            size="sm"
            onClick={() =>
              handleStatusChange(statusFilter === 'DEAD_LETTER' ? '' : 'DEAD_LETTER')
            }
            leftIcon={<AlertOctagon className="w-4 h-4" />}
          >
            <Text as="span">
              {statusFilter === 'DEAD_LETTER'
                ? ADMIN_WORKFLOWS_TEXTS.ALL_STATUS_BUTTON
                : ADMIN_WORKFLOWS_TEXTS.QUICK_DLT_BUTTON}
            </Text>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadExecutions}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            <Text as="span">{ADMIN_WORKFLOWS_TEXTS.REFRESH_BUTTON}</Text>
          </Button>
        </LayoutContainer>
      </LayoutContainer>

      {/* Filters */}
      <LayoutContainer className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-surface p-4 rounded-xl border border-border">
        <LayoutContainer className="flex-1">
          <Input
            value={workflowTypeFilter}
            onChange={(e) => handleTypeChange(e.target.value)}
            placeholder={ADMIN_WORKFLOWS_TEXTS.FILTER_TYPE_PLACEHOLDER}
          />
        </LayoutContainer>

        <LayoutContainer className="w-full sm:w-64">
          <Select value={statusFilter} onChange={(e) => handleStatusChange(e.target.value)}>
            <Option value="">{ADMIN_WORKFLOWS_TEXTS.FILTER_STATUS_ALL}</Option>
            <Option value="PENDING">{ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS.PENDING}</Option>
            <Option value="PROCESSING">{ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS.PROCESSING}</Option>
            <Option value="FAILED_RECOVERABLE">
              {ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS.FAILED_RECOVERABLE}
            </Option>
            <Option value="COMPLETED">{ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS.COMPLETED}</Option>
            <Option value="DEAD_LETTER">{ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS.DEAD_LETTER}</Option>
          </Select>
        </LayoutContainer>

        <Badge variant="default" size="md" className="self-start sm:self-center">
          {String(total)}
        </Badge>
      </LayoutContainer>

      {/* Table */}
      <WorkflowExecutionsTable
        executions={executions}
        isLoading={isLoading}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
        onInspect={handleOpenDetails}
        onReprocess={handleRequestReprocess}
      />

      <WorkflowDetailsModal
        execution={selectedExecution}
        isLoading={isLoadingDetails}
        onClose={handleCloseDetails}
      />

      <ConfirmModal
        isOpen={Boolean(reprocessTarget)}
        onClose={handleCancelReprocess}
        onConfirm={handleConfirmReprocess}
        title={ADMIN_WORKFLOWS_TEXTS.CONFIRM_REPROCESS_TITLE}
        description={ADMIN_WORKFLOWS_TEXTS.CONFIRM_REPROCESS_DESC}
        confirmText={ADMIN_WORKFLOWS_TEXTS.CONFIRM_REPROCESS_BTN}
        variant="warning"
        isLoading={isReprocessing}
      />
    </LayoutContainer>
  );
};
