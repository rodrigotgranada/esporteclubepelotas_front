'use client';

import React from 'react';
import {
  Drawer,
  LayoutContainer,
  Input,
  Textarea,
  Button,
  FormField,
  Switch,
  Spinner,
  IconButton,
  Text,
} from '@/shared/ui/components';
import { Plus, Trash2, Globe, Crown, UserCheck, EyeOff } from 'lucide-react';
import { Poll } from '@/features/poll/types/poll.types';
import { POLL_TEXTS } from '@/features/poll/constants/poll.constants';
import { useAdminPollDrawer } from '@/features/admin/hooks/useAdminPollDrawer';

interface AdminPollDrawerProps {
  poll: Poll | null;
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export function AdminPollDrawer({
  poll,
  isOpen,
  onSuccess,
  onClose,
}: AdminPollDrawerProps) {
  const {
    title,
    setTitle,
    description,
    setDescription,
    onlyMembers,
    handleSelectAudienceMode,
    requireIdentification,
    setRequireIdentification,
    active,
    setActive,
    options,
    handleAddOption,
    handleRemoveOption,
    handleOptionChange,
    isSaving,
    handleSubmit,
  } = useAdminPollDrawer({
    poll,
    isOpen,
    onSuccess,
    onClose,
  });

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        poll
          ? POLL_TEXTS.ADMIN.DRAWER_EDIT_TITLE
          : POLL_TEXTS.ADMIN.DRAWER_CREATE_TITLE
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormField label={POLL_TEXTS.ADMIN.LABEL_TITLE} required>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Quem foi o melhor jogador da partida contra o Grêmio?"
            disabled={isSaving}
          />
        </FormField>

        <FormField label={POLL_TEXTS.ADMIN.LABEL_DESCRIPTION}>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explicação ou regras da votação..."
            rows={3}
            disabled={isSaving}
          />
        </FormField>

        {/* Opções de Voto (Apenas na Criação) */}
        {!poll ? (
          <FormField label={POLL_TEXTS.ADMIN.LABEL_OPTIONS} required>
            <LayoutContainer className="flex flex-col gap-2">
              {options.map((opt, idx) => (
                <LayoutContainer key={idx} className="flex items-center gap-2">
                  <Input
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`${POLL_TEXTS.ADMIN.OPTION_PLACEHOLDER} ${idx + 1}`}
                    disabled={isSaving}
                  />
                  {options.length > 2 && (
                    <IconButton
                      type="button"
                      icon={<Trash2 size={16} />}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label="Remover Opção"
                      className="text-gray-400 hover:text-orange-500"
                    />
                  )}
                </LayoutContainer>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddOption}
                className="mt-1 flex items-center gap-1.5 border-dashed border-gray-700 text-amber-400 hover:border-amber-400 text-xs"
              >
                <Plus size={14} />
                <span>{POLL_TEXTS.ADMIN.ADD_OPTION}</span>
              </Button>
            </LayoutContainer>
          </FormField>
        ) : (
          <LayoutContainer className="p-4 rounded-xl border border-gray-800 bg-[#071126]/50">
            <Text className="text-xs text-gray-400 font-medium mb-2 block">
              {POLL_TEXTS.ADMIN.OPTIONS_SUMMARY_TITLE}
            </Text>
            <LayoutContainer className="flex flex-col gap-1.5">
              {poll.options.map((o) => (
                <LayoutContainer key={o.id} className="flex items-center justify-between text-xs text-gray-300">
                  <Text as="span">• {o.title}</Text>
                  <Text as="span" className="font-bold text-amber-400">
                    {o.votesCount} {POLL_TEXTS.VOTE_PLURAL} ({o.percentage}%)
                  </Text>
                </LayoutContainer>
              ))}
            </LayoutContainer>
          </LayoutContainer>
        )}

        <FormField label={POLL_TEXTS.ADMIN.LABEL_AUDIENCE_MODE}>
          <LayoutContainer className="grid grid-cols-1 gap-2">
            <LayoutContainer
              onClick={() => !isSaving && handleSelectAudienceMode(false)}
              className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                !onlyMembers
                  ? 'border-amber-400 bg-amber-400/10'
                  : 'border-gray-800 bg-[#071126]/40 hover:border-gray-700'
              }`}
            >
              <LayoutContainer className="flex items-center gap-2 text-sm font-semibold text-white">
                <Globe size={15} className={!onlyMembers ? 'text-amber-400' : 'text-gray-400'} />
                <Text as="span">{POLL_TEXTS.ADMIN.OPTION_OPEN_PUBLIC_TITLE}</Text>
              </LayoutContainer>
              <Text className="mt-1 text-xs text-gray-400">
                {POLL_TEXTS.ADMIN.OPTION_OPEN_PUBLIC_DESC}
              </Text>
            </LayoutContainer>

            <LayoutContainer
              onClick={() => !isSaving && handleSelectAudienceMode(true)}
              className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                onlyMembers
                  ? 'border-amber-400 bg-amber-400/10'
                  : 'border-gray-800 bg-[#071126]/40 hover:border-gray-700'
              }`}
            >
              <LayoutContainer className="flex items-center gap-2 text-sm font-semibold text-white">
                <Crown size={15} className={onlyMembers ? 'text-amber-400' : 'text-gray-400'} />
                <Text as="span">{POLL_TEXTS.ADMIN.OPTION_MEMBERS_ONLY_TITLE}</Text>
              </LayoutContainer>
              <Text className="mt-1 text-xs text-gray-400">
                {POLL_TEXTS.ADMIN.OPTION_MEMBERS_ONLY_DESC}
              </Text>
            </LayoutContainer>
          </LayoutContainer>
        </FormField>

        {!onlyMembers && (
          <FormField label={POLL_TEXTS.ADMIN.LABEL_IDENTIFICATION_MODE}>
            <LayoutContainer className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <LayoutContainer
                onClick={() => !isSaving && setRequireIdentification(false)}
                className={`cursor-pointer rounded-xl border p-3 transition-all ${
                  !requireIdentification
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-gray-800 bg-[#071126]/40 hover:border-gray-700'
                }`}
              >
                <LayoutContainer className="flex items-center gap-2 text-xs font-semibold text-white">
                  <EyeOff size={14} className={!requireIdentification ? 'text-emerald-400' : 'text-gray-400'} />
                  <Text as="span">{POLL_TEXTS.ADMIN.OPTION_ALLOW_ANONYMOUS_TITLE}</Text>
                </LayoutContainer>
                <Text className="mt-1 text-[11px] text-gray-400">
                  {POLL_TEXTS.ADMIN.OPTION_ALLOW_ANONYMOUS_DESC}
                </Text>
              </LayoutContainer>

              <LayoutContainer
                onClick={() => !isSaving && setRequireIdentification(true)}
                className={`cursor-pointer rounded-xl border p-3 transition-all ${
                  requireIdentification
                    ? 'border-amber-400 bg-amber-400/10'
                    : 'border-gray-800 bg-[#071126]/40 hover:border-gray-700'
                }`}
              >
                <LayoutContainer className="flex items-center gap-2 text-xs font-semibold text-white">
                  <UserCheck size={14} className={requireIdentification ? 'text-amber-400' : 'text-gray-400'} />
                  <Text as="span">{POLL_TEXTS.ADMIN.OPTION_REQUIRE_ID_TITLE}</Text>
                </LayoutContainer>
                <Text className="mt-1 text-[11px] text-gray-400">
                  {POLL_TEXTS.ADMIN.OPTION_REQUIRE_ID_DESC}
                </Text>
              </LayoutContainer>
            </LayoutContainer>
          </FormField>
        )}

        <LayoutContainer className="flex items-center justify-between border-t border-gray-800 pt-4">
          <Text as="span" className="text-sm font-medium text-gray-200">
            {POLL_TEXTS.ADMIN.LABEL_ACTIVE}
          </Text>
          <Switch
            checked={active}
            onChange={setActive}
            disabled={isSaving}
          />
        </LayoutContainer>

        <LayoutContainer className="flex justify-end gap-3 pt-6 border-t border-gray-800">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSaving}
          >
            {POLL_TEXTS.ADMIN.BUTTON_CANCEL}
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="bg-amber-400 font-bold text-[#0B1B3D] hover:bg-amber-300"
          >
            {isSaving ? <Spinner size={16} /> : POLL_TEXTS.ADMIN.BUTTON_SAVE}
          </Button>
        </LayoutContainer>
      </form>
    </Drawer>
  );
}

