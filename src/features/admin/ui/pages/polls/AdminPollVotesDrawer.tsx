'use client';

import React from 'react';
import {
  Drawer,
  LayoutContainer,
  Text,
  Badge,
  Spinner,
  Table,
} from '@/shared/ui/components';
import { Poll, PollVoteRecord } from '@/features/poll/types/poll.types';
import { POLL_TEXTS } from '@/features/poll/constants/poll.constants';
import { Users, UserCheck, EyeOff } from 'lucide-react';

interface AdminPollVotesDrawerProps {
  poll: Poll | null;
  votes: PollVoteRecord[];
  isLoading: boolean;
  isOpen: boolean;
  onClose: () => void;
}

function formatOriginLabel(origin: string): string {
  switch (origin?.toUpperCase()) {
    case 'PUBLIC':
      return POLL_TEXTS.ADMIN.ORIGIN_PUBLIC;
    case 'SOCIO':
      return POLL_TEXTS.ADMIN.ORIGIN_SOCIO;
    case 'ADMIN':
    case 'OWNER':
    case 'EDITOR':
    case 'POLLS':
      return POLL_TEXTS.ADMIN.ORIGIN_ADMIN;
    default:
      return POLL_TEXTS.ADMIN.ORIGIN_USER;
  }
}

function formatDateTimePtBr(iso: string): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminPollVotesDrawer({
  poll,
  votes,
  isLoading,
  isOpen,
  onClose,
}: AdminPollVotesDrawerProps) {
  const identifiedCount = votes.filter((v) => !v.anonymous).length;
  const anonymousCount = votes.filter((v) => v.anonymous).length;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={POLL_TEXTS.ADMIN.VOTES_DRAWER_TITLE}
    >
      <LayoutContainer className="flex flex-col gap-5 p-6">
        {poll && (
          <LayoutContainer className="rounded-xl border border-gray-800 bg-[#071126]/60 p-4">
            <Text className="text-sm font-bold text-white">{poll.title}</Text>
            <LayoutContainer className="mt-3 flex flex-wrap items-center gap-2">
              <Badge className="bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs flex items-center gap-1">
                <Users size={12} />
                {votes.length} {POLL_TEXTS.TOTAL_VOTES}
              </Badge>
              <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs flex items-center gap-1">
                <UserCheck size={12} />
                {identifiedCount} identificados
              </Badge>
              <Badge className="bg-slate-700/60 text-gray-300 text-xs flex items-center gap-1">
                <EyeOff size={12} />
                {anonymousCount} anônimos
              </Badge>
            </LayoutContainer>
          </LayoutContainer>
        )}

        {isLoading ? (
          <LayoutContainer className="flex flex-col items-center justify-center py-12 gap-3">
            <Spinner size={28} className="text-amber-400" />
            <Text className="text-xs text-gray-400">{POLL_TEXTS.ADMIN.LOADING_VOTES}</Text>
          </LayoutContainer>
        ) : votes.length === 0 ? (
          <LayoutContainer className="rounded-xl border border-gray-800 bg-[#071126]/30 p-8 text-center">
            <Text className="text-sm text-gray-400">{POLL_TEXTS.ADMIN.EMPTY_VOTES}</Text>
          </LayoutContainer>
        ) : (
          <LayoutContainer className="rounded-xl border border-gray-800 bg-[#071126]/40 overflow-hidden">
            <Table>
              <thead>
                <tr className="border-b border-gray-800 bg-[#071126]/80 text-left text-[11px] uppercase text-gray-400">
                  <th className="p-3">{POLL_TEXTS.ADMIN.VOTER_TABLE_PARTICIPANT}</th>
                  <th className="p-3">{POLL_TEXTS.ADMIN.VOTER_TABLE_OPTION}</th>
                  <th className="p-3">{POLL_TEXTS.ADMIN.VOTER_TABLE_ORIGIN}</th>
                  <th className="p-3">{POLL_TEXTS.ADMIN.VOTER_TABLE_DATE}</th>
                </tr>
              </thead>
              <tbody>
                {votes.map((vote) => (
                  <tr key={vote.id} className="border-b border-gray-800/40 text-xs text-gray-200">
                    <td className="p-3 font-medium">
                      <Text as="span" className={vote.anonymous ? 'text-gray-400 italic' : 'text-white'}>
                        {vote.voterDisplayName}
                      </Text>
                    </td>
                    <td className="p-3 text-amber-300 font-semibold">{vote.optionTitle}</td>
                    <td className="p-3">
                      <Badge className="bg-slate-800 text-gray-300 text-[11px]">
                        {formatOriginLabel(vote.voterOrigin)}
                      </Badge>
                    </td>
                    <td className="p-3 text-gray-400 whitespace-nowrap">
                      {formatDateTimePtBr(vote.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </LayoutContainer>
        )}
      </LayoutContainer>
    </Drawer>
  );
}
