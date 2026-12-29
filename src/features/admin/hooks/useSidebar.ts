'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  Users,
  Settings,
  Layers,
  Shield,
  Newspaper,
  Trophy,
  Shirt,
  Sprout,
  Crown,
  History,
  Landmark,
  Handshake,
  UserCheck,
  Music,
  Sparkles,
  CalendarDays,
  FileText,
  FileSpreadsheet,
  Vote,
  Mail,
  Megaphone,
  Share2,
  LucideIcon,
} from 'lucide-react';
import { SIDEBAR_TEXTS } from '../ui/components/Sidebar.constants';
import { canAccessAdminRoute } from '../constants/admin-rbac.constants';

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface SidebarNavGroup {
  id: string;
  label: string;
  items: SidebarNavItem[];
  hasActiveItem?: boolean;
}

function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const RAW_DASHBOARD_ITEM: SidebarNavItem = {
  label: SIDEBAR_TEXTS.NAV.DASHBOARD,
  href: '/gestao',
  icon: Home,
};

const RAW_NAV_GROUPS: SidebarNavGroup[] = [
  {
    id: 'history-archive',
    label: SIDEBAR_TEXTS.GROUPS.HISTORY_ARCHIVE,
    items: [
      { label: SIDEBAR_TEXTS.NAV.STADIUM, href: '/gestao/stadium', icon: Landmark },
      { label: SIDEBAR_TEXTS.NAV.ANTHEM, href: '/gestao/hino', icon: Music },
      { label: SIDEBAR_TEXTS.NAV.TIMELINE, href: '/gestao/timeline', icon: History },
      { label: SIDEBAR_TEXTS.NAV.IDOLS, href: '/gestao/idols', icon: Trophy },
      { label: SIDEBAR_TEXTS.NAV.KITS, href: '/gestao/uniformes', icon: Shirt },
      { label: SIDEBAR_TEXTS.NAV.SYMBOLS, href: '/gestao/simbolos', icon: Sparkles },
    ],
  },
  {
    id: 'admin-system',
    label: SIDEBAR_TEXTS.GROUPS.ADMIN_SYSTEM,
    items: [
      { label: SIDEBAR_TEXTS.NAV.ROLES, href: '/gestao/roles', icon: Shield },
      { label: SIDEBAR_TEXTS.NAV.SETTINGS, href: '/gestao/settings', icon: Settings },
      { label: SIDEBAR_TEXTS.NAV.MODULES, href: '/gestao/modules', icon: Layers },
      { label: SIDEBAR_TEXTS.NAV.AUDIT, href: '/gestao/audit', icon: FileText },
      { label: SIDEBAR_TEXTS.NAV.USERS, href: '/gestao/users', icon: Users },
    ],
  },
  {
    id: 'commercial-institutional',
    label: SIDEBAR_TEXTS.GROUPS.COMMERCIAL_INSTITUTIONAL,
    items: [
      { label: SIDEBAR_TEXTS.NAV.SPONSORS, href: '/gestao/sponsors', icon: Handshake },
      { label: SIDEBAR_TEXTS.NAV.MEMBERSHIP, href: '/gestao/membership', icon: UserCheck },
      { label: SIDEBAR_TEXTS.NAV.TRANSPARENCY, href: '/gestao/transparencia', icon: FileSpreadsheet },
    ],
  },
  {
    id: 'communication-fans',
    label: SIDEBAR_TEXTS.GROUPS.COMMUNICATION_FANS,
    items: [
      { label: SIDEBAR_TEXTS.NAV.POLLS, href: '/gestao/enquetes', icon: Vote },
      { label: SIDEBAR_TEXTS.NAV.NEWSLETTER, href: '/gestao/newsletter', icon: Mail },
      { label: SIDEBAR_TEXTS.NAV.NEWS, href: '/gestao/news', icon: Newspaper },
      { label: SIDEBAR_TEXTS.NAV.PROMOTIONS, href: '/gestao/promocoes', icon: Megaphone },
      { label: SIDEBAR_TEXTS.NAV.SOCIAL_MEDIA, href: '/gestao/redes-sociais', icon: Share2 },
    ],
  },
  {
    id: 'football-competitions',
    label: SIDEBAR_TEXTS.GROUPS.FOOTBALL_COMPETITIONS,
    items: [
      { label: SIDEBAR_TEXTS.NAV.MATCHES, href: '/gestao/jogos', icon: CalendarDays },
      { label: SIDEBAR_TEXTS.NAV.YOUTH, href: '/gestao/base', icon: Sprout },
      { label: SIDEBAR_TEXTS.NAV.OPPONENTS, href: '/gestao/clubes', icon: Shield },
      { label: SIDEBAR_TEXTS.NAV.FOOTBALL, href: '/gestao/football', icon: Shirt },
      { label: SIDEBAR_TEXTS.NAV.FEMALE, href: '/gestao/feminino', icon: Crown },
    ],
  },
];

export const useSidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { fetchModules } = useSystemModulesStore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  const handleLogout = () => {
    startTransition(() => {
      router.push('/');
    });
    setTimeout(() => {
      logout();
    }, 100);
  };

  const checkIsActive = useCallback(
    (href: string) => {
      const isActive = pathname === href || pathname.startsWith(`${href}/`);
      return href === '/gestao' ? pathname === '/gestao' : isActive;
    },
    [pathname],
  );

  const accessibleGroups = useMemo<SidebarNavGroup[]>(() => {
    return RAW_NAV_GROUPS.map((group) => {
      const visibleItems = group.items
        .filter((item) => canAccessAdminRoute(user, item.href))
        .slice()
        .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

      return {
        ...group,
        items: visibleItems,
        hasActiveItem: visibleItems.some((item) => checkIsActive(item.href)),
      };
    })
      .filter((group) => group.items.length > 0)
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  }, [user, checkIsActive]);

  useEffect(() => {
    const activeGroup = accessibleGroups.find((group) => group.hasActiveItem);
    if (!activeGroup) return;
    setExpandedGroups((prev) =>
      prev[activeGroup.id] ? prev : { ...prev, [activeGroup.id]: true },
    );
  }, [accessibleGroups]);

  const normalizedQuery = normalizeForSearch(searchQuery);
  const isSearching = normalizedQuery.length > 0;

  const dashboardItem = useMemo<SidebarNavItem | null>(() => {
    if (!canAccessAdminRoute(user, RAW_DASHBOARD_ITEM.href)) return null;
    if (isSearching && !normalizeForSearch(RAW_DASHBOARD_ITEM.label).includes(normalizedQuery)) {
      return null;
    }
    return RAW_DASHBOARD_ITEM;
  }, [user, isSearching, normalizedQuery]);

  const navGroups = useMemo<SidebarNavGroup[]>(() => {
    if (!isSearching) return accessibleGroups;

    return accessibleGroups
      .map((group) => {
        const groupMatches = normalizeForSearch(group.label).includes(normalizedQuery);
        const items = groupMatches
          ? group.items
          : group.items.filter((item) =>
              normalizeForSearch(item.label).includes(normalizedQuery),
            );
        return {
          ...group,
          items,
        };
      })
      .filter((group) => group.items.length > 0);
  }, [accessibleGroups, isSearching, normalizedQuery]);

  const navItems = useMemo<SidebarNavItem[]>(() => {
    const grouped = navGroups.flatMap((g) => g.items);
    return dashboardItem ? [dashboardItem, ...grouped] : grouped;
  }, [dashboardItem, navGroups]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const isGroupExpanded = (groupId: string) => {
    if (isSearching) return true;
    return Boolean(expandedGroups[groupId]);
  };

  const clearSearch = () => setSearchQuery('');

  const hasAnyVisibleItems = Boolean(dashboardItem) || navGroups.length > 0;

  return {
    navItems,
    dashboardItem,
    navGroups,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isSearching,
    isGroupExpanded,
    toggleGroup,
    hasAnyVisibleItems,
    handleLogout,
    checkIsActive,
  };
};
