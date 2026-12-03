import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AccountSubmissionSettingsAndReportsScreen } from '@/features/account-submission';
import { GovernanceDashboardScreen } from '@/features/governance';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coophub/governance',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 5 — Account Escalation & Governance (AS-06..AS-08, GV-01..GV-07)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('escalates a breached annual return to the Director and configures recipients', () => {
    render(<AccountSubmissionSettingsAndReportsScreen />);
    expect(
      screen.getByText(/Annual Account Recipients, Turnaround Escalation & Reports/i),
    ).toBeInTheDocument();

    const escalateBtns = screen.getAllByRole('button', {
      name: /Escalate to Director/i,
    });
    fireEvent.click(escalateBtns[0]);
    expect(screen.getByText(/Director Notified/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Submission Recipients/i }),
    );
    expect(
      screen.getByText(/Statutory Submission Recipients Routing/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Compliance & Asset Reports/i }),
    );
    expect(
      screen.getByText(/Compliance Acceptance Rate/i),
    ).toBeInTheDocument();
  });

  it('sends a policy broadcast, inspects infractions, and views weekly ageing report', () => {
    render(<GovernanceDashboardScreen />);
    expect(
      screen.getByText(/Governance, Compliance, Policy Broadcasts & Ageing/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Policies & Broadcasts/i }),
    );
    fireEvent.change(screen.getByLabelText(/Broadcast Notice Text/i), {
      target: { value: 'Mandatory Q2 Statutory Audit Circular Notice.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Send Policy Broadcast/i }),
    );
    expect(
      screen.getAllByText('Mandatory Q2 Statutory Audit Circular Notice.').length,
    ).toBeGreaterThan(1);

    fireEvent.click(
      screen.getByRole('tab', { name: /Weekly Ageing Report/i }),
    );
    expect(
      screen.getByText(/Weekly Governance & Return Ageing Matrix/i),
    ).toBeInTheDocument();
  });
});
