'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { matchesService } from '@/features/matches/services/matches.service';
import type { Match } from '@/features/matches/types/matches.types';
import type { AiChatResponse } from '@/features/ai-assistant';
import { adminNewsService, type NewsCategoryData } from '../services/admin-news.service';
import {
  adminAiService,
  type AiMetricsSummary,
  type AiPendingActionItem,
  type AiPendingActionStatus,
  type AiProviderType,
  type DailyAiMetricPoint,
} from '../services/admin-ai.service';
import { ADMIN_AI_TEXTS } from '../constants/admin-ai.constants';

export type FinOpsChartMode = 'tokens' | 'cost';

export function useAdminAiAssistant() {
  const { user } = useAuthStore();
  const userRole = (user?.role?.name || user?.role || '').toString().toUpperCase();
  const isOwner = userRole === 'OWNER';
  const canViewMetrics = isOwner || userRole === 'ADMIN';

  const settingAssistantEnabled = useSettingsStore((s) => s.settings?.aiAssistantEnabled ?? true);
  const updateSettingsStore = useSettingsStore((s) => s.updateSettings);

  const [metrics, setMetrics] = useState<AiMetricsSummary | null>(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(canViewMetrics);
  const [chartDays, setChartDays] = useState<number>(14);
  const [chartMode, setChartMode] = useState<FinOpsChartMode>('tokens');
  const [selectedDay, setSelectedDay] = useState<DailyAiMetricPoint | null>(null);
  const [isTogglingAssistant, setIsTogglingAssistant] = useState(false);
  const [isSwitchingProvider, setIsSwitchingProvider] = useState(false);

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

  const loadMetrics = useCallback(
    async (daysToFetch = chartDays) => {
      if (!canViewMetrics) {
        setIsLoadingMetrics(false);
        return;
      }
      try {
        setIsLoadingMetrics(true);
        const summary = await adminAiService.getMetricsSummary(daysToFetch);
        setMetrics(summary);
        updateSettingsStore({ aiAssistantEnabled: summary.assistantEnabled });
        if (summary.dailySeries && summary.dailySeries.length > 0) {
          setSelectedDay((prev) => {
            if (prev) {
              const updatedMatch = summary.dailySeries.find((d) => d.date === prev.date);
              if (updatedMatch) return updatedMatch;
            }
            return summary.dailySeries[summary.dailySeries.length - 1];
          });
        }
      } catch (err) {
        console.error('Failed to load AI metrics', err);
      } finally {
        setIsLoadingMetrics(false);
      }
    },
    [canViewMetrics, chartDays, updateSettingsStore],
  );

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
    void loadMetrics(chartDays);
  }, [loadMetrics, chartDays]);

  useEffect(() => {
    void loadReferences();
  }, [loadReferences]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([loadMetrics(chartDays), loadQueue()]);
  }, [loadMetrics, loadQueue, chartDays]);

  const handleToggleAssistant = useCallback(
    async (nextEnabled: boolean) => {
      if (!isOwner || inFlightRef.current) return;
      inFlightRef.current = true;
      setIsTogglingAssistant(true);
      try {
        const res = await adminAiService.toggleAssistant(nextEnabled);
        updateSettingsStore({ aiAssistantEnabled: res.enabled });
        setMetrics((prev) => (prev ? { ...prev, assistantEnabled: res.enabled } : prev));
        toast.success(res.enabled ? ADMIN_AI_TEXTS.TOAST_TOGGLE_ON : ADMIN_AI_TEXTS.TOAST_TOGGLE_OFF);
      } catch (err: unknown) {
        const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
        toast.error(
          apiErr?.response?.data?.detail ||
            apiErr?.response?.data?.message ||
            ADMIN_AI_TEXTS.TOAST_TOGGLE_ERROR,
        );
      } finally {
        inFlightRef.current = false;
        setIsTogglingAssistant(false);
      }
    },
    [isOwner, updateSettingsStore],
  );

  const handleChartDaysChange = useCallback((daysStr: string) => {
    const parsed = Number(daysStr) || 14;
    setChartDays(parsed);
  }, []);

  const handleSwitchProvider = useCallback(
    async (rawProvider: string) => {
      if (!isOwner || inFlightRef.current) return;
      const nextProvider = rawProvider as AiProviderType;
      inFlightRef.current = true;
      setIsSwitchingProvider(true);
      try {
        const res = await adminAiService.switchProvider(nextProvider);
        setMetrics((prev) =>
          prev
            ? {
                ...prev,
                activeProvider: res.activeProvider,
                activeModel: res.activeModel,
                geminiConfigured: res.geminiConfigured,
                groqConfigured: res.groqConfigured,
                circuitBreakerState: 'CLOSED',
              }
            : prev,
        );
        toast.success(ADMIN_AI_TEXTS.TOAST_PROVIDER_UPDATED(res.activeProvider));
        await loadMetrics(chartDays);
      } catch (err: unknown) {
        const apiErr = err as { response?: { data?: { detail?: string; message?: string } } };
        toast.error(
          apiErr?.response?.data?.detail ||
            apiErr?.response?.data?.message ||
            ADMIN_AI_TEXTS.TOAST_PROVIDER_ERROR,
        );
      } finally {
        inFlightRef.current = false;
        setIsSwitchingProvider(false);
      }
    },
    [isOwner, loadMetrics, chartDays],
  );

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
      await Promise.all([loadMetrics(chartDays), loadQueue()]);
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
  }, [selectedMatchId, selectedCategoryId, selectedTone, loadMetrics, loadQueue, chartDays]);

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

  const assistantEnabled = metrics?.assistantEnabled ?? settingAssistantEnabled;
  const activeProvider = metrics?.activeProvider ?? 'MOCK';

  return {
    isOwner,
    assistantEnabled,
    activeProvider,
    isTogglingAssistant,
    handleToggleAssistant,
    isSwitchingProvider,
    handleSwitchProvider,
    canViewMetrics,
    metrics,
    isLoadingMetrics,
    chartDays,
    handleChartDaysChange,
    chartMode,
    setChartMode,
    selectedDay,
    setSelectedDay,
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
