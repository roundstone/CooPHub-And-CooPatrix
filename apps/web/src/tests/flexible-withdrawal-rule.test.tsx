import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SaccoSavingsScreen } from '@/features/sacco/components/sacco-savings-screen';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  computeMemberWithdrawableSavings,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/coopatrix/sacco',
  useSearchParams: () => new URLSearchParams(),
}));

describe('Flexible Per-Member Withdrawal & Collateral Rule', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        id: 'USR-SACCO',
        fullName: 'SACCO Credit Officer',
        email: 'sacco@zazzaucoop.ng',
        phone: '+234 800 000 0000',
        role: 'SUPER_ADMIN',
        roleLabel: 'Super Admin',
        defaultPlatform: 'coopatrix',
        allowedPlatforms: ['coophub', 'coopatrix'],
        countryId: 'NG',
        permissions: [
          'sacco.teller.post',
          'sacco.products.manage',
          'finance.manage',
        ],
      },
    });
    useContextScopeStore.getState().setActiveCountry('NG');
  });

  it('computes default 1:1 rule and allows configuring Target Savings + Income + Guarantor Cover per member', () => {
    const firstMember = useKadunaDemoStore.getState().members[0];
    const baseResult = computeMemberWithdrawableSavings(firstMember);
    expect(baseResult.appliedRule.ratioLimit).toBe(1.0);

    render(<SaccoSavingsScreen />);

    fireEvent.click(screen.getByRole('button', { name: /Configure Rule/i }));
    expect(
      screen.getByRole('heading', {
        name: /Configure Member Withdrawal & Collateral Rule/i,
      }),
    ).toBeInTheDocument();

    const targetCheckbox = screen.getByLabelText(/Include Target Savings/i);
    fireEvent.click(targetCheckbox);

    fireEvent.change(screen.getByLabelText(/Reliable Income Allowance/i), {
      target: { value: '300000' },
    });
    fireEvent.change(screen.getByLabelText(/Guarantor Cover Offset/i), {
      target: { value: '200000' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Save Rule for Member/i }),
    );

    const updatedMember = useKadunaDemoStore
      .getState()
      .members.find((m) => m.id === firstMember.id)!;
    expect(updatedMember.withdrawalRule?.includeTargetSavings).toBe(true);
    expect(updatedMember.withdrawalRule?.verifiedIncomeAllowanceNaira).toBe(
      300000,
    );
    expect(updatedMember.withdrawalRule?.externalGuarantorCoverNaira).toBe(
      200000,
    );
  });
});
