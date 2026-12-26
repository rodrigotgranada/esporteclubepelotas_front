'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  EmailDeliveryLogsResponse,
  EmailDeliveryStatus,
  emailSettingsApi,
} from '@/shared/api/email-settings.api';
import { EMAIL_DELIVERY_LOGS_TEXTS } from '../../ui/components/settings/email/EmailDeliveryLogsPanel.constants';

export type LogStatusFilter = EmailDeliveryStatus | 'ALL';

export const useEmailDeliveryLogs = (refreshSignal = 0) => {
  const [data, setData] = useState<EmailDeliveryLogsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<LogStatusFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  const loadLogs = useCallback(async (targetPage: number, targetStatus: LogStatusFilter) => {
    setIsLoading(true);
    try {
      const response = await emailSettingsApi.getDeliveryLogs({
        page: targetPage,
        limit: 8,
        status: targetStatus,
      });
      setData(response);
    } catch {
      toast.error(EMAIL_DELIVERY_LOGS_TEXTS.LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs(page, statusFilter);
  }, [loadLogs, page, statusFilter, refreshSignal]);

  const handleStatusChange = (nextStatus: LogStatusFilter) => {
    setPage(1);
    setStatusFilter(nextStatus);
  };

  const handleRefresh = () => {
    loadLogs(page, statusFilter);
  };

  const handlePrevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const handleNextPage = () => {
    if (data && page < data.totalPages) setPage((prev) => prev + 1);
  };

  return {
    data,
    page,
    statusFilter,
    isLoading,
    handleStatusChange,
    handleRefresh,
    handlePrevPage,
    handleNextPage,
  };
};
