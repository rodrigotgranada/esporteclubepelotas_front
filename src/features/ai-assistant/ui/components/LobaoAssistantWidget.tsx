'use client';

import React from 'react';
import { Bot, Send, Sparkles, Trash2, X, ShieldAlert, AlertTriangle, Wrench } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  IconButton,
  Badge,
  Textarea,
  Form,
  Spinner,
} from '@/shared/ui/components';
import { AI_ASSISTANT_TEXTS } from '../../constants/ai-assistant.constants';
import { useLobaoAssistantWidget } from '../../hooks/useLobaoAssistantWidget';

export function LobaoAssistantWidget() {
  const {
    isHiddenRoute,
    isOpen,
    inputValue,
    setInputValue,
    isSending,
    messages,
    messagesEndRef,
    toggleOpen,
    closeWidget,
    handleClearChat,
    handleFormSubmit,
    handleKeyDown,
    handleQuickPrompt,
  } = useLobaoAssistantWidget();

  if (isHiddenRoute) {
    return null;
  }

  return (
    <LayoutContainer className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <LayoutContainer className="w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[80vh] rounded-2xl border border-primary/40 bg-surface shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <LayoutContainer
            as="header"
            className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-background/95"
          >
            <LayoutContainer className="flex items-center gap-2.5 min-w-0">
              <LayoutContainer className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </LayoutContainer>
              <LayoutContainer className="flex flex-col min-w-0">
                <Title level="h4" className="text-sm font-bold text-text-primary truncate">
                  {AI_ASSISTANT_TEXTS.HEADER_TITLE}
                </Title>
                <Text className="text-[11px] text-text-secondary truncate">
                  {AI_ASSISTANT_TEXTS.HEADER_SUBTITLE}
                </Text>
              </LayoutContainer>
            </LayoutContainer>

            <LayoutContainer className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearChat}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                className="px-2 py-1 text-xs"
              >
                <Text as="span">{AI_ASSISTANT_TEXTS.CLEAR_BUTTON}</Text>
              </Button>
              <IconButton
                type="button"
                icon={<X className="w-4 h-4" />}
                variant="ghost"
                size="sm"
                onClick={closeWidget}
                aria-label={AI_ASSISTANT_TEXTS.CLOSE_ARIA}
              />
            </LayoutContainer>
          </LayoutContainer>

          {/* Messages */}
          <LayoutContainer className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-background/40">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <LayoutContainer
                  key={msg.id}
                  className={`flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <LayoutContainer
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border ${
                      isUser
                        ? 'bg-primary text-button-primary-text border-primary font-medium'
                        : 'bg-surface text-text-primary border-border'
                    }`}
                  >
                    <Text className="whitespace-pre-wrap break-words text-inherit">
                      {msg.content}
                    </Text>
                  </LayoutContainer>

                  {!isUser && msg.meta && (
                    <LayoutContainer className="flex flex-wrap items-center gap-1 max-w-[92%]">
                      {msg.meta.toolUsed && (
                        <Badge variant="primary" size="sm" className="normal-case">
                          <Wrench className="w-3 h-3" />
                          {AI_ASSISTANT_TEXTS.BADGE_TOOL} {msg.meta.toolUsed}
                        </Badge>
                      )}
                      {msg.meta.guardrailBlocked && (
                        <Badge variant="danger" size="sm" className="normal-case">
                          <ShieldAlert className="w-3 h-3" />
                          {AI_ASSISTANT_TEXTS.BADGE_GUARDRAIL} {msg.meta.guardrailReason}
                        </Badge>
                      )}
                      {msg.meta.fallbackUsed && (
                        <Badge variant="warning" size="sm" className="normal-case">
                          <AlertTriangle className="w-3 h-3" />
                          {AI_ASSISTANT_TEXTS.BADGE_FALLBACK}
                        </Badge>
                      )}
                      {typeof msg.meta.groundednessScore === 'number' && !msg.meta.guardrailBlocked && (
                        <Badge variant="success" size="sm" className="normal-case">
                          {AI_ASSISTANT_TEXTS.BADGE_GROUNDEDNESS}{' '}
                          {Math.round(msg.meta.groundednessScore * 100)}%
                        </Badge>
                      )}
                      <Badge variant="default" size="sm" className="normal-case">
                        {AI_ASSISTANT_TEXTS.BADGE_LATENCY} {msg.meta.latencyMs}ms
                      </Badge>
                    </LayoutContainer>
                  )}
                </LayoutContainer>
              );
            })}

            {isSending && (
              <LayoutContainer className="flex items-center gap-2 text-xs text-text-secondary px-2 py-1">
                <Spinner size={14} className="text-primary" />
                <Text as="span">{AI_ASSISTANT_TEXTS.SENDING_STATUS}</Text>
              </LayoutContainer>
            )}

            <LayoutContainer ref={messagesEndRef} />
          </LayoutContainer>

          {/* Quick prompts */}
          <LayoutContainer className="px-3 py-2 border-t border-border/60 bg-surface/90 flex flex-col gap-1.5">
            <Text className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
              {AI_ASSISTANT_TEXTS.QUICK_PROMPTS_LABEL}
            </Text>
            <LayoutContainer className="flex flex-wrap gap-1.5">
              {AI_ASSISTANT_TEXTS.QUICK_PROMPTS.map((item) => (
                <Button
                  key={item}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSending}
                  onClick={() => handleQuickPrompt(item)}
                  className="px-2 py-1 text-[11px] rounded-lg border-border/80"
                >
                  <Text as="span" className="truncate max-w-[165px]">
                    {item}
                  </Text>
                </Button>
              ))}
            </LayoutContainer>
          </LayoutContainer>

          {/* Input Form */}
          <Form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-border bg-background/95 flex flex-col gap-2"
          >
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={AI_ASSISTANT_TEXTS.MAX_CHARS}
              rows={2}
              disabled={isSending}
              placeholder={AI_ASSISTANT_TEXTS.INPUT_PLACEHOLDER}
              className="text-xs resize-none"
            />
            <LayoutContainer className="flex items-center justify-between gap-2">
              <Text className="text-[10px] text-text-secondary">
                {inputValue.length}/{AI_ASSISTANT_TEXTS.MAX_CHARS}
              </Text>
              <Button
                type="submit"
                size="sm"
                isLoading={isSending}
                disabled={isSending || !inputValue.trim()}
                rightIcon={<Send className="w-3.5 h-3.5" />}
                className="px-3 py-1.5 text-xs"
              >
                <Text as="span">{AI_ASSISTANT_TEXTS.SEND_BUTTON}</Text>
              </Button>
            </LayoutContainer>
          </Form>
        </LayoutContainer>
      )}

      {/* Launcher */}
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={toggleOpen}
        aria-label={AI_ASSISTANT_TEXTS.LAUNCHER_ARIA}
        leftIcon={<Sparkles className="w-4 h-4" />}
        className="rounded-full px-4 py-3 shadow-xl border border-primary/30"
      >
        <Text as="span" className="text-xs sm:text-sm font-bold">
          {AI_ASSISTANT_TEXTS.LAUNCHER_LABEL}
        </Text>
      </Button>
    </LayoutContainer>
  );
}
