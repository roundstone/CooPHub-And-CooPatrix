import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppShell } from '@/components/layout/app-shell';
import { SignInScreen } from '@/features/shared-admin/components/sign-in-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';

let mockPathname = '/dashboard';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe('Full Role Separation & Portal Isolation', () => {
  beforeEach(() => {
    mockPathname = '/dashboard';
    useAuthStore.getState().loginAs('SUPER_ADMIN');
    useContextScopeStore.getState().setActivePlatform('coophub');
  });

  it('SignInScreen provides 4 clear role groups without portal switcher and switches portal/role on selection', () => {
    renderWithQuery(<SignInScreen />);

    expect(
      screen.getByRole('button', { name: /System Admin/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Regulator/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Cooperative Operator/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Cooperative Member/i }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('group', { name: /Select Platform Portal/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Cooperative Operator/i }),
    );
    expect(screen.getByText(/Sign in to Coopatrix/i)).toBeInTheDocument();
    expect(useAuthStore.getState().user.role).toBe('SOCIETY_PRESIDENT');
  });

  it('AppShell hides the portal switcher and blocks Regulators from Coopatrix routes', () => {
    mockPathname = '/coopatrix/sacco';
    useAuthStore.getState().loginAs('STATE_DIRECTOR');

    renderWithQuery(
      <AppShell>
        <div>Protected SACCO Content</div>
      </AppShell>,
    );

    expect(
      screen.getAllByText(/CooPHuB Regulatory/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText(/Protected SACCO Content/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Your Regulator account is restricted to CooPHuB/i),
    ).toBeInTheDocument();
  });

  it('AppShell scopes Cooperative Members strictly to Member Self-Service and blocks CooPHuB/Finance routes', () => {
    mockPathname = '/coopatrix/finance';
    useAuthStore.getState().loginAs('COOPERATOR');

    renderWithQuery(
      <AppShell>
        <div>Restricted Finance Content</div>
      </AppShell>,
    );

    expect(screen.getByText(/Member Self-Service/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Restricted Finance Content/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/restricted to Cooperative Officers & Staff/i),
    ).toBeInTheDocument();
  });

  it('AppShell scopes System Admin strictly to Administration & System tools and blocks operational Regulator routes', () => {
    mockPathname = '/coophub/enumeration';
    useAuthStore.getState().loginAs('SUPER_ADMIN');

    renderWithQuery(
      <AppShell>
        <div>Operational Enumeration Content</div>
      </AppShell>,
    );

    expect(screen.getByText(/Administration & Setup/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Enumeration & Register/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Operational Enumeration Content/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        /System Administrators manage platform setup, countries, users, and governance/i,
      ),
    ).toBeInTheDocument();
  });

  it('persists selected role across page reload via localStorage and hydrateAuthSession', () => {
    const storageMap = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (key: string) => storageMap.get(key) ?? null,
        setItem: (key: string, value: string) => {
          storageMap.set(key, value);
        },
        removeItem: (key: string) => {
          storageMap.delete(key);
        },
        clear: () => {
          storageMap.clear();
        },
      },
      configurable: true,
    });

    useAuthStore.getState().loginAs('STATE_DIRECTOR');
    useAuthStore.setState({
      user: useAuthStore.getState().user,
      isAuthenticated: false,
    });
    useAuthStore.getState().switchRolePersona('COOPERATOR');
    // Simulate reload resetting in-memory store to SUPER_ADMIN, then hydrating
    useAuthStore.setState({
      user: { ...useAuthStore.getState().user, role: 'SUPER_ADMIN' },
    });
    useAuthStore.getState().hydrateAuthSession();

    expect(useAuthStore.getState().user.role).toBe('COOPERATOR');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });
});
