'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { matchesService } from '@/features/matches/services/matches.service';
import type { Match } from '@/features/matches/types/matches.types';
import type { AiChatResponse } from '@/features/ai-assistant';
import { adminNewsService, type NewsCategoryData } from '../services/admin-news.service';
import {
  adminAiService,
  type AiMetricsSummary,
  type AiPendingActionItem,
  type AiPendingActionStatus,
} from '../services/admin-ai.service';
import { ADMIN_AI_TEXTS } from '../constants/admin-ai.constants';

export function useAdminAiAssistant() {
  const { user } = useAuthStore();
  const userRole = (user?.role?.name || user?.role || '').toString().toUpperCase();
  const canViewMetrics = userRole === 'OWNER' || userRole === 'ADMIN';

  const [metrics, setMetrics] = useState<AiMetricsSummary | null>(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(canViewMetrics);

  const [actions, setActions] = useState<AiPendingActionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<AiPendingActionStatus | ''>('AGUARDANDO_APROVACAO');
  const [isLoadingQueue, setIsLoadingQueue] = useState(true);

  const [matches, setMatches] = useState<Match[]>([]);
  const [categories, setCategories] = useState<NewsCategoryData[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedTone, setSelectedTone] = useState('INSTITUCIONAL');
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastCopilotResponse, setLastCopilotResponse] = useState<AiChatResponse | null>(null);

  // Review Modal
  const [reviewAction, setReviewAction] = useState<AiPendingActionItem | null>(null);
  const [reviewCategoryId, setReviewCategoryId] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  const inFlightRef = useRef(false);

  const loadMetrics = useCallback(async () => {
    if (!canViewMetrics) {
      setIsLoadingMetrics(false);
      return;
    }
    try {
      setIsLoadingMetrics(true);
      const summary = await adminAiService.getMetricsSummary();
      setMetrics(summary);
    } catch (err) {
      console.error('Failed to load AI metrics', err);
    } finally {
      setIsLoadingMetrics(false);
    }
  }, [canViewMetrics]);

  const loadQueue = useCallback(async () => {
    try {
      setIsLoadingQueue(true);
      const res = await adminAiService.listActions({
        status: statusFilter,
        page,
        limit: 10,
      });
      setActions(res.data || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error('Failed to load AI pending actions', err);
      toast.error(ADMIN_AI_TEXTS.TOAST_LOAD_ERROR);
    } finally {
      setIsLoadingQueue(false);
    }
  }, [statusFilter, page]);

  const loadReferences = useCallback(async () => {
    try {
      const [matchesData, categoriesData] = await Promise.all([
        matchesService.adminGetMatches(),
        adminNewsService.getCategories(),
      ]);
      setMatches(matchesData || []);
      setCategories(categoriesData || []);
    } catch (err) {
      console.error('Failed to load matches/categories for AI copilot', err);
    }
  }, []);

  useEffect(() => {
    void loadMetrics();
    void loadReferences();
  }, [loadMetrics, loadReferences]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadMetrics(), loadQueue()]);
  }, [loadMetrics, loadQueue]);

  const handleStatusFilterChange = useCallback((nextStatus: string) => {
    setStatusFilter(nextStatus as AiPendingActionStatus | '');
    setPage(1);
  }, []);

  const handleGeneratePostMatchDraft = useCallback(async () => {
    if (!selectedMatchId) {
      toast.error(ADMIN_AI_TEXTS.TOAST_SELECT_MATCH);
      return;
    }
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    setIsGenerating(true);
    try {
      const res = await adminAiService.requestPostMatchDraft({
        matchId: selectedMatchId,
        categoryId: selectedCategoryId || undefined,
        tone: selectedTone,
      });
      setLastCopilotResponse(res);
      toast.success(ADMIN_AI_TEXTS.TOAST_DRAFT_CREATED);
      setStatusFilter('AGUARDANDO_APROVACAO');
      setPage(1);
      await Promise.all([loadMetrics(), loadQueue()]);
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
      toast.error(
        apiErr?.response?.data?.detail ||
          apiErr?.response?.data?.message ||
          ADMIN_AI_TEXTS.TOAST_DRAFT_ERROR,
      );
    } finally {
      inFlightRef.current = false;
      setIsGenerating(false);
    }
  }, [selectedMatchId, selectedCategoryId, selectedTone, loadMetrics, loadQueue]);

  const openReviewModal = useCallback((item: AiPendingActionItem) => {
    setReviewAction(item);
    setReviewCategoryId(item.categoryId || '');
    setReviewNotes('');
  }, []);

  const closeReviewModal = useCallback(() => {
    if (isReviewing) return;
    setReviewAction(null);
    setReviewCategoryId('');
    setReviewNotes('');
  }, [isReviewing]);

  const handleApproveAction = useCallback(async () => {
    if (!reviewAction || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsReviewing(true);
    try {
      await adminAiService.approveAction(reviewAction.id, {
        categoryId: reviewCategoryId || undefined,
        notes: reviewNotes.trim() || undefined,
      });
      toast.success(ADMIN_AI_TEXTS.TOAST_APPROVE_SUCCESS);
      setReviewAction(null);
      await loadQueue();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
      toast.error(
        apiErr?.response?.data?.detail ||
          apiErr?.response?.data?.message ||
          ADMIN_AI_TEXTS.TOAST_REVIEW_ERROR,
      );
    } finally {
      inFlightRef.current = false;
      setIsReviewing(false);
    }
  }, [reviewAction, reviewCategoryId, reviewNotes, loadQueue]);

  const handleRejectAction = useCallback(async () => {
    if (!reviewAction || inFlightRef.current) return;
    inFlightRef.current = true;
    setIsReviewing(true);
    try {
      await adminAiService.rejectAction(reviewAction.id, {
        notes: reviewNotes.trim() || undefined,
      });
      toast.success(ADMIN_AI_TEXTS.TOAST_REJECT_SUCCESS);
      setReviewAction(null);
      await loadQueue();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
      toast.error(
        apiErr?.response?.data?.detail ||
          apiErr?.response?.data?.message ||
          ADMIN_AI_TEXTS.TOAST_REVIEW_ERROR,
      );
    } finally {
      inFlightRef.current = false;
      setIsReviewing(false);
    }
  }, [reviewAction, reviewNotes, loadQueue]);

  return {
    canViewMetrics,
    metrics,
    isLoadingMetrics,
    actions,
    total,
    page,
    setPage,
    totalPages,
    statusFilter,
    handleStatusFilterChange,
    isLoadingQueue,
    matches,
    categories,
    selectedMatchId,
    setSelectedMatchId,
    selectedCategoryId,
    setSelectedCategoryId,
    selectedTone,
    setSelectedTone,
    isGenerating,
    lastCopilotResponse,
    handleGeneratePostMatchDraft,
    handleRefreshAll,
    reviewAction,
    reviewCategoryId,
    setReviewCategoryId,
    reviewNotes,
    setReviewNotes,
    isReviewing,
    openReviewModal,
    closeReviewModal,
    handleApproveAction,
    handleRejectAction,
  };
}
