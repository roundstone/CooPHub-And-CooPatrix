import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { SaccoLoansScreen } from '@/features/sacco/components/sacco-loans-screen';
import { CoopayDisbursementsScreen } from '@/features/coopay/components/coopay-disbursements-screen';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/coopatrix/sacco/loans',
}));

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 600, height: 300 }}>{children}</div>
    ),
  };
});

describe('SACCO Internal Loan Interest Policies & Internal vs External Funding Source', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('creates and updates Internal Loan Interest Policies and persists internal vs external funding source on loans', () => {
    const storeBefore = useKadunaDemoStore.getState();
    expect(storeBefore.internalLoanPolicies.length).toBeGreaterThanOrEqual(3);

    const newPolicy = storeBefore.addInternalLoanPolicy({
      name: 'Member Emergency Relief Policy',
      interestRatePercent: 5,
      interestMethod: 'Flat',
      maxTenorMonths: 6,
      savingsMultiplier: 2,
      isActive: true,
      description: 'Internal cooperative welfare loan with no regulator consent.',
    });

    expect(newPolicy.id).toBeTruthy();
    expect(
      useKadunaDemoStore
        .getState()
        .internalLoanPolicies.some((p) => p.id === newPolicy.id),
    ).toBe(true);

    useKadunaDemoStore
      .getState()
      .updateInternalLoanPolicy(newPolicy.id, { interestRatePercent: 4.5 });

    const updatedPolicy = useKadunaDemoStore
      .getState()
      .internalLoanPolicies.find((p) => p.id === newPolicy.id);
    expect(updatedPolicy?.interestRatePercent).toBe(4.5);

    const internalLoan = useKadunaDemoStore.getState().applyForLoan({
      memberId: 'MEM-KD-004',
      productName: 'Dry-Season Agro-Input & Irrigation Facility',
      purpose: 'Internal emergency member support',
      principalAmountNaira: 150000,
      annualInterestRatePercent: updatedPolicy?.interestRatePercent ?? 4.5,
      tenorMonths: 6,
      guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
      guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
      loanFundingSource: 'INTERNAL',
      internalPolicyId: newPolicy.id,
      internalPolicyName: newPolicy.name,
    });

    expect(internalLoan.loanFundingSource).toBe('INTERNAL');
    expect(internalLoan.internalPolicyId).toBe(newPolicy.id);
    expect(internalLoan.internalPolicyName).toBe('Member Emergency Relief Policy');

    const externalLoan = useKadunaDemoStore.getState().applyForLoan({
      memberId: 'MEM-KD-004',
      productName: 'Commercial Off-Taker Equipment Loan',
      purpose: 'External bank intervention facility',
      principalAmountNaira: 400000,
      annualInterestRatePercent: 14,
      tenorMonths: 12,
      guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
      guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
      loanFundingSource: 'EXTERNAL',
    });

    expect(externalLoan.loanFundingSource).toBe('EXTERNAL');
    expect(externalLoan.internalPolicyId).toBeUndefined();
  });

  it('renders Internal Loan Policies & Products tab, creates a policy and internal product via UI, and applies an internal loan using it', () => {
    render(<SaccoLoansScreen />);

    // Switch to Internal Loan Policies & Products tab
    fireEvent.click(
      screen.getByRole('tab', { name: /Internal Loan Policies & Products/i }),
    );

    expect(
      screen.getByText(/Cooperative Treasury Governance · No Regulator Consent Needed/i),
    ).toBeInTheDocument();

    // Open Add Internal Loan Policy form
    fireEvent.click(
      screen.getByRole('button', { name: /Add Internal Loan Policy/i }),
    );

    fireEvent.change(
      screen.getByPlaceholderText(/e\.g\. Dry-Season Member Revolving Policy/i),
      { target: { value: 'Dry Season Internal Policy' } },
    );
    fireEvent.change(
      screen.getByPlaceholderText(
        /Describe eligibility or internal treasury terms/i,
      ),
      { target: { value: 'Cooperative internal-only dry season support' } },
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Create Internal Policy/i }),
    );

    expect(
      useKadunaDemoStore
        .getState()
        .internalLoanPolicies.some(
          (p) => p.name === 'Dry Season Internal Policy',
        ),
    ).toBe(true);

    // Open Add Internal Loan Product form and create a product linked to a policy
    fireEvent.click(
      screen.getByRole('button', { name: /Add Internal Loan Product/i }),
    );

    fireEvent.change(
      screen.getByPlaceholderText(/e\.g\. Internal Member School Fees Loan/i),
      { target: { value: 'Internal School & Farm Support Product' } },
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Create Internal Product/i }),
    );

    const createdProd = useKadunaDemoStore
      .getState()
      .loanProducts.find(
        (p) => p.name === 'Internal School & Farm Support Product',
      );
    expect(createdProd).toBeTruthy();
    expect(createdProd?.fundingSource).toBe('INTERNAL');
    expect(createdProd?.internalPolicyId).toBeTruthy();

    // Switch back to Loan Portfolio & Applications tab
    fireEvent.click(
      screen.getByRole('tab', { name: /Loan Portfolio & Applications/i }),
    );

    // Open New Loan Application form
    fireEvent.click(
      screen.getByRole('button', { name: /New Loan Application/i }),
    );

    expect(
      screen.getByText(/Internal Fund · No Regulator Consent/i),
    ).toBeInTheDocument();

    // Rate and tenor are editable and pre-filled from the selected product's policy
    const rateInput = document.getElementById('loan-rate') as HTMLInputElement;
    const tenorInput = document.getElementById(
      'loan-tenor',
    ) as HTMLInputElement;
    expect(rateInput.disabled).toBe(false);
    expect(tenorInput.disabled).toBe(false);
    fireEvent.change(rateInput, { target: { value: '9.5' } });

    const purposeInput = document.getElementById(
      'loan-purpose',
    ) as HTMLInputElement;
    fireEvent.change(purposeInput, {
      target: { value: 'Internal member irrigation loan' },
    });

    const loansBefore = useKadunaDemoStore.getState().loans.length;
    fireEvent.click(
      screen.getByRole('button', { name: /Submit to Credit Committee/i }),
    );

    const loansAfter = useKadunaDemoStore.getState().loans;
    expect(loansAfter.length).toBe(loansBefore + 1);
    expect(loansAfter[0].loanFundingSource).toBe('INTERNAL');
    expect(loansAfter[0].productName).toBe(
      'Internal School & Farm Support Product',
    );
    expect(loansAfter[0].annualInterestRatePercent).toBe(9.5);
    expect(loansAfter[0].internalPolicyName).toBeTruthy();
  });

  it('shares Loan Policies & Products UI with CooPHuB regulator disbursements to manage external policies and products', () => {
    render(<CoopayDisbursementsScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /Loan Policies & Products/i }),
    );

    expect(
      screen.getByText(/CooPHuB Regulator Policy Governance/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Add Regulator Loan Policy/i }),
    );
    fireEvent.change(
      screen.getByPlaceholderText(/e\.g\. Dry-Season Member Revolving Policy/i),
      { target: { value: 'State Youth Agri-Credit Policy' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Create Regulator Policy/i }),
    );

    expect(
      useKadunaDemoStore
        .getState()
        .externalLoanPolicies.some(
          (p) => p.name === 'State Youth Agri-Credit Policy',
        ),
    ).toBe(true);

    fireEvent.click(
      screen.getByRole('button', { name: /Add External Loan Product/i }),
    );
    fireEvent.change(
      screen.getByPlaceholderText(
        /e\.g\. Dry-Season Intervention Revolving Loan/i,
      ),
      { target: { value: 'State Youth Greenhouse Revolving Facility' } },
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Create External Product/i }),
    );

    const createdExtProd = useKadunaDemoStore
      .getState()
      .loanProducts.find(
        (p) => p.name === 'State Youth Greenhouse Revolving Facility',
      );
    expect(createdExtProd).toBeTruthy();
    expect(createdExtProd?.fundingSource).toBe('EXTERNAL');
    expect(createdExtProd?.internalPolicyId).toBeTruthy();
  });

  it('receives non-repayable grants disbursed from CooPHuB CooPay and tracks milestone utilization without repayment', () => {
    // Regulator disburses a Direct Non-Repayable Grant from CooPHuB CooPay
    const disbursedGrant = useKadunaDemoStore.getState().addCooperativeGrant({
      programTitle: 'CooPHuB Dairy Cold-Chain Matching Grant',
      programControlNumber: 'FND-NG-KD-2026-099',
      funderName: 'CooPHuB Intervention Desk',
      recipientType: 'Cooperative',
      recipientName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
      amountNaira: 1000000,
      purpose: 'Direct non-repayable cold-chain equipment grant',
      milestoneLabels: ['Equipment Delivery', 'Commissioning'],
    });
    expect(disbursedGrant.isRepayable).toBe(false);
    expect(disbursedGrant.status).toBe('Approved — Pending Collection');

    render(<SaccoLoansScreen />);

    fireEvent.click(
      screen.getByRole('tab', { name: /Grants Received & Tracking/i }),
    );

    expect(
      screen.getByText(/CooPay Grants Received · Non-Repayable Use of Funds/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Record \/ Collect Grant/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Collect Grant Funds/i }),
    );
    expect(
      useKadunaDemoStore.getState().grants[0].status,
    ).toBe('Collected & Active');

    const utilizeButtons = screen.getAllByRole('button', {
      name: /Record Utilization/i,
    });
    fireEvent.click(utilizeButtons[0]);

    const afterMilestone = useKadunaDemoStore.getState().grants[0];
    expect(afterMilestone.utilizedAmountNaira).toBeGreaterThan(0);
    expect(afterMilestone.remainingBalanceNaira).toBeLessThan(
      afterMilestone.amountNaira,
    );

    // Distribute remaining grant balance to a cooperative member
    fireEvent.click(
      screen.getByRole('button', { name: /Distribute to Member/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Disburse Non-Repayable Grant/i }),
    );

    const afterDist = useKadunaDemoStore.getState().grants[0];
    expect((afterDist.memberDistributions ?? []).length).toBe(1);
    expect(afterDist.utilizedAmountNaira).toBeGreaterThan(
      afterMilestone.utilizedAmountNaira,
    );
  });

  it('computes composite insurance premium, admin fee markup, and net disbursement before payout', () => {
    const withDeductions = useKadunaDemoStore.getState().applyForLoan({
      memberId: 'MEM-KD-004',
      productName: 'Dry-Season Agro-Input & Irrigation Facility',
      purpose: 'Regulator pass-on loan with 2% admin markup',
      principalAmountNaira: 500000,
      annualInterestRatePercent: 12,
      tenorMonths: 6,
      guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
      guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
      loanFundingSource: 'EXTERNAL',
      includeCompositeInsurance: true,
      insuranceRatePercent: 1.2,
      adminFeeMarkupPercent: 2,
    });

    expect(withDeductions.insurancePremiumNaira).toBe(6000);
    expect(withDeductions.adminFeeAmountNaira).toBe(10000);
    expect(withDeductions.netDisbursedNaira).toBe(484000);

    const withoutInsurance = useKadunaDemoStore.getState().applyForLoan({
      memberId: 'MEM-KD-004',
      productName: 'Internal Member Welfare & Emergency Loan',
      purpose: 'Internal loan without composite insurance',
      principalAmountNaira: 500000,
      annualInterestRatePercent: 6,
      tenorMonths: 3,
      guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
      guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
      loanFundingSource: 'INTERNAL',
      includeCompositeInsurance: false,
      adminFeeMarkupPercent: 0,
    });

    expect(withoutInsurance.insurancePremiumNaira).toBe(0);
    expect(withoutInsurance.adminFeeAmountNaira).toBe(0);
    expect(withoutInsurance.netDisbursedNaira).toBe(500000);
  });
});
