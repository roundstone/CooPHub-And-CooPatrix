import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useAuthStore } from '@/stores/use-auth-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { SaccoLoansScreen } from '@/features/sacco/components/sacco-loans-screen';
import { DividendsEngineScreen } from '@/features/general-services/components/dividends-engine-screen';
import { AgmEvotingScreen } from '@/features/general-services/components/agm-evoting-screen';
import { HrPayrollScreen } from '@/features/hr-payroll/components/hr-payroll-screen';
import { FinancialReportsScreen } from '@/features/financial-management/components/financial-reports-screen';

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

describe('Kaduna Demo Chunk E — Loans, Year-End Dividends, HR/Payroll, Finance->CooPHuB & AGM E-Voting', () => {
  beforeEach(() => {
    useAuthStore.getState().switchRolePersona('SUPER_ADMIN');
    useKadunaDemoStore.getState().resetKadunaDemo();
  });

  it('Feature #10: completes full SACCO Loan lifecycle from Application -> Credit Committee Approval -> Disbursement -> Installment Repayment', () => {
    const created = useKadunaDemoStore.getState().applyForLoan({
      memberId: 'MEM-KD-004',
      productName: 'Dry-Season Agro-Input & Irrigation Facility',
      purpose: 'Ginger drying equipment and inputs',
      principalAmountNaira: 300000,
      annualInterestRatePercent: 12,
      tenorMonths: 6,
      guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
      guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
    });

    expect(created.status).toBe('Submitted — Pending Credit Committee');
    expect(created.schedule.length).toBe(6);

    useKadunaDemoStore
      .getState()
      .advanceLoanStatus(created.id, 'Approved by Credit Committee');
    expect(
      useKadunaDemoStore.getState().loans.find((l) => l.id === created.id)
        ?.status,
    ).toBe('Approved by Credit Committee');

    useKadunaDemoStore
      .getState()
      .advanceLoanStatus(created.id, 'Disbursed & Active');
    expect(
      useKadunaDemoStore.getState().loans.find((l) => l.id === created.id)
        ?.status,
    ).toBe('Disbursed & Active');

    useKadunaDemoStore.getState().postLoanRepayment(created.id, 1);
    const afterRepay = useKadunaDemoStore
      .getState()
      .loans.find((l) => l.id === created.id);
    expect(afterRepay?.amountPaidNaira).toBeGreaterThan(0);
    expect(afterRepay?.schedule[0].status).toBe('Paid');
  });

  it('Feature #11: recalculates Year-End Dividends at AGM-approved rate and disburses into member savings and share accounts', () => {
    const member0Before = useKadunaDemoStore.getState().members[0];
    const savingsBefore = member0Before.regularSavingsBalanceNaira;

    useKadunaDemoStore
      .getState()
      .runYearEndDividend(20, 'Credit to Savings Account');
    const alloc0 = useKadunaDemoStore.getState().dividendAllocations[0];
    expect(alloc0.grossDividendNaira).toBe(
      Math.round(member0Before.shareCapitalNaira * 0.2),
    );

    useKadunaDemoStore.getState().disburseDividends();
    const member0After = useKadunaDemoStore.getState().members[0];
    expect(member0After.regularSavingsBalanceNaira).toBe(
      savingsBefore + alloc0.totalPayoutNaira,
    );
  });

  it('Feature #12 & #14: runs Monthly Payroll for December 2026 and casts live AGM E-Vote updating resolution tally', () => {
    useKadunaDemoStore.getState().runMonthlyPayroll('December 2026');
    expect(useKadunaDemoStore.getState().payrollMonthLabel).toBe(
      'December 2026',
    );

    const res2Before = useKadunaDemoStore.getState().agmResolutions[1];
    const yesBefore = res2Before.yesVotes;
    useKadunaDemoStore.getState().castAgmVote(res2Before.id, 'Yes');
    const res2After = useKadunaDemoStore.getState().agmResolutions[1];
    expect(res2After.yesVotes).toBe(yesBefore + 1);
    expect(res2After.userCastChoice).toBe('Yes');
  });

  it('Feature #13: transmits Audited Financial Return from Coopatrix directly into CooPHuB Account Submissions', () => {
    const record = useKadunaDemoStore.getState().submitAnnualReturnFromCoopatrix({
      financialYear: 'FY 2026/2027',
      totalRevenueNaira: 92000000,
      netSurplusNaira: 16400000,
      totalAssetsNaira: 118000000,
      memberSavingsNaira: 54000000,
      loanPortfolioNaira: 35000000,
      externalAuditorFirm: 'Danladi, Bako & Co. (Chartered Accountants)',
      submittedBy: 'Mr. Yohanna Auta (Treasurer)',
    });

    expect(record.status).toBe('Submitted');
    expect(record.sourceChannel).toBe('Coopatrix Direct Financial Transmission');
    const existsOnCoophub = useKadunaDemoStore
      .getState()
      .accountSubmissions.some((s) => s.financialYear === 'FY 2026/2027');
    expect(existsOnCoophub).toBe(true);
  });

  it('renders all 5 Chunk E screens cleanly and executes live interactive actions', () => {
    render(<SaccoLoansScreen />);
    expect(
      screen.getByText(
        /SACCO Loans, Credit Committee Appraisal & Repayment Ledger/i,
      ),
    ).toBeInTheDocument();

    render(<DividendsEngineScreen />);
    expect(
      screen.getByText(
        /Year-End Surplus Appropriation & Dividend Distribution Run/i,
      ),
    ).toBeInTheDocument();

    render(<HrPayrollScreen />);
    expect(
      screen.getByText(
        /Staff Directory, Monthly Payroll Run & Official Naira Payslips/i,
      ),
    ).toBeInTheDocument();

    render(<FinancialReportsScreen />);
    expect(
      screen.getByText(
        /Financial Statements, Balance Sheet & CooPHuB Regulatory Returns/i,
      ),
    ).toBeInTheDocument();

    render(<AgmEvotingScreen />);
    expect(
      screen.getByText(
        /Annual General Meeting \(AGM\) Notice & Live Electronic Voting/i,
      ),
    ).toBeInTheDocument();

    const voteButtons = screen.getAllByRole('button', { name: /Vote Yes/i });
    fireEvent.click(voteButtons[1]);

    // Confirm 2FA OTP modal opens and casts vote upon verification
    const autoFillBtn = screen.getByRole('button', { name: /Auto-fill code/i });
    fireEvent.click(autoFillBtn);
    const verifyCastBtn = screen.getByRole('button', {
      name: /Verify OTP & Cast/i,
    });
    fireEvent.click(verifyCastBtn);

    expect(
      useKadunaDemoStore.getState().agmResolutions[1].userCastChoice,
    ).toBe('Yes');
  }, 15000);
});
