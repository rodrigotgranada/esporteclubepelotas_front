'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Eye, FileCheck2 } from 'lucide-react';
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
import type { AiPendingActionItem, AiPendingActionStatus } from '../../../services/admin-ai.service';
import { ADMIN_AI_TEXTS } from '../../../constants/admin-ai.constants';

export interface AiPendingActionsTableProps {
  actions: AiPendingActionItem[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  onReview: (item: AiPendingActionItem) => void;
}

const statusVariantMap: Record<AiPendingActionStatus, 'warning' | 'success' | 'danger'> = {
  AGUARDANDO_APROVACAO: 'warning',
  APROVADO: 'success',
  REJEITADO: 'danger',
};

export const AiPendingActionsTable: React.FC<AiPendingActionsTableProps> = ({
  actions,
  isLoading,
  page,
  totalPages,
  total,
  onPageChange,
  onReview,
}) => {
  if (isLoading) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center p-12 bg-surface rounded-xl border border-border">
        <Spinner size={28} className="text-primary mb-2" />
        <Text className="text-sm text-text-secondary">{ADMIN_AI_TEXTS.LOADING_QUEUE}</Text>
      </LayoutContainer>
    );
  }

  if (actions.length === 0) {
    return (
      <LayoutContainer className="flex flex-col items-center justify-center p-12 bg-surface rounded-xl border border-border gap-2">
        <FileCheck2 className="w-8 h-8 text-text-secondary/50" />
        <Text className="text-sm text-text-secondary">{ADMIN_AI_TEXTS.EMPTY_QUEUE}</Text>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer className="rounded-xl border border-border bg-surface overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{ADMIN_AI_TEXTS.TABLE_TITLE}</TableHead>
            <TableHead>{ADMIN_AI_TEXTS.TABLE_STATUS}</TableHead>
            <TableHead>{ADMIN_AI_TEXTS.TABLE_TRACE}</TableHead>
            <TableHead>{ADMIN_AI_TEXTS.TABLE_CREATED}</TableHead>
            <TableHead className="text-right">{ADMIN_AI_TEXTS.TABLE_ACTIONS}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {actions.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="max-w-md">
                <Text className="text-sm font-bold text-text-primary">{item.proposedTitle}</Text>
                {item.proposedSubtitle && (
                  <Text className="text-xs text-text-secondary line-clamp-1 mt-0.5">
                    {item.proposedSubtitle}
                  </Text>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariantMap[item.status] || 'default'} size="sm">
                  {ADMIN_AI_TEXTS.STATUS_LABELS[item.status] || item.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Text className="text-xs font-mono text-text-secondary">
                  {item.traceId || '-'}
                </Text>
              </TableCell>
              <TableCell>
                <DateText date={item.createdAt} format="datetime" className="text-xs text-text-secondary" />
              </TableCell>
              <TableCell className="text-right">
                <LayoutContainer className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onReview(item)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    className="px-3 py-1.5 text-xs"
                  >
                    <Text as="span">{ADMIN_AI_TEXTS.REVIEW_BUTTON}</Text>
                  </Button>
                </LayoutContainer>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <LayoutContainer className="flex items-center justify-between px-4 py-3 border-t border-border bg-background/40">
        <Text className="text-xs text-text-secondary">
          {ADMIN_AI_TEXTS.PAGINATION_INFO(page, totalPages, total)}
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
