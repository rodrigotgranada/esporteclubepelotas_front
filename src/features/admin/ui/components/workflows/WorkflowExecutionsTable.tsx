'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Eye, GitBranch, RotateCcw } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  LayoutContainer,
  Text,
  Badge,
  Button,
  DateText,
  Spinner,
} from '@/shared/ui/components';
import type {
  WorkflowExecutionItem,
  WorkflowExecutionStatus,
} from '../../../services/admin-workflows.service';
import { ADMIN_WORKFLOWS_TEXTS } from '../../../constants/admin-workflows.constants';

export interface WorkflowExecutionsTableProps {
  executions: WorkflowExecutionItem[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  onInspect: (item: WorkflowExecutionItem) => void;
  onReprocess: (item: WorkflowExecutionItem) => void;
}

const statusVariantMap: Record<
  WorkflowExecutionStatus,
  'default' | 'primary' | 'warning' | 'success' | 'danger'
> = {
  PENDING: 'default',
  PROCESSING: 'primary',
  FAILED_RECOVERABLE: 'warning',
  COMPLETED: 'success',
  DEAD_LETTER: 'danger',
};

export const WorkflowExecutionsTable: React.FC<WorkflowExecutionsTableProps> = ({
  executions,
  isLoading,
  page,
  totalPages,
  total,
  onPageChange,
  onInspect,
  onReprocess,
}) => {
  if (isLoading) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center p-14 bg-surface rounded-xl border border-border">
        <Spinner size={28} className="text-primary mb-2" />
        <Text className="text-sm text-text-secondary">{ADMIN_WORKFLOWS_TEXTS.LOADING_LIST}</Text>
      </LayoutContainer>
    );
  }

  if (executions.length === 0) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center p-14 bg-surface rounded-xl border border-border gap-2">
        <GitBranch className="w-8 h-8 text-text-secondary/50" />
        <Text className="text-sm text-text-secondary">{ADMIN_WORKFLOWS_TEXTS.EMPTY_LIST}</Text>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer className="rounded-xl border border-border bg-surface overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_WORKFLOW}</TableHead>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_STEP}</TableHead>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_STATUS}</TableHead>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_ATTEMPTS}</TableHead>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_TRACE}</TableHead>
            <TableHead>{ADMIN_WORKFLOWS_TEXTS.TABLE_UPDATED}</TableHead>
            <TableHead className="text-right">{ADMIN_WORKFLOWS_TEXTS.TABLE_ACTIONS}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {executions.map((item) => {
            const canReprocess =
              item.status === 'DEAD_LETTER' || item.status === 'FAILED_RECOVERABLE';
            return (
              <TableRow key={item.id}>
                <TableCell>
                  <Text className="text-xs font-bold text-text-primary">{item.workflowType}</Text>
                  <Text className="text-[11px] font-mono text-text-secondary break-all">
                    {item.businessKey}
                  </Text>
                </TableCell>
                <TableCell>
                  <Text className="text-xs font-mono text-text-primary">{item.currentStep}</Text>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariantMap[item.status] || 'default'} size="sm">
                    {ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS[item.status] || item.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Text className="text-xs text-text-primary font-semibold">
                    {`${item.attempts} / ${item.maxAttempts}`}
                  </Text>
                </TableCell>
                <TableCell>
                  <Text className="text-xs font-mono text-text-secondary">
                    {item.traceId || '-'}
                  </Text>
                </TableCell>
                <TableCell>
                  <DateText
                    date={item.updatedAt}
                    format="datetime"
                    className="text-xs text-text-secondary"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <LayoutContainer className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onInspect(item)}
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                      className="px-2.5 py-1 text-xs"
                    >
                      <Text as="span">{ADMIN_WORKFLOWS_TEXTS.DETAILS_BUTTON}</Text>
                    </Button>
                    {canReprocess && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => onReprocess(item)}
                        leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                        className="px-2.5 py-1 text-xs"
                      >
                        <Text as="span">{ADMIN_WORKFLOWS_TEXTS.REPROCESS_BUTTON}</Text>
                      </Button>
                    )}
                  </LayoutContainer>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <LayoutContainer className="flex items-center justify-between px-4 py-3 border-t border-border bg-background/40">
        <Text className="text-xs text-text-secondary">
          {ADMIN_WORKFLOWS_TEXTS.PAGINATION_INFO(page, totalPages, total)}
        </Text>
        <LayoutContainer className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
            className="px-2.5 py-1 text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            rightIcon={<ChevronRight className="w-4 h-4" />}
            className="px-2.5 py-1 text-xs"
          />
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
