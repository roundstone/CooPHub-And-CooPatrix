import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { CoopatrixSetupScreen } from '@/features/coopatrix-setup/components/coopatrix-setup-screen';
import { MembershipDirectoryScreen } from '@/features/membership/components/membership-directory-screen';
import { SaccoSavingsScreen } from '@/features/sacco/components/sacco-savings-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/coopatrix/setup',
}));

describe('Kaduna Demo Chunk D — Coopatrix Cooperative Setup, Membership 360 & SACCO Savings', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('updates Coopatrix cooperative setup, enabled Bouquet modules, and share class parameters', () => {
    useKadunaDemoStore.getState().updateCoopatrixSetup({
      ordinaryShareParValueNaira: 2000,
      minimumOrdinaryShares: 60,
      entranceFeeNaira: 10000,
    });

    const setup = useKadunaDemoStore.getState().coopatrixSetup;
    expect(setup.ordinaryShareParValueNaira).toBe(2000);
    expect(setup.minimumOrdinaryShares).toBe(60);
    expect(setup.entranceFeeNaira).toBe(10000);
  });

  it('enrolls a new Kaduna member with KYC, entrance fee, and share subscription and updates cooperative member count', () => {
    const initialMemberCount = useKadunaDemoStore.getState().members.length;
    const initialCoopTotal =
      useKadunaDemoStore.getState().cooperatives[0].totalMembers;

    const created = useKadunaDemoStore.getState().addMember({
      fullName: 'Hajiya Fatima Suleiman',
      gender: 'Female',
      phone: '+234 803 614 9201',
      email: 'fatima.suleiman@zazzausunrise.org.ng',
      wardName: 'Unguwan Rimi Ward',
      lgaName: 'Kaduna North LGA',
      occupation: 'Irrigated Vegetable & Rice Agronomist',
      nationalIdNin: '63918273645',
      bvnMasked: '2274••••318',
      kycStatus: 'Verified',
      entranceFeePaidNaira: 5000,
      sharesSubscribedCount: 80,
      shareCapitalNaira: 80000,
      targetSavingsGoalName: 'Dry-Season Solar Drip Irrigation Target Savings',
      targetSavingsGoalAmountNaira: 450000,
      nextOfKinName: 'Alhaji Suleiman Musa',
      nextOfKinRelationship: 'Spouse',
      nextOfKinPhone: '+234 803 719 5502',
    });

    expect(created.memberNumber).toBe('ZSM-2026-00121');
    expect(useKadunaDemoStore.getState().members.length).toBe(
      initialMemberCount + 1,
    );
    expect(
      useKadunaDemoStore.getState().cooperatives[0].totalMembers,
    ).toBe(initialCoopTotal + 1);
  });

  it('posts a savings deposit across Counter Cash, Bank Transfer, or Salary Deduction and updates member running balance', () => {
    const targetMember = useKadunaDemoStore.getState().members[0];
    const balanceBefore = targetMember.regularSavingsBalanceNaira;

    const tx = useKadunaDemoStore.getState().postSavingsDeposit({
      memberId: targetMember.id,
      accountType: 'Regular Compulsory Savings',
      channel: 'Counter Cash',
      amountNaira: 65000,
      narration: 'Counter cash monthly thrift deposit',
      postedBy: 'Miss Hannatu Yakubu',
    });

    expect(tx.runningBalanceNaira).toBe(balanceBefore + 65000);
    const updatedMember = useKadunaDemoStore
      .getState()
      .members.find((m) => m.id === targetMember.id);
    expect(updatedMember?.regularSavingsBalanceNaira).toBe(
      balanceBefore + 65000,
    );
  });

  it('renders CoopatrixSetupScreen, MembershipDirectoryScreen (with 360 profile), and SaccoSavingsScreen', () => {
    render(<CoopatrixSetupScreen />);
    expect(
      screen.getByText(
        /Cooperative ERP Setup, Bouquet Modules & Share Classes/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Select Primary Cooperative Sector & Financial Year-End/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Next: Bouquet of Preference Modules/i }),
    );
    expect(
      screen.getAllByText(/Enable Operational Modules/i).length,
    ).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('button', { name: /Next: Share Classes & Thresholds/i }),
    );
    expect(
      screen.getByRole('button', {
        name: /Save Cooperative Setup & Share Classes/i,
      }),
    ).toBeInTheDocument();

    render(<MembershipDirectoryScreen />);
    expect(
      screen.getByText(
        /Cooperative Membership Registry, KYC Onboarding & Member 360° Profile/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Alhaji Kabiru Bello/i).length,
    ).toBeGreaterThan(0);

    render(<SaccoSavingsScreen />);
    expect(
      screen.getByText(
        /SACCO Savings, Deposit Posting & Target Savings Ledger/i,
      ),
    ).toBeInTheDocument();

    const postBtn = screen.getByRole('button', {
      name: /Post Deposit/i,
    });
    fireEvent.click(postBtn);
    expect(screen.getAllByText(/DEP-KD-2026-/i).length).toBeGreaterThan(4);
  });
});
