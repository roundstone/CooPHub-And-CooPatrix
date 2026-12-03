import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HrWorkbenchesScreen } from '@/features/hr-payroll';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/hr-payroll/workbenches',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 9 — HR Workbenches, 10-Tab Staff Record, Statutory Bands & Staff Loans (HR-01..HR-24)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('switches 10-tab staff dossier, logs an HR process case, and issues a staff loan', () => {
    render(<HrWorkbenchesScreen />);
    expect(
      screen.getByText(/Unified Staff Records, HR Workbenches, Statutory Bands & Staff Loans/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Medical & Pension' }));
    expect(screen.getAllByText('Medical & Pension').length).toBeGreaterThan(1);

    fireEvent.click(
      screen.getByRole('tab', { name: /15 HR Process Workbenches/i }),
    );
    fireEvent.change(screen.getByLabelText(/Action \/ Request Summary \*/i), {
      target: { value: 'Annual Leave Approval for Operations Lead' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Submit HR Workbench Entry/i }),
    );
    expect(
      screen.getByText('Annual Leave Approval for Operations Lead'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Statutory Deduction Bands/i }),
    );
    expect(
      screen.getByText(/Statutory Deduction Rates & Tax Bands/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Staff Loans & Salary Budgets/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Approve Staff Loan & Schedule/i }),
    );
    expect(
      screen.getByText(/Active Staff Loan Payroll Deduction Schedules/i),
    ).toBeInTheDocument();
  });
});
