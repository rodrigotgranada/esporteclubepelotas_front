'use client';

import React from 'react';
import { Check, XCircle } from 'lucide-react';
import {
  Modal,
  LayoutContainer,
  Title,
  Text,
  Badge,
  Select,
  Option,
  Textarea,
  Button,
} from '@/shared/ui/components';
import type { AiPendingActionItem } from '../../../services/admin-ai.service';
import type { NewsCategoryData } from '../../../services/admin-news.service';
import { ADMIN_AI_TEXTS } from '../../../constants/admin-ai.constants';

export interface AiActionReviewModalProps {
  action: AiPendingActionItem | null;
  categories: NewsCategoryData[];
  categoryId: string;
  onCategoryChange: (value: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  isReviewing: boolean;
  onApprove: () => void;
  onReject: () => void;
  onClose: () => void;
}

export const AiActionReviewModal: React.FC<AiActionReviewModalProps> = ({
  action,
  categories,
  categoryId,
  onCategoryChange,
  notes,
  onNotesChange,
  isReviewing,
  onApprove,
  onReject,
  onClose,
}) => {
  if (!action) return null;

  const isPending = action.status === 'AGUARDANDO_APROVACAO';

  return (
    <Modal isOpen={Boolean(action)} onClose={onClose} size="2xl">
      <LayoutContainer className="flex flex-col gap-4 max-h-[82vh] overflow-y-auto pr-1">
        <LayoutContainer className="flex flex-col gap-1 border-b border-border pb-3">
          <LayoutContainer className="flex items-center gap-2">
            <Badge
              variant={
                action.status === 'AGUARDANDO_APROVACAO'
                  ? 'warning'
                  : action.status === 'APROVADO'
                    ? 'success'
                    : 'danger'
              }
              size="sm"
            >
              {ADMIN_AI_TEXTS.STATUS_LABELS[action.status]}
            </Badge>
            {action.traceId && (
              <Text className="text-[11px] font-mono text-text-secondary">{action.traceId}</Text>
            )}
          </LayoutContainer>
          <Title level="h3" className="text-lg font-extrabold text-text-primary">
            {ADMIN_AI_TEXTS.MODAL_TITLE}
          </Title>
        </LayoutContainer>

        <LayoutContainer className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
          <Title level="h4" className="text-base font-bold text-text-primary">
            {action.proposedTitle}
          </Title>
          {action.proposedSubtitle && (
            <Text className="text-xs text-text-secondary">
              <Text as="strong">{ADMIN_AI_TEXTS.MODAL_SUBTITLE_LABEL}</Text>{' '}
              {action.proposedSubtitle}
            </Text>
          )}
          {action.proposedSummary && (
            <Text className="text-xs text-text-secondary">
              <Text as="strong">{ADMIN_AI_TEXTS.MODAL_SUMMARY_LABEL}</Text>{' '}
              {action.proposedSummary}
            </Text>
          )}
        </LayoutContainer>

        <LayoutContainer className="flex flex-col gap-1.5">
          <Text className="text-xs font-bold text-text-secondary">
            {ADMIN_AI_TEXTS.MODAL_CONTENT_LABEL}
          </Text>
          <LayoutContainer className="rounded-xl border border-border bg-background/70 p-3 max-h-52 overflow-y-auto">
            <Text className="text-xs font-mono text-text-primary whitespace-pre-wrap break-words">
              {JSON.stringify(action.proposedContent || {}, null, 2)}
            </Text>
          </LayoutContainer>
        </LayoutContainer>

        {action.createdNewsArticleId && (
          <LayoutContainer className="rounded-xl border border-success/30 bg-success/10 p-3">
            <Text className="text-xs font-semibold text-success">
              {ADMIN_AI_TEXTS.MODAL_APPROVED_INFO} {action.createdNewsArticleId}
            </Text>
          </LayoutContainer>
        )}

        {isPending && (
          <LayoutContainer className="flex flex-col gap-3">
            <LayoutContainer className="flex flex-col gap-1">
              <Text className="text-xs font-medium text-text-secondary">
                {ADMIN_AI_TEXTS.MODAL_CATEGORY_LABEL}
              </Text>
              <Select
                value={categoryId}
                onChange={(e) => onCategoryChange(e.target.value)}
                disabled={isReviewing}
              >
                <Option value="">{ADMIN_AI_TEXTS.PLACEHOLDER_CATEGORY}</Option>
                {categories.map((cat) => (
                  <Option key={cat.id || cat._id} value={cat.id || cat._id}>
                    {cat.name}
                  </Option>
                ))}
              </Select>
            </LayoutContainer>

            <Textarea
              label={ADMIN_AI_TEXTS.MODAL_NOTES_LABEL}
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={ADMIN_AI_TEXTS.MODAL_NOTES_PLACEHOLDER}
              rows={2}
              disabled={isReviewing}
            />
          </LayoutContainer>
        )}

        <LayoutContainer className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isReviewing}
          >
            <Text as="span">{ADMIN_AI_TEXTS.MODAL_BTN_CLOSE}</Text>
          </Button>
          {isPending && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isReviewing}
                disabled={isReviewing}
                onClick={onReject}
                leftIcon={<XCircle className="w-4 h-4 text-error" />}
                className="border-error/40 text-error hover:bg-error/10"
              >
                <Text as="span">{ADMIN_AI_TEXTS.MODAL_BTN_REJECT}</Text>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isReviewing}
                disabled={isReviewing}
                onClick={onApprove}
                leftIcon={<Check className="w-4 h-4" />}
              >
                <Text as="span">{ADMIN_AI_TEXTS.MODAL_BTN_APPROVE}</Text>
              </Button>
            </>
          )}
        </LayoutContainer>
      </LayoutContainer>
    </Modal>
  );
};
