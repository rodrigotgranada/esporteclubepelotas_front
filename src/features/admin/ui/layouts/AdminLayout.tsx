'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { LayoutContainer } from '@/shared/ui/components';
import { useAuthStore } from '@/store/useAuthStore';
import { usePathname, useRouter, notFound } from 'next/navigation';
import { canAccessAdminRoute, hasAdminPanelAccess } from '../../constants/admin-rbac.constants';

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const hasPanelAccess = hasAdminPanelAccess(user);
  const hasRouteAccess = canAccessAdminRoute(user, pathname || '/gestao');
  const hasAccess = hasPanelAccess && hasRouteAccess;

  useEffect(() => {
    if (!isMounted || !hasAccess || !user) return;

    if (user.status === 'PENDING') {
      router.push('/verify-email');
    } else if (user.mustChangePassword) {
      router.push('/change-temporary-password');
    }
  }, [user, router, isMounted, hasAccess]);

  if (!isMounted) {
    return null;
  }

  if (!hasAccess) {
    notFound();
  }

  if (user?.status === 'PENDING' || user?.mustChangePassword) {
    return null;
  }

  return (
    <LayoutContainer className="min-h-screen bg-background text-text-primary flex">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <LayoutContainer
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />

      <LayoutContainer className="flex-1 lg:ml-64 flex flex-col w-full min-w-0 transition-all duration-300">
        <Topbar onMenuClick={() => setIsMobileMenuOpen(true)} />
        <LayoutContainer
          as="main"
          className="flex-1 p-4 sm:p-5 lg:p-6 w-full min-w-0 overflow-hidden"
        >
          {children}
        </LayoutContainer>
      </LayoutContainer>
    </LayoutContainer>
  );
};
