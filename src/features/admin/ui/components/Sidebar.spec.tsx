import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Sidebar } from './Sidebar';
import { SIDEBAR_TEXTS } from './Sidebar.constants';

const mockPush = jest.fn();
let mockPathname = '/gestao';
let mockUser: {
  roles?: Array<{ name: string; canAccessAdmin?: boolean; permissions: string[] }>;
  permissionGroups?: Array<{ name: string; canAccessAdmin?: boolean; permissions: string[] }>;
  role?: string;
} | null = {
  roles: [{ name: 'OWNER', permissions: [] }],
};

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('next/link', () => {
  return function MockLink({
    href,
    children,
    onClick,
  }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
  }) {
    return (
      <a href={href} onClick={onClick}>
        {children}
      </a>
    );
  };
});

jest.mock('@/store/useAuthStore', () => ({
  useAuthStore: () => ({
    user: mockUser,
    logout: jest.fn(),
  }),
}));

jest.mock('@/store/useSettingsStore', () => ({
  useSettingsStore: () => ({
    settings: { clubName: 'Esporte Clube Pelotas', clubLogoUrl: '/images/pelotas-logo.png' },
  }),
}));

jest.mock('@/store/useSystemModulesStore', () => ({
  useSystemModulesStore: () => ({
    fetchModules: jest.fn(),
  }),
}));

describe('Sidebar', () => {
  beforeEach(() => {
    mockPathname = '/gestao';
    mockUser = { roles: [{ name: 'OWNER', permissions: [] }] };
  });

  it('renders groups in alphabetical order and keeps items alphabetically sorted inside expanded topic', () => {
    mockPathname = '/gestao/settings';
    render(<Sidebar />);

    const groupButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-expanded'));
    const groupLabels = groupButtons.map((btn) => btn.textContent?.trim());

    expect(groupLabels).toEqual([
      SIDEBAR_TEXTS.GROUPS.HISTORY_ARCHIVE,
      SIDEBAR_TEXTS.GROUPS.ADMIN_SYSTEM,
      SIDEBAR_TEXTS.GROUPS.COMMERCIAL_INSTITUTIONAL,
      SIDEBAR_TEXTS.GROUPS.COMMUNICATION_FANS,
      SIDEBAR_TEXTS.GROUPS.FOOTBALL_COMPETITIONS,
    ]);

    const adminButton = screen.getByRole('button', {
      name: SIDEBAR_TEXTS.GROUPS.ADMIN_SYSTEM,
    });
    expect(adminButton).toHaveAttribute('aria-expanded', 'true');

    const adminLinks = screen
      .getAllByRole('link')
      .map((el) => el.textContent?.trim())
      .filter((label) =>
        [
          SIDEBAR_TEXTS.NAV.ROLES,
          SIDEBAR_TEXTS.NAV.SETTINGS,
          SIDEBAR_TEXTS.NAV.MODULES,
          SIDEBAR_TEXTS.NAV.AUDIT,
          SIDEBAR_TEXTS.NAV.USERS,
        ].includes(label || ''),
      );

    expect(adminLinks).toEqual([
      SIDEBAR_TEXTS.NAV.ROLES,
      SIDEBAR_TEXTS.NAV.SETTINGS,
      SIDEBAR_TEXTS.NAV.MODULES,
      SIDEBAR_TEXTS.NAV.AUDIT,
      SIDEBAR_TEXTS.NAV.USERS,
    ]);
  });

  it('filters items case- and accent-insensitively and shows empty state when nothing matches', () => {
    render(<Sidebar />);
    const input = screen.getByPlaceholderText(SIDEBAR_TEXTS.SEARCH_PLACEHOLDER);

    fireEvent.change(input, { target: { value: 'idolos' } });
    expect(screen.getByText(SIDEBAR_TEXTS.NAV.IDOLS)).toBeInTheDocument();
    expect(screen.queryByText(SIDEBAR_TEXTS.NAV.SETTINGS)).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'xyz-nao-existe' } });
    expect(screen.getByText(SIDEBAR_TEXTS.SEARCH_EMPTY)).toBeInTheDocument();
  });

  it('hides empty topic groups when user role lacks permissions', () => {
    mockUser = {
      roles: [{ name: 'EDITOR', canAccessAdmin: true, permissions: ['news.manage'] }],
    };
    render(<Sidebar />);

    expect(
      screen.queryByRole('button', { name: SIDEBAR_TEXTS.GROUPS.ADMIN_SYSTEM }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: SIDEBAR_TEXTS.GROUPS.COMMUNICATION_FANS }),
    ).toBeInTheDocument();
  });

  it('shows only permitted module link for USER with sector permission group', () => {
    mockUser = {
      roles: [{ name: 'USER', canAccessAdmin: false, permissions: [] }],
      permissionGroups: [
        {
          name: 'TIME_BOCA_DO_LOBO',
          canAccessAdmin: true,
          permissions: ['stadium.read', 'stadium.update'],
        },
      ],
    };
    render(<Sidebar />);

    const historyGroupButton = screen.getByRole('button', {
      name: SIDEBAR_TEXTS.GROUPS.HISTORY_ARCHIVE,
    });
    expect(historyGroupButton).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: SIDEBAR_TEXTS.GROUPS.COMMUNICATION_FANS }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: SIDEBAR_TEXTS.GROUPS.ADMIN_SYSTEM }),
    ).not.toBeInTheDocument();

    fireEvent.click(historyGroupButton);
    expect(screen.getByText(SIDEBAR_TEXTS.NAV.STADIUM)).toBeInTheDocument();
    expect(screen.queryByText(SIDEBAR_TEXTS.NAV.USERS)).not.toBeInTheDocument();
  });
});
