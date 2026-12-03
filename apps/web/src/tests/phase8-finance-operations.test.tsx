import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FinanceOperationsScreen } from '@/features/financial-management';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/coopatrix/finance/operations',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 8 — Fixed Assets, Procurement, Vouchers & Bank Recon (FM-05..FM-22)', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('registers a fixed asset, posts a GRN into stock, approves a voucher, and signs off bank recon', () => {
    render(<FinanceOperationsScreen />);
    expect(
      screen.getByText(/Fixed Assets, Procurement, Inventory, Vouchers & Reconciliation/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Asset Description \*/i), {
      target: { value: 'Solar Milk Chiller Tank' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Add to Asset Register/i }),
    );
    expect(screen.getByText('Solar Milk Chiller Tank')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /Procurement, LPOs & Warehouse/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Receive Goods \(GRN\)/i }),
    );
    expect(screen.getByText('155')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('tab', { name: /AP\/AR Vouchers & Imprest/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Approve & Post Voucher/i }),
    );
    expect(screen.getAllByText('Posted to GL').length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', { name: /Bank Reconciliation & Budgets/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Confirm & Lock Reconciliation/i }),
    );
    expect(screen.getByText('Reconciled')).toBeInTheDocument();
  });
});
