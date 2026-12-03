import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SaccoOperationsReportsScreen } from '@/features/sacco';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/sacco/operations',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 7 — SACCO Stop Orders, Employer Deductions & Loan Aging (SC-10..SC-24)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('issues a stop-order mandate, posts an employer deduction batch, and renders guarantor & aging tabs', () => {
    render(<SaccoOperationsReportsScreen />);
    expect(
      screen.getByText(/SACCO Stop Orders, Employer Deductions & Loan Aging/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Employer \/ Ministry \/ MDA/i), {
      target: { value: 'Kaduna Water Corporation' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Create Stop-Order Mandate/i }),
    );
    expect(
      screen.getByText(/Kaduna Water Corporation/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Employer Deduction Batches/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Post Batch Allocation/i }),
    );
    expect(screen.getAllByText(/Posted & Reconciled/i).length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', { name: /Guarantor Exposure/i }),
    );
    expect(
      screen.getByText(/Member Guarantor Liability & Free-Savings Monitor/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Loan Aging & Delinquency/i }),
    );
    expect(
      screen.getByText(/SACCO Loan Portfolio Aging & Delinquency/i),
    ).toBeInTheDocument();
  });
});
