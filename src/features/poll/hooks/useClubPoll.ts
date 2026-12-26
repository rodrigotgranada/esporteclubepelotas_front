'use client';

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { pollService } from '../services/poll.service';
import { Poll } from '../types/poll.types';
import { POLL_TEXTS } from '../constants/poll.constants';
import { useAuthStore } from '@/store/useAuthStore';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import { useResolvedSettings } from '@/shared/ui/providers/SettingsProvider';
import { isPublicAuthActive, logNonNetworkWarning } from '@/shared/utils';
import { getUserRoleNames } from '@/features/admin/constants/admin-rbac.constants';

function extractApiErrorMessage(err: unknown, fallback: string): string {
  const axiosErr = err as { response?: { data?: { message?: string } }; message?: string };
  return axiosErr?.response?.data?.message || axiosErr?.message || fallback;
}

export function useClubPoll() {
  const { user, token } = useAuthStore();
  const settings = useResolvedSettings();
  const isPublicAuthEnabled = isPublicAuthActive(settings);
  const isAuthenticated = Boolean(token && user);

  const [poll, setPoll] = useState<Poll | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [voterName, setVoterName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isVoting, setIsVoting] = useState<boolean>(false);

  const fetchActivePoll = useCallback(async () => {
    try {
      setIsLoading(true);
      const activePoll = await pollService.getActivePoll();
      setPoll(activePoll);
      if (activePoll?.userVotedOptionId) {
        setSelectedOptionId(activePoll.userVotedOptionId);
      }
    } catch (err) {
      logNonNetworkWarning('Erro ao buscar enquete ativa:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivePoll();
  }, [fetchActivePoll, isAuthenticated]);

  useRealtimeEvents('polls', () => {
    fetchActivePoll();
  });

  const roleNames = getUserRoleNames(user);
  const isMember =
    roleNames.includes('SOCIO') ||
    roleNames.includes('ADMIN') ||
    roleNames.includes('OWNER') ||
    Boolean(user?.isSocio);

  const canVote = Boolean(
    poll &&
      poll.active &&
      !poll.userHasVoted &&
      (poll.onlyMembers
        ? isAuthenticated && isMember
        : isPublicAuthEnabled
          ? isAuthenticated
          : true),
  );

  const showVoterNameInput = Boolean(
    canVote && !isAuthenticated && poll && !poll.onlyMembers && !isPublicAuthEnabled,
  );

  const handleSelectOption = (optionId: string) => {
    if (canVote) {
      setSelectedOptionId(optionId);
    }
  };

  const handleVote = async () => {
    if (!poll || !canVote) return;

    if (!selectedOptionId) {
      toast.error(POLL_TEXTS.SELECT_OPTION_WARNING);
      return;
    }

    const cleanName = voterName.trim();
    if (showVoterNameInput && poll.requireIdentification && cleanName.length < 3) {
      toast.error(POLL_TEXTS.VOTER_NAME_MIN_LENGTH_ERROR);
      return;
    }

    try {
      setIsVoting(true);
      const updated = await pollService.vote(poll.id, {
        optionId: selectedOptionId,
        voterName: showVoterNameInput ? cleanName || undefined : undefined,
      });
      setPoll(updated);
      toast.success(POLL_TEXTS.VOTE_SUCCESS);
    } catch (err: unknown) {
      console.error('Erro ao votar:', err);
      toast.error(extractApiErrorMessage(err, 'Falha ao registrar voto.'));
    } finally {
      setIsVoting(false);
    }
  };

  return {
    poll,
    isLoading,
    isVoting,
    isAuthenticated,
    isPublicAuthEnabled,
    isMember,
    canVote,
    showVoterNameInput,
    voterName,
    setVoterName,
    selectedOptionId,
    handleSelectOption,
    handleVote,
  };
}

