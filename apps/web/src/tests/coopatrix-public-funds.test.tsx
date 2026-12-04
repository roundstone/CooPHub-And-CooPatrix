import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HirePurchaseInsuranceSyncScreen } from '@/features/general-services/components/hire-purchase-insurance-sync-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/coopatrix/general-services/extended',
  useSearchParams: () => new URLSearchParams(),
}));

describe('CooPHuB Public Funds for Coopatrix Members (IN-01..IN-02)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-COOP-OP',
        fullName: 'Cooperative Manager',
        email: 'manager@zazzaucoop.ng',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coopatrix',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'general_services.manage',
          'finance.manage',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('allows a Coopatrix member to apply for an open CooPHuB public fund and approve/disburse it', () => {
    render(<HirePurchaseInsuranceSyncScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /CooPHuB Funds & On-Lending Sync/i }),
    );

    expect(
      screen.getByText(/Open CooPHuB Public Funds Available to Members/i),
    ).toBeInTheDocument();

    const applyButtons = screen.getAllByRole('button', {
      name: /Apply for Fund/i,
    });
    expect(applyButtons.length).toBeGreaterThanOrEqual(2);

    fireEvent.click(applyButtons[0]);
    expect(
      screen.getByRole('heading', { name: /Apply for CooPHuB Public Fund/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Requested Amount/i), {
      target: { value: '300000' },
    });
    fireEvent.change(screen.getByLabelText(/Utilization Purpose/i), {
      target: { value: 'Improved maize seeds and drip irrigation pipes' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Submit Fund Application/i }),
    );

    expect(
      screen.getByText(/Improved maize seeds and drip irrigation pipes/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Submitted — Pending Committee/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Approve & Disburse/i }),
    );
    expect(screen.getByText(/Approved & Disbursed/i)).toBeInTheDocument();
  });
});
