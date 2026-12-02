'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';
import { startTransition, useEffect } from 'react';
import { Home, Users, Settings, Layers, Shield, Newspaper, Trophy, Shirt, Sprout, Crown, History, Landmark, Handshake, UserCheck, Music, Sparkles, CalendarDays, FileText, FileSpreadsheet, Vote, Mail, Megaphone } from 'lucide-react';
import { SIDEBAR_TEXTS } from '../ui/components/Sidebar.constants';
import { canAccessAdminRoute } from '../constants/admin-rbac.constants';

export const useSidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { fetchModules } = useSystemModulesStore();
  const router = useRouter();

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

  const navItems = [
    { label: SIDEBAR_TEXTS.NAV.DASHBOARD, href: '/gestao', icon: Home },
    { label: SIDEBAR_TEXTS.NAV.NEWS, href: '/gestao/news', icon: Newspaper },
    { label: SIDEBAR_TEXTS.NAV.MATCHES, href: '/gestao/jogos', icon: CalendarDays },
    { label: SIDEBAR_TEXTS.NAV.OPPONENTS, href: '/gestao/clubes', icon: Shield },
    { label: SIDEBAR_TEXTS.NAV.FOOTBALL, href: '/gestao/football', icon: Shirt },
    { label: SIDEBAR_TEXTS.NAV.YOUTH, href: '/gestao/base', icon: Sprout },
    { label: SIDEBAR_TEXTS.NAV.FEMALE, href: '/gestao/feminino', icon: Crown },
    { label: SIDEBAR_TEXTS.NAV.IDOLS, href: '/gestao/idols', icon: Trophy },
    { label: SIDEBAR_TEXTS.NAV.TIMELINE, href: '/gestao/timeline', icon: History },
    { label: SIDEBAR_TEXTS.NAV.ANTHEM, href: '/gestao/hino', icon: Music },
    { label: SIDEBAR_TEXTS.NAV.SYMBOLS, href: '/gestao/simbolos', icon: Sparkles },
    { label: SIDEBAR_TEXTS.NAV.KITS, href: '/gestao/uniformes', icon: Shirt },
    { label: SIDEBAR_TEXTS.NAV.STADIUM, href: '/gestao/stadium', icon: Landmark },
    { label: SIDEBAR_TEXTS.NAV.SPONSORS, href: '/gestao/sponsors', icon: Handshake },
    { label: SIDEBAR_TEXTS.NAV.MEMBERSHIP, href: '/gestao/membership', icon: UserCheck },
    { label: SIDEBAR_TEXTS.NAV.TRANSPARENCY, href: '/gestao/transparencia', icon: FileSpreadsheet },
    { label: SIDEBAR_TEXTS.NAV.POLLS, href: '/gestao/enquetes', icon: Vote },
    { label: SIDEBAR_TEXTS.NAV.NEWSLETTER, href: '/gestao/newsletter', icon: Mail },
    { label: SIDEBAR_TEXTS.NAV.PROMOTIONS, href: '/gestao/promocoes', icon: Megaphone },
    { label: SIDEBAR_TEXTS.NAV.USERS, href: '/gestao/users', icon: Users },
    { label: SIDEBAR_TEXTS.NAV.MODULES, href: '/gestao/modules', icon: Layers },
    { label: SIDEBAR_TEXTS.NAV.ROLES, href: '/gestao/roles', icon: Shield },
    { label: SIDEBAR_TEXTS.NAV.AUDIT, href: '/gestao/audit', icon: FileText },
    { label: SIDEBAR_TEXTS.NAV.SETTINGS, href: '/gestao/settings', icon: Settings },
  ].filter((item) => canAccessAdminRoute(user, item.href));

  const checkIsActive = (href: string) => {
    const isActive = pathname === href || pathname.startsWith(`${href}/`);
    return href === '/gestao' ? pathname === '/gestao' : isActive;
  };

  return {
    navItems,
    handleLogout,
    checkIsActive,
  };
};
