'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  adminWorkflowsService,
  type WorkflowExecutionItem,
  type WorkflowExecutionStatus,
} from '../services/admin-workflows.service';
import { ADMIN_WORKFLOWS_TEXTS } from '../constants/admin-workflows.constants';

export function useAdminWorkflows() {
  const [executions, setExecutions] = useState<WorkflowExecutionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState<WorkflowExecutionStatus | ''>('');
  const [workflowTypeFilter, setWorkflowTypeFilter] = useState('');

  // Inspection Modal
  const [selectedExecution, setSelectedExecution] = useState<WorkflowExecutionItem | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Reprocess Confirm Modal
  const [reprocessTarget, setReprocessTarget] = useState<WorkflowExecutionItem | null>(null);
  const [isReprocessing, setIsReprocessing] = useState(false);

  const inFlightRef = useRef(false);

  const loadExecutions = useCallback(async () => {
    try {
      setIsLoading(true);
      const res =
        statusFilter === 'DEAD_LETTER'
          ? await adminWorkflowsService.listDeadLetter({
              workflowType: workflowTypeFilter.trim() || undefined,
              page,
              limit: 15,
            })
          : await adminWorkflowsService.listExecutions({
              status: statusFilter,
              workflowType: workflowTypeFilter.trim() || undefined,
              page,
              limit: 15,
            });
      setExecutions(res.data || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error('Failed to load workflows', err);
      toast.error(ADMIN_WORKFLOWS_TEXTS.TOAST_LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, workflowTypeFilter, page]);

  useEffect(() => {
    void loadExecutions();
  }, [loadExecutions]);

  const handleStatusChange = useCallback((value: string) => {
    setStatusFilter(value as WorkflowExecutionStatus | '');
    setPage(1);
  }, []);

  const handleTypeChange = useCallback((value: string) => {
    setWorkflowTypeFilter(value);
    setPage(1);
  }, []);

  const handleOpenDetails = useCallback(async (item: WorkflowExecutionItem) => {
    setSelectedExecution(item);
    setIsLoadingDetails(true);
    try {
      const fullDetails = await adminWorkflowsService.getExecution(item.id);
      setSelectedExecution(fullDetails);
    } catch (err) {
      console.error('Failed to inspect workflow', err);
      toast.error(ADMIN_WORKFLOWS_TEXTS.TOAST_DETAILS_ERROR);
    } finally {
      setIsLoadingDetails(false);
    }
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedExecution(null);
  }, []);

  const handleRequestReprocess = useCallback((item: WorkflowExecutionItem) => {
    setReprocessTarget(item);
  }, []);

  const handleCancelReprocess = useCallback(() => {
    if (isReprocessing) return;
    setReprocessTarget(null);
  }, [isReprocessing]);

  const handleConfirmReprocess = useCallback(async () => {
    if (!reprocessTarget || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsReprocessing(true);
    try {
      await adminWorkflowsService.reprocessExecution(reprocessTarget.id, true);
      toast.success(ADMIN_WORKFLOWS_TEXTS.TOAST_REPROCESS_SUCCESS);
      setReprocessTarget(null);
      await loadExecutions();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
      toast.error(
        apiErr?.response?.data?.detail ||
          apiErr?.response?.data?.message ||
          ADMIN_WORKFLOWS_TEXTS.TOAST_REPROCESS_ERROR,
      );
    } finally {
      inFlightRef.current = false;
      setIsReprocessing(false);
    }
  }, [reprocessTarget, loadExecutions]);

  return {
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
  };
}
