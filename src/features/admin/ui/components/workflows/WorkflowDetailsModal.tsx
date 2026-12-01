'use client';

import React from 'react';
import {
  Modal,
  LayoutContainer,
  Title,
  Text,
  Badge,
  Button,
  Spinner,
} from '@/shared/ui/components';
import type { WorkflowExecutionItem } from '../../../services/admin-workflows.service';
import { ADMIN_WORKFLOWS_TEXTS } from '../../../constants/admin-workflows.constants';

export interface WorkflowDetailsModalProps {
  execution: WorkflowExecutionItem | null;
  isLoading: boolean;
  onClose: () => void;
}

export const WorkflowDetailsModal: React.FC<WorkflowDetailsModalProps> = ({
  execution,
  isLoading,
  onClose,
}) => {
  if (!execution) return null;

  return (
    <Modal isOpen={Boolean(execution)} onClose={onClose} size="3xl">
      <LayoutContainer className="flex flex-col gap-4 max-h-[82vh] overflow-y-auto pr-1">
        <LayoutContainer className="flex flex-col gap-1 border-b border-border pb-3">
          <LayoutContainer className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                execution.status === 'COMPLETED'
                  ? 'success'
                  : execution.status === 'DEAD_LETTER'
                    ? 'danger'
                    : execution.status === 'FAILED_RECOVERABLE'
                      ? 'warning'
                      : 'primary'
              }
              size="sm"
            >
              {ADMIN_WORKFLOWS_TEXTS.STATUS_LABELS[execution.status] || execution.status}
            </Badge>
            <Text className="text-xs font-mono text-text-secondary">{execution.businessKey}</Text>
          </LayoutContainer>
          <Title level="h3" className="text-lg font-extrabold text-text-primary">
            {ADMIN_WORKFLOWS_TEXTS.DETAILS_MODAL_TITLE}
          </Title>
        </LayoutContainer>

        {isLoading ? (
          <LayoutContainer className="flex items-center justify-center py-8 gap-2">
            <Spinner size={20} className="text-primary" />
            <Text className="text-xs text-text-secondary">
              {ADMIN_WORKFLOWS_TEXTS.DETAILS_LOADING}
            </Text>
          </LayoutContainer>
        ) : (
          <LayoutContainer className="flex flex-col gap-3">
            {execution.lastError && (
              <LayoutContainer className="rounded-xl border border-error/40 bg-error/10 p-3 flex flex-col gap-1">
                <Text className="text-xs font-bold text-error">
                  {ADMIN_WORKFLOWS_TEXTS.DETAILS_LAST_ERROR}
                </Text>
                <Text className="text-xs text-text-primary font-mono break-words">
                  {execution.lastError}
                </Text>
              </LayoutContainer>
            )}

            <LayoutContainer className="flex flex-col gap-1">
              <Text className="text-xs font-bold text-text-secondary">
                {ADMIN_WORKFLOWS_TEXTS.DETAILS_STEP_STATE}
              </Text>
              <LayoutContainer className="rounded-xl border border-border bg-background/70 p-3 max-h-40 overflow-y-auto">
                <Text className="text-xs font-mono text-text-primary whitespace-pre-wrap break-words">
                  {JSON.stringify(execution.stepState || {}, null, 2)}
                </Text>
              </LayoutContainer>
            </LayoutContainer>

            <LayoutContainer className="flex flex-col gap-1">
              <Text className="text-xs font-bold text-text-secondary">
                {ADMIN_WORKFLOWS_TEXTS.DETAILS_PAYLOAD}
              </Text>
              <LayoutContainer className="rounded-xl border border-border bg-background/70 p-3 max-h-40 overflow-y-auto">
                <Text className="text-xs font-mono text-text-primary whitespace-pre-wrap break-words">
                  {JSON.stringify(execution.payload || {}, null, 2)}
                </Text>
              </LayoutContainer>
            </LayoutContainer>

            {execution.errorStackTrace && (
              <LayoutContainer className="flex flex-col gap-1">
                <Text className="text-xs font-bold text-text-secondary">
                  {ADMIN_WORKFLOWS_TEXTS.DETAILS_STACK}
                </Text>
                <LayoutContainer className="rounded-xl border border-border bg-background/70 p-3 max-h-44 overflow-y-auto">
                  <Text className="text-[11px] font-mono text-text-secondary whitespace-pre-wrap break-words">
                    {execution.errorStackTrace}
                  </Text>
                </LayoutContainer>
              </LayoutContainer>
            )}
          </LayoutContainer>
        )}

        <LayoutContainer className="flex justify-end pt-2 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            <Text as="span">{ADMIN_WORKFLOWS_TEXTS.DETAILS_CLOSE}</Text>
          </Button>
        </LayoutContainer>
      </LayoutContainer>
    </Modal>
  );
};
