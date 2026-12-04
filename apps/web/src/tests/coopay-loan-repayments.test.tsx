import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CoopayDisbursementsScreen } from '@/features/coopay/components/coopay-disbursements-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/coophub/coopay/disbursements',
  useSearchParams: () => new URLSearchParams(),
}));

describe('CooPay Loan Repayments & Recovery (CP-19..CP-21)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-ADMIN',
        fullName: 'Regulator Treasury Officer',
        email: 'treasury@coophub.gov',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coophub',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'coopay.disbursements.manage',
          'coopay.escrow.release',
          'coopay.levies.pay',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('tracks issued, repaid, outstanding, part payment, and overdue obligations and posts a part payment', () => {
    render(<CoopayDisbursementsScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /Loan Repayments & Recovery/i }),
    );

    expect(screen.getByText(/Total Loans Issued Out/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Repaid to Date/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Outstanding Balance/i)).toBeInTheDocument();
    expect(screen.getByText(/3 Owing · 1 Part Payment/i)).toBeInTheDocument();

    const recordButtons = screen.getAllByRole('button', {
      name: /Record Repayment/i,
    });
    expect(recordButtons.length).toBe(3);

    // Record a 50% part payment on the third obligation (Pending 8,000,000)
    fireEvent.click(recordButtons[2]);
    expect(
      screen.getByRole('heading', {
        name: /Record Loan Repayment \(Full or Part Payment\)/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /50% Part Payment/i }));
    fireEvent.click(screen.getByRole('button', { name: /Post Repayment/i }));

    expect(screen.getByText(/3 Owing · 2 Part Payment/i)).toBeInTheDocument();
  });
});
