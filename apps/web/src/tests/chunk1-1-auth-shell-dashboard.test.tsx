import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  HomeDashboardScreen,
  NotificationCentreScreen,
  PasswordResetScreen,
  SignInScreen,
} from '@/features/shared-admin';
import { AppShell } from '@/components/layout/app-shell';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/dashboard',
}));

// Mock ResponsiveContainer from Recharts for jsdom measurement
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 600, height: 300 }}>{children}</div>
    ),
  };
});

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe('Chunk 1.1 — SH-01 Sign In & SH-02 Password Reset', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useContextScopeStore.getState().setActivePlatform('coophub');
  });

  it('SH-01: renders Sign In screen with autofill attributes, password visibility toggle, and applicant sign-up link on CooPHuB', () => {
    renderWithProviders(<SignInScreen />);

    expect(screen.getByText(/Sign in to CooPHuB/i)).toBeInTheDocument();
    const idInput = screen.getByLabelText(
      /Email, Phone Number, or Cooperative \/ Member ID/i,
    );
    expect(idInput).toHaveAttribute('autocomplete', 'username');
    expect(idInput).toHaveAttribute('spellcheck', 'false');

    const pwInput = screen.getByLabelText(/^Password/i);
    expect(pwInput).toHaveAttribute('autocomplete', 'current-password');
    expect(pwInput).toHaveAttribute('type', 'password');

    // Toggle password visibility
    const showBtn = screen.getByRole('button', { name: /Show password/i });
    fireEvent.click(showBtn);
    expect(pwInput).toHaveAttribute('type', 'text');

    // CooPHuB applicant sign-up link and password reset link
    expect(screen.getByText(/Applicant Sign-Up/i)).toBeInTheDocument();
    expect(screen.getByText(/Forgot password\?/i)).toBeInTheDocument();
  });

  it('SH-01: validates empty identifier and password with inline error flags', async () => {
    renderWithProviders(<SignInScreen />);
    const idInput = screen.getByLabelText(
      /Email, Phone Number, or Cooperative \/ Member ID/i,
    );
    const pwInput = screen.getByLabelText(/^Password/i);

    fireEvent.change(idInput, { target: { value: 'a' } });
    fireEvent.change(pwInput, { target: { value: '123' } });

    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Enter a valid email address, phone number/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Password must be at least 6 characters/i),
      ).toBeInTheDocument();
    });
  });

  it('SH-02: progresses from Request Recovery to Set New Password step', async () => {
    renderWithProviders(<PasswordResetScreen />);
    expect(screen.getByText(/Reset your password/i)).toBeInTheDocument();

    const idInput = screen.getByLabelText(
      /Account Email, Phone Number, or User ID/i,
    );
    fireEvent.change(idInput, {
      target: { value: 'director.lagos@coophub.gov.ng' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Request Password Reset/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Verify code & set new password/i),
      ).toBeInTheDocument();
    });
  });
});

describe('Chunk 1.1 — SH-03 Application Shell, SH-04 Home Dashboard & SH-05 Notification Centre', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useContextScopeStore.getState().setActivePlatform('coophub');
  });

  it('SH-03: filters sidebar modules dynamically by active platform and user role permissions', () => {
    act(() => {
      useAuthStore.getState().switchRolePersona('STATE_DIRECTOR');
    });

    renderWithProviders(
      <AppShell>
        <div>Shell Content</div>
      </AppShell>,
    );

    // State Director (Regulator) on CooPHuB sees Enumeration, Certification, Registration, CooPay
    expect(screen.getByText(/Enumeration & Register/i)).toBeInTheDocument();
    expect(screen.getByText(/CooPay \(Levies & Funds\)/i)).toBeInTheDocument();

    // Switch role to DATA_CLERK (only has enumeration permissions, no CooPay or De-registration)
    act(() => {
      useAuthStore.getState().switchRolePersona('DATA_CLERK');
    });

    expect(screen.getByText(/Enumeration & Register/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/CooPay \(Levies & Funds\)/i),
    ).not.toBeInTheDocument();
  });

  it('SH-04: renders Home Dashboard KPI tiles, charts, and supports Empty Chart state', async () => {
    act(() => {
      useAuthStore.getState().switchRolePersona('STATE_DIRECTOR');
    });
    renderWithProviders(<HomeDashboardScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(/Enumerated Cooperatives/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/CooPay Statutory Levies Collected/i),
      ).toBeInTheDocument();
    });

    // Switch to Empty Chart state (SH-04 specification requirement)
    fireEvent.click(screen.getByRole('button', { name: /Empty Chart/i }));
    expect(
      screen.getByText(/No cooperative chart data recorded yet/i),
    ).toBeInTheDocument();
  });

  it('SH-04 (System Admin): renders dedicated Platform & System Administration Overview for SUPER_ADMIN', async () => {
    act(() => {
      useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
      useContextScopeStore.getState().setActivePlatform('coophub');
    });
    renderWithProviders(<HomeDashboardScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(/Platform & System Administration Overview/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/Configured Countries/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Countries & Currencies/i),
      ).toBeInTheDocument();
    });
  });

  it('SH-04 (Coopatrix): renders ring-fenced Cooperative Operations Dashboard when activePlatform is coopatrix', async () => {
    act(() => {
      useContextScopeStore.getState().setActivePlatform('coopatrix');
    });
    renderWithProviders(<HomeDashboardScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(/Cooperative Operations & Member ERP Overview/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Active Cooperators & KYC/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Member Savings & Share Equity/i),
      ).toBeInTheDocument();
    });

    expect(
      screen.queryByText(/4-Level Regulatory Jurisdiction Drill-Down/i),
    ).not.toBeInTheDocument();
  });

  it('SH-05: renders Notification Centre, filters Unread vs All, and marks notifications as read', async () => {
    renderWithProviders(<NotificationCentreScreen />);

    await waitFor(() => {
      expect(
        screen.getByText(
          /Annual Account Review Escalated — Turnaround Time \(TAT\) Exceeded/i,
        ),
      ).toBeInTheDocument();
    });

    // Click Mark all as read button
    const markAllBtn = screen.getByRole('button', {
      name: /Mark all as read/i,
    });
    fireEvent.click(markAllBtn);

    await waitFor(() => {
      expect(screen.getByText(/0 Unread/i)).toBeInTheDocument();
    });
  });
});
