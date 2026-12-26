'use client';

import React from 'react';
import {
  Badge,
  Button,
  DateText,
  LayoutContainer,
  Option,
  Select,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Title,
} from '@/shared/ui/components';
import { RefreshCw, History, ChevronLeft, ChevronRight } from 'lucide-react';
import { EMAIL_DELIVERY_LOGS_TEXTS } from './EmailDeliveryLogsPanel.constants';
import {
  LogStatusFilter,
  useEmailDeliveryLogs,
} from '@/features/admin/hooks/settings/useEmailDeliveryLogs';

export interface EmailDeliveryLogsPanelProps {
  refreshSignal?: number;
}

export const EmailDeliveryLogsPanel: React.FC<EmailDeliveryLogsPanelProps> = ({
  refreshSignal = 0,
}) => {
  const {
    data,
    page,
    statusFilter,
    isLoading,
    handleStatusChange,
    handleRefresh,
    handlePrevPage,
    handleNextPage,
  } = useEmailDeliveryLogs(refreshSignal);

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  const getStatusBadgeVariant = (status: string) => {
    if (status === 'SENT') return 'success';
    if (status === 'FAILED') return 'danger';
    return 'default';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'SENT') return EMAIL_DELIVERY_LOGS_TEXTS.STATUS_SENT;
    if (status === 'FAILED') return EMAIL_DELIVERY_LOGS_TEXTS.STATUS_FAILED;
    return EMAIL_DELIVERY_LOGS_TEXTS.STATUS_MOCKED;
  };

  return (
    <LayoutContainer className="bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <LayoutContainer className="flex flex-col gap-1">
          <LayoutContainer className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary shrink-0" />
            <Title level="h3" className="text-lg font-bold text-text-primary">
              {EMAIL_DELIVERY_LOGS_TEXTS.TITLE}
            </Title>
          </LayoutContainer>
          <Text as="p" className="text-xs sm:text-sm text-text-secondary">
            {EMAIL_DELIVERY_LOGS_TEXTS.SUBTITLE}
          </Text>
        </LayoutContainer>

        <LayoutContainer className="flex flex-wrap items-center gap-2 shrink-0">
          <Badge variant="success">
            {EMAIL_DELIVERY_LOGS_TEXTS.STATS_SENT}: {data?.totalSent ?? 0}
          </Badge>
          <Badge variant="danger">
            {EMAIL_DELIVERY_LOGS_TEXTS.STATS_FAILED}: {data?.totalFailed ?? 0}
          </Badge>
          <Badge variant="default">
            {EMAIL_DELIVERY_LOGS_TEXTS.STATS_MOCKED}: {data?.totalMocked ?? 0}
          </Badge>
        </LayoutContainer>
      </LayoutContainer>

      <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <LayoutContainer className="w-full sm:w-56">
          <Select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value as LogStatusFilter)}
          >
            <Option value="ALL">{EMAIL_DELIVERY_LOGS_TEXTS.FILTER_ALL}</Option>
            <Option value="SENT">{EMAIL_DELIVERY_LOGS_TEXTS.FILTER_SENT}</Option>
            <Option value="FAILED">{EMAIL_DELIVERY_LOGS_TEXTS.FILTER_FAILED}</Option>
            <Option value="MOCKED">{EMAIL_DELIVERY_LOGS_TEXTS.FILTER_MOCKED}</Option>
          </Select>
        </LayoutContainer>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          {EMAIL_DELIVERY_LOGS_TEXTS.REFRESH}
        </Button>
      </LayoutContainer>

      {isLoading ? (
        <LayoutContainer className="py-10 flex items-center justify-center">
          <Spinner text={EMAIL_DELIVERY_LOGS_TEXTS.LOADING} />
        </LayoutContainer>
      ) : items.length === 0 ? (
        <LayoutContainer className="py-10 text-center border border-dashed border-border rounded-xl">
          <Text as="p" className="text-sm text-text-secondary">
            {EMAIL_DELIVERY_LOGS_TEXTS.EMPTY}
          </Text>
        </LayoutContainer>
      ) : (
        <LayoutContainer className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_DATE}</TableHead>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_TEMPLATE}</TableHead>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_RECIPIENT}</TableHead>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_SUBJECT}</TableHead>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_PROVIDER}</TableHead>
                <TableHead className="px-4 py-3">{EMAIL_DELIVERY_LOGS_TEXTS.COL_STATUS}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">
                    <DateText date={item.createdAt} format="datetime" useUtc={false} />
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs font-semibold text-text-primary whitespace-nowrap">
                    {(item.templateType &&
                      EMAIL_DELIVERY_LOGS_TEXTS.TEMPLATE_LABELS[item.templateType]) ||
                      item.templateType ||
                      EMAIL_DELIVERY_LOGS_TEXTS.TEMPLATE_LABELS.CUSTOM_EMAIL}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs font-mono text-text-secondary whitespace-nowrap">
                    {item.recipientMasked}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs text-text-primary max-w-[260px]">
                    <Text as="span" className="block truncate font-medium">
                      {item.subject}
                    </Text>
                    {item.errorMessage && (
                      <Text as="span" className="block text-[11px] text-[#ea580c] truncate mt-0.5">
                        {item.errorMessage}
                      </Text>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">
                    {item.provider}
                  </TableCell>
                  <TableCell className="px-4 py-3 whitespace-nowrap">
                    <Badge variant={getStatusBadgeVariant(item.status)} size="sm">
                      {getStatusLabel(item.status)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </LayoutContainer>
      )}

      {totalPages > 1 && (
        <LayoutContainer className="flex items-center justify-between pt-2">
          <Text as="span" className="text-xs text-text-secondary">
            {EMAIL_DELIVERY_LOGS_TEXTS.PAGE_LABEL} {page} {EMAIL_DELIVERY_LOGS_TEXTS.OF_LABEL}{' '}
            {totalPages}
          </Text>
          <LayoutContainer className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isLoading}
              onClick={handlePrevPage}
              leftIcon={<ChevronLeft className="w-4 h-4" />}
            >
              {EMAIL_DELIVERY_LOGS_TEXTS.PREV_PAGE}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isLoading}
              onClick={handleNextPage}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              {EMAIL_DELIVERY_LOGS_TEXTS.NEXT_PAGE}
            </Button>
          </LayoutContainer>
        </LayoutContainer>
      )}
    </LayoutContainer>
  );
};
