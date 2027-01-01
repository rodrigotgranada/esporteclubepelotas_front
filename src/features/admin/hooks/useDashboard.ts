'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  adminDashboardApi,
  type AdminDashboardSummary,
} from '@/shared/api/admin-dashboard.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useRealtimeEvents } from '@/shared/hooks/useRealtimeEvents';
import {
  canAccessAdminRoute,
  getUserRoleNames,
} from '../constants/admin-rbac.constants';

export const useDashboard = () => {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const permissions = useMemo(() => {
    const roleNames = getUserRoleNames(user);
    const isOwner = roleNames.includes('OWNER');
    const isSystemAdmin = isOwner || roleNames.includes('ADMIN');

    return {
      isOwner,
      isSystemAdmin,
      canNews: canAccessAdminRoute(user, '/gestao/news'),
      canMatches: canAccessAdminRoute(user, '/gestao/jogos'),
      canFootball: canAccessAdminRoute(user, '/gestao/football'),
      canNewsletter: canAccessAdminRoute(user, '/gestao/newsletter'),
      canMembership: canAccessAdminRoute(user, '/gestao/membership'),
      canSponsors: canAccessAdminRoute(user, '/gestao/sponsors'),
      canPromotions: canAccessAdminRoute(user, '/gestao/promocoes'),
      canPolls: canAccessAdminRoute(user, '/gestao/enquetes'),
      canUsers: canAccessAdminRoute(user, '/gestao/users'),
      canAudit: canAccessAdminRoute(user, '/gestao/audit'),
      canSettings: canAccessAdminRoute(user, '/gestao/settings'),
      canStadium: canAccessAdminRoute(user, '/gestao/stadium'),
      canHino: canAccessAdminRoute(user, '/gestao/hino'),
      canFemale: canAccessAdminRoute(user, '/gestao/feminino'),
      canBase: canAccessAdminRoute(user, '/gestao/base'),
      canClubs: canAccessAdminRoute(user, '/gestao/clubes'),
      canIdols: canAccessAdminRoute(user, '/gestao/idols'),
      canTimeline: canAccessAdminRoute(user, '/gestao/timeline'),
      canKits: canAccessAdminRoute(user, '/gestao/uniformes'),
      canSymbols: canAccessAdminRoute(user, '/gestao/simbolos'),
      canTransparency: canAccessAdminRoute(user, '/gestao/transparencia'),
    };
  }, [user]);

  const loadSummary = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);

    try {
      const data = await adminDashboardApi.getSummary();
      setSummary(data);
    } catch {
      setErrorMessage('ERROR_LOAD');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSummary(false);
  }, [loadSummary]);

  const handleRealtimeRefresh = useCallback(() => {
    loadSummary(true);
  }, [loadSummary]);

  useRealtimeEvents('news', handleRealtimeRefresh);
  useRealtimeEvents('matches', handleRealtimeRefresh);
  useRealtimeEvents('settings', handleRealtimeRefresh);
  useRealtimeEvents('users', handleRealtimeRefresh);
  useRealtimeEvents('promotions', handleRealtimeRefresh);
  useRealtimeEvents('system-modules', handleRealtimeRefresh);

  return {
    summary,
    permissions,
    isLoading,
    isRefreshing,
    errorMessage,
    reload: () => loadSummary(true),
  };
};
