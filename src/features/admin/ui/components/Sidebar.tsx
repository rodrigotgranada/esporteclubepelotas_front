import React from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, LogOut, Search, X } from 'lucide-react';
import { LayoutContainer, Text, Button, IconButton, Input, SafeImage } from '@/shared/ui/components';
import { useSidebar } from '../../hooks/useSidebar';
import { SIDEBAR_TEXTS } from './Sidebar.constants';
import { useSettingsStore } from '@/store/useSettingsStore';

export const Sidebar = ({
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}: {
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (v: boolean) => void;
}) => {
  const {
    dashboardItem,
    navGroups,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isGroupExpanded,
    toggleGroup,
    hasAnyVisibleItems,
    handleLogout,
    checkIsActive,
  } = useSidebar();
  const { settings } = useSettingsStore();

  const closeMobileMenu = () => {
    if (setIsMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <LayoutContainer
      as="nav"
      className={`w-64 h-screen bg-surface border-r border-border flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <LayoutContainer className="h-16 flex items-center justify-between px-6 border-b border-border shrink-0">
        <LayoutContainer className="flex items-center gap-2">
          <LayoutContainer className="relative w-8 h-8 shrink-0">
            <SafeImage
              src={settings?.clubLogoUrl || '/images/pelotas-logo.png'}
              alt="Logo"
              fill
              className="object-contain"
              fallbackSrc="/images/pelotas-logo.png"
            />
          </LayoutContainer>
          <Text as="span" className="text-xl font-black text-primary tracking-tighter truncate max-w-[120px]">
            {settings?.clubName || SIDEBAR_TEXTS.LOGO_TEXT}
          </Text>
        </LayoutContainer>
        {setIsMobileMenuOpen && (
          <IconButton
            icon={<X size={20} />}
            variant="ghost"
            className="lg:hidden text-text-secondary"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </LayoutContainer>

      <LayoutContainer className="px-4 pt-4 pb-2 shrink-0">
        <LayoutContainer className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
          />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={SIDEBAR_TEXTS.SEARCH_PLACEHOLDER}
            aria-label={SIDEBAR_TEXTS.SEARCH_PLACEHOLDER}
            className="pl-9 pr-8 py-2 text-xs bg-background/60"
          />
          {searchQuery && (
            <IconButton
              icon={<X size={14} />}
              variant="ghost"
              size="sm"
              aria-label={SIDEBAR_TEXTS.CLEAR_SEARCH_ARIA}
              onClick={clearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 p-0 text-text-secondary hover:text-text-primary"
            />
          )}
        </LayoutContainer>
      </LayoutContainer>

      <LayoutContainer className="flex-1 overflow-y-auto py-3 px-4 flex flex-col gap-3">
        {dashboardItem && (
          <Link href={dashboardItem.href} onClick={closeMobileMenu}>
            <LayoutContainer
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                checkIsActive(dashboardItem.href)
                  ? 'bg-primary text-background font-bold shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-background'
              }`}
            >
              <dashboardItem.icon size={18} className="shrink-0" />
              <Text as="span" className="text-sm">
                {dashboardItem.label}
              </Text>
            </LayoutContainer>
          </Link>
        )}

        {!hasAnyVisibleItems ? (
          <LayoutContainer className="px-3 py-6 text-center">
            <Text className="text-xs text-text-secondary">{SIDEBAR_TEXTS.SEARCH_EMPTY}</Text>
          </LayoutContainer>
        ) : (
          navGroups.map((group) => {
            const expanded = isGroupExpanded(group.id);

            return (
              <LayoutContainer key={group.id} className="flex flex-col gap-1 border-t border-border/50 pt-2.5">
                <Button
                  type="button"
                  variant="custom"
                  size="none"
                  aria-expanded={expanded}
                  onClick={() => toggleGroup(group.id)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg transition-colors text-left ${
                    group.hasActiveItem
                      ? 'text-primary hover:bg-background/60'
                      : 'text-text-secondary hover:text-text-primary hover:bg-background/60'
                  }`}
                >
                  <Text as="span" className="text-[11px] font-bold uppercase tracking-wider truncate">
                    {group.label}
                  </Text>
                  {expanded ? (
                    <ChevronDown size={14} className="shrink-0 opacity-80" />
                  ) : (
                    <ChevronRight size={14} className="shrink-0 opacity-60" />
                  )}
                </Button>

                {expanded && (
                  <LayoutContainer className="flex flex-col gap-1 pl-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isReallyActive = checkIsActive(item.href);

                      return (
                        <Link key={item.href} href={item.href} onClick={closeMobileMenu}>
                          <LayoutContainer
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
                              isReallyActive
                                ? 'bg-primary text-background font-bold shadow-xs'
                                : 'text-text-secondary hover:text-text-primary hover:bg-background'
                            }`}
                          >
                            <Icon size={17} className="shrink-0" />
                            <Text as="span" className="text-sm truncate">
                              {item.label}
                            </Text>
                          </LayoutContainer>
                        </Link>
                      );
                    })}
                  </LayoutContainer>
                )}
              </LayoutContainer>
            );
          })
        )}
      </LayoutContainer>

      <LayoutContainer className="p-4 border-t border-border shrink-0">
        <Button
          onClick={() => {
            handleLogout();
            closeMobileMenu();
          }}
          variant="ghost"
          className="w-full flex items-center justify-center gap-2 border-border text-text-secondary hover:text-text-primary"
        >
          <LogOut size={18} />
          {SIDEBAR_TEXTS.LOGOUT_BUTTON}
        </Button>
      </LayoutContainer>
    </LayoutContainer>
  );
};
