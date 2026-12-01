'use client';

import React from 'react';
import { Bot, Power, RefreshCw, Sparkles } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  Select,
  Option,
  Badge,
  Switch,
} from '@/shared/ui/components';
import { ADMIN_AI_TEXTS } from '../../../constants/admin-ai.constants';
import { useAdminAiAssistant } from '../../../hooks/useAdminAiAssistant';
import { AiMetricsOverviewGrid } from '../../components/ai/AiMetricsOverviewGrid';
import { AiFinOpsChart } from '../../components/ai/AiFinOpsChart';
import { AiPendingActionsTable } from '../../components/ai/AiPendingActionsTable';
import { AiActionReviewModal } from '../../components/ai/AiActionReviewModal';

export const AdminAiAssistantFeature: React.FC = () => {
  const {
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
  } = useAdminAiAssistant();

  return (
    <LayoutContainer className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <LayoutContainer className="flex items-center gap-3">
          <LayoutContainer className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
            <Bot className="w-6 h-6" />
          </LayoutContainer>
          <LayoutContainer className="flex flex-col">
            <Title level="h1" className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
              {ADMIN_AI_TEXTS.PAGE_TITLE}
            </Title>
            <Text className="text-xs sm:text-sm text-text-secondary mt-0.5">
              {ADMIN_AI_TEXTS.PAGE_SUBTITLE}
            </Text>
          </LayoutContainer>
        </LayoutContainer>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefreshAll}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          <Text as="span">{ADMIN_AI_TEXTS.REFRESH_BUTTON}</Text>
        </Button>
      </LayoutContainer>

      {/* OWNER Global Kill Switch & Provider Selector */}
      <LayoutContainer className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-4">
        <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <LayoutContainer className="flex items-start gap-3">
            <LayoutContainer
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                assistantEnabled
                  ? 'bg-success/10 text-success border-success/20'
                  : 'bg-error/10 text-error border-error/20'
              }`}
            >
              <Power className="w-5 h-5" />
            </LayoutContainer>
            <LayoutContainer className="flex flex-col gap-1">
              <LayoutContainer className="flex flex-wrap items-center gap-2">
                <Title level="h3" className="text-base font-bold text-text-primary">
                  {ADMIN_AI_TEXTS.KILL_SWITCH_TITLE}
                </Title>
                <Badge variant={assistantEnabled ? 'success' : 'danger'} size="sm">
                  {assistantEnabled
                    ? ADMIN_AI_TEXTS.KILL_SWITCH_BADGE_ON
                    : ADMIN_AI_TEXTS.KILL_SWITCH_BADGE_OFF}
                </Badge>
              </LayoutContainer>
              <Text className="text-xs text-text-secondary">
                {assistantEnabled
                  ? ADMIN_AI_TEXTS.KILL_SWITCH_DESC_ON
                  : ADMIN_AI_TEXTS.KILL_SWITCH_DESC_OFF}
              </Text>
            </LayoutContainer>
          </LayoutContainer>

          {isOwner && (
            <Switch
              checked={assistantEnabled}
              onChange={handleToggleAssistant}
              disabled={isTogglingAssistant}
              label={ADMIN_AI_TEXTS.KILL_SWITCH_LABEL}
            />
          )}
        </LayoutContainer>

        {canViewMetrics && metrics && (
          <LayoutContainer className="pt-4 border-t border-border/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <LayoutContainer className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm" className="normal-case">
                {`${ADMIN_AI_TEXTS.PROVIDER_MODEL_LABEL} ${metrics.activeModel}`}
              </Badge>
              <Badge variant={metrics.groqConfigured ? 'success' : 'warning'} size="sm" className="normal-case">
                {`${ADMIN_AI_TEXTS.PROVIDER_GROQ_STATUS} ${
                  metrics.groqConfigured ? ADMIN_AI_TEXTS.PROVIDER_KEY_READY : ADMIN_AI_TEXTS.PROVIDER_KEY_MISSING
                }`}
              </Badge>
              <Badge variant={metrics.geminiConfigured ? 'success' : 'warning'} size="sm" className="normal-case">
                {`${ADMIN_AI_TEXTS.PROVIDER_GEMINI_STATUS} ${
                  metrics.geminiConfigured ? ADMIN_AI_TEXTS.PROVIDER_KEY_READY : ADMIN_AI_TEXTS.PROVIDER_KEY_MISSING
                }`}
              </Badge>
            </LayoutContainer>

            {isOwner && (
              <LayoutContainer className="flex flex-col sm:flex-row sm:items-center gap-2">
                <Text className="text-xs font-medium text-text-secondary shrink-0">
                  {ADMIN_AI_TEXTS.PROVIDER_SELECTOR_LABEL}
                </Text>
                <LayoutContainer className="w-full sm:w-72">
                  <Select
                    value={activeProvider}
                    onChange={(e) => handleSwitchProvider(e.target.value)}
                    disabled={isSwitchingProvider}
                  >
                    {ADMIN_AI_TEXTS.PROVIDER_OPTIONS.map((opt) => (
                      <Option key={opt.value} value={opt.value}>
                        {opt.label}
                      </Option>
                    ))}
                  </Select>
                </LayoutContainer>
              </LayoutContainer>
            )}
          </LayoutContainer>
        )}
      </LayoutContainer>

      {/* FinOps & Observability Metrics + Daily Chart (OWNER/ADMIN) */}
      {canViewMetrics && (
        <>
          <AiMetricsOverviewGrid metrics={metrics} isLoading={isLoadingMetrics} />
          <AiFinOpsChart
            dailySeries={metrics?.dailySeries || []}
            isLoading={isLoadingMetrics}
            days={chartDays}
            onDaysChange={handleChartDaysChange}
            mode={chartMode}
            onModeChange={setChartMode}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
          />
        </>
      )}

      {/* Copilot Post-Match Generator */}
      <LayoutContainer className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-4">
        <LayoutContainer className="flex flex-col gap-0.5">
          <Title level="h3" className="text-base font-bold text-text-primary">
            {ADMIN_AI_TEXTS.SECTION_COPILOT_TITLE}
          </Title>
          <Text className="text-xs text-text-secondary">
            {ADMIN_AI_TEXTS.SECTION_COPILOT_SUBTITLE}
          </Text>
        </LayoutContainer>

        <LayoutContainer className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <LayoutContainer className="flex flex-col gap-1">
            <Text className="text-xs font-medium text-text-secondary">
              {ADMIN_AI_TEXTS.LABEL_MATCH}
            </Text>
            <Select
              value={selectedMatchId}
              onChange={(e) => setSelectedMatchId(e.target.value)}
              disabled={isGenerating}
            >
              <Option value="">{ADMIN_AI_TEXTS.PLACEHOLDER_MATCH}</Option>
              {matches.map((match) => (
                <Option key={match.id} value={match.id}>
                  {`Pelotas x ${match.opponentName} (${match.status})`}
                </Option>
              ))}
            </Select>
          </LayoutContainer>

          <LayoutContainer className="flex flex-col gap-1">
            <Text className="text-xs font-medium text-text-secondary">
              {ADMIN_AI_TEXTS.LABEL_CATEGORY}
            </Text>
            <Select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              disabled={isGenerating}
            >
              <Option value="">{ADMIN_AI_TEXTS.PLACEHOLDER_CATEGORY}</Option>
              {categories.map((cat) => (
                <Option key={cat.id || cat._id} value={cat.id || cat._id}>
                  {cat.name}
                </Option>
              ))}
            </Select>
          </LayoutContainer>

          <LayoutContainer className="flex flex-col gap-1">
            <Text className="text-xs font-medium text-text-secondary">
              {ADMIN_AI_TEXTS.LABEL_TONE}
            </Text>
            <Select
              value={selectedTone}
              onChange={(e) => setSelectedTone(e.target.value)}
              disabled={isGenerating}
            >
              {ADMIN_AI_TEXTS.TONES.map((tone) => (
                <Option key={tone.value} value={tone.value}>
                  {tone.label}
                </Option>
              ))}
            </Select>
          </LayoutContainer>
        </LayoutContainer>

        <LayoutContainer className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isGenerating}
            disabled={isGenerating || !selectedMatchId}
            onClick={handleGeneratePostMatchDraft}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            <Text as="span">
              {isGenerating ? ADMIN_AI_TEXTS.GENERATING_BUTTON : ADMIN_AI_TEXTS.GENERATE_BUTTON}
            </Text>
          </Button>

          {lastCopilotResponse && (
            <LayoutContainer className="flex flex-wrap items-center gap-2">
              <Text className="text-xs text-text-secondary">
                {ADMIN_AI_TEXTS.LAST_COPILOT_RESULT}
              </Text>
              {lastCopilotResponse.toolUsed && (
                <Badge variant="primary" size="sm" className="normal-case">
                  {lastCopilotResponse.toolUsed}
                </Badge>
              )}
              <Badge variant="default" size="sm" className="normal-case">
                {`${lastCopilotResponse.latencyMs}ms`}
              </Badge>
            </LayoutContainer>
          )}
        </LayoutContainer>
      </LayoutContainer>

      {/* Human-in-the-Loop Queue */}
      <LayoutContainer className="flex flex-col gap-3">
        <LayoutContainer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Title level="h3" className="text-base font-bold text-text-primary">
            {ADMIN_AI_TEXTS.SECTION_QUEUE_TITLE}
          </Title>
          <LayoutContainer className="w-full sm:w-64">
            <Select value={statusFilter} onChange={(e) => handleStatusFilterChange(e.target.value)}>
              <Option value="">{ADMIN_AI_TEXTS.FILTER_STATUS_ALL}</Option>
              <Option value="AGUARDANDO_APROVACAO">
                {ADMIN_AI_TEXTS.STATUS_LABELS.AGUARDANDO_APROVACAO}
              </Option>
              <Option value="APROVADO">{ADMIN_AI_TEXTS.STATUS_LABELS.APROVADO}</Option>
              <Option value="REJEITADO">{ADMIN_AI_TEXTS.STATUS_LABELS.REJEITADO}</Option>
            </Select>
          </LayoutContainer>
        </LayoutContainer>

        <AiPendingActionsTable
          actions={actions}
          isLoading={isLoadingQueue}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          onReview={openReviewModal}
        />
      </LayoutContainer>

      <AiActionReviewModal
        action={reviewAction}
        categories={categories}
        categoryId={reviewCategoryId}
        onCategoryChange={setReviewCategoryId}
        notes={reviewNotes}
        onNotesChange={setReviewNotes}
        isReviewing={isReviewing}
        onApprove={handleApproveAction}
        onReject={handleRejectAction}
        onClose={closeReviewModal}
      />
    </LayoutContainer>
  );
};
