'use client';

import { useState, useCallback, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { aiAssistantService, AiChatResponse } from '../services/ai-assistant.service';
import { AI_ASSISTANT_TEXTS } from '../constants/ai-assistant.constants';

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  meta?: Omit<AiChatResponse, 'answer'>;
}

const createInitialMessages = (): ChatMessageItem[] => [
  {
    id: 'welcome-lobao',
    role: 'assistant',
    content: AI_ASSISTANT_TEXTS.WELCOME_MESSAGE,
    createdAt: new Date().toISOString(),
  },
];

export function useLobaoAssistantWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>(createInitialMessages);
  const messagesEndRef = useRef<HTMLElement | null>(null);
  const inFlightRef = useRef(false);

  const isHiddenRoute = AI_ASSISTANT_TEXTS.HIDDEN_ROUTE_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix),
  );

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const closeWidget = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleClearChat = useCallback(() => {
    setMessages(createInitialMessages());
    setInputValue('');
  }, []);

  const submitPrompt = useCallback(async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || inFlightRef.current) return;

    inFlightRef.current = true;
    setIsSending(true);
    setInputValue('');

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await aiAssistantService.sendMessage(trimmed);
      const assistantMsg: ChatMessageItem = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: res.answer,
        createdAt: new Date().toISOString(),
        meta: {
          traceId: res.traceId,
          toolUsed: res.toolUsed,
          toolExecutionSuccess: res.toolExecutionSuccess,
          guardrailBlocked: res.guardrailBlocked,
          guardrailReason: res.guardrailReason,
          fallbackUsed: res.fallbackUsed,
          groundednessScore: res.groundednessScore,
          promptVersion: res.promptVersion,
          modelName: res.modelName,
          latencyMs: res.latencyMs,
          toolData: res.toolData,
        },
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const apiErr = err as { response?: { status?: number; data?: { detail?: string; message?: string } } };
      const statusCode = apiErr?.response?.status;
      const msg =
        statusCode === 429
          ? AI_ASSISTANT_TEXTS.RATE_LIMIT_ERROR
          : apiErr?.response?.data?.detail ||
            apiErr?.response?.data?.message ||
            AI_ASSISTANT_TEXTS.GENERIC_ERROR;
      toast.error(msg);
      setInputValue(trimmed);
    } finally {
      inFlightRef.current = false;
      setIsSending(false);
    }
  }, []);

  const handleFormSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      await submitPrompt(inputValue);
    },
    [inputValue, submitPrompt],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        void submitPrompt(inputValue);
      }
    },
    [inputValue, submitPrompt],
  );

  const handleQuickPrompt = useCallback(
    async (prompt: string) => {
      await submitPrompt(prompt);
    },
    [submitPrompt],
  );

  return {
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
  };
}
