'use client';

import React from 'react';
import { Bot, Send, Sparkles, Trash2, X, ChevronUp, ChevronDown } from 'lucide-react';
import {
  LayoutContainer,
  Title,
  Text,
  Button,
  IconButton,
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
    showSuggestions,
    inputValue,
    setInputValue,
    isSending,
    messages,
    messagesEndRef,
    toggleOpen,
    closeWidget,
    toggleSuggestions,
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
        <LayoutContainer className="w-[calc(100vw-2rem)] sm:w-[400px] h-[560px] max-h-[82vh] rounded-2xl border border-primary/40 bg-surface shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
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
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <LayoutContainer
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed border ${
                      isUser
                        ? 'bg-primary text-button-primary-text border-primary font-medium rounded-br-sm'
                        : 'bg-surface text-text-primary border-border rounded-bl-sm'
                    }`}
                  >
                    <Text className="whitespace-pre-wrap break-words text-inherit">
                      {msg.content}
                    </Text>
                  </LayoutContainer>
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

          {/* Collapsible Quick Prompts */}
          <LayoutContainer className="px-3 py-2 border-t border-border/60 bg-surface/95 flex flex-col gap-2">
            <LayoutContainer className="flex items-center justify-between gap-2">
              <Text className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                {AI_ASSISTANT_TEXTS.QUICK_PROMPTS_LABEL}
              </Text>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleSuggestions}
                rightIcon={
                  showSuggestions ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )
                }
                className="px-1.5 py-0.5 text-[11px] text-text-secondary hover:text-primary"
              >
                <Text as="span">
                  {showSuggestions
                    ? AI_ASSISTANT_TEXTS.QUICK_PROMPTS_TOGGLE_HIDE
                    : AI_ASSISTANT_TEXTS.QUICK_PROMPTS_TOGGLE_SHOW}
                </Text>
              </Button>
            </LayoutContainer>

            {showSuggestions && (
              <LayoutContainer className="flex flex-wrap gap-1.5">
                {AI_ASSISTANT_TEXTS.QUICK_PROMPTS.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSending}
                    onClick={() => handleQuickPrompt(item)}
                    className="px-2.5 py-1 text-[11px] rounded-lg border-border/80 text-left"
                  >
                    <Text as="span">{item}</Text>
                  </Button>
                ))}
              </LayoutContainer>
            )}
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
