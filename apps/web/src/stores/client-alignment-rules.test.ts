import { describe, expect, it } from 'vitest';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';
import {
  computeMemberWithdrawableSavings,
  deriveCooperativeGovernanceMeta,
  PAYMENT_REJECTION_REASONS,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';

describe('Client Clarification Alignment Rules (Option 1)', () => {
  it('includes all canonical CooPHuB, Coopatrix, and Third-Party roles', () => {
    const expectedRoles = [
      'SUPER_ADMIN',
      'NATIONAL_REGULATOR',
      'STATE_DIRECTOR',
      'DEPUTY_REGISTRAR',
      'STATE_INSPECTOR',
      'ZONAL_COORDINATOR',
      'LOCAL_CAO',
      'UNION_CLUSTER_MANAGER',
      'CLEARING_HUB_OPERATOR',
      'TRAINING_ADMIN',
      'FUNDER',
      'SOCIETY_PRESIDENT',
      'TREASURER',
      'GENERAL_SECRETARY',
      'BOARD_MEMBER',
      'CREDIT_COMMITTEE',
      'SACCO_MANAGER',
      'FINANCE_OFFICER',
      'STORE_POS_SUPERVISOR',
      'COOPERATOR',
      'EXTERNAL_AUDITOR',
      'EMPLOYER_HR_OFFICER',
      'VENDOR',
      'LIQUIDATOR',
    ] as const;

    for (const role of expectedRoles) {
      expect(DEMO_ROLE_PERSONAS[role]).toBeDefined();
      expect(DEMO_ROLE_PERSONAS[role].roleLabel.length).toBeGreaterThan(0);
    }

    expect(DEMO_ROLE_PERSONAS.EXTERNAL_AUDITOR.isThirdPartySandbox).toBe(true);
    expect(DEMO_ROLE_PERSONAS.LIQUIDATOR.isThirdPartySandbox).toBe(true);
  });

  it('enforces the 1:1 Loan-to-Savings withdrawal collateral lock', () => {
    const store = useKadunaDemoStore.getState();
    store.resetKadunaDemo();
    const sampleMember = useKadunaDemoStore.getState().members[0];

    const lockedResult = computeMemberWithdrawableSavings(
      {
        ...sampleMember,
        regularSavingsBalanceNaira: 400000,
        activeLoanBalanceNaira: 450000,
      },
      1.0,
    );
    expect(lockedResult.isLockedByLoanRatio).toBe(true);
    expect(lockedResult.availableWithdrawableNaira).toBe(0);

    const unlockedResult = computeMemberWithdrawableSavings(
      {
        ...sampleMember,
        regularSavingsBalanceNaira: 600000,
        activeLoanBalanceNaira: 250000,
        guarantorEncumbranceNaira: 50000,
      },
      1.0,
    );
    expect(unlockedResult.isLockedByLoanRatio).toBe(false);
    expect(unlockedResult.availableWithdrawableNaira).toBe(300000);
  });

  it('supports Credit Committee Quorum Majority Voting (2 of 3 auto-approves)', () => {
    const store = useKadunaDemoStore.getState();
    store.resetKadunaDemo();

    const createdLoan = store.applyForLoan({
      memberId: store.members[0].id,
      productName: 'SME Working Capital & Poultry Feed Loan',
      purpose: 'Expansion of grain storage',
      principalAmountNaira: 300000,
      annualInterestRatePercent: 10,
      tenorMonths: 6,
      guarantorOneName: store.members[1].fullName,
      guarantorTwoName: store.members[2].fullName,
    });

    const vote1 = useKadunaDemoStore
      .getState()
      .castLoanCommitteeVote(createdLoan.id, {
        voterName: 'Deacon Samuel Obi',
        voterRole: 'Credit Committee Chair',
        decision: 'Approve',
        comment: 'Verified savings coverage',
      });
    expect(vote1.outcome).toBe('Pending');

    const vote2 = useKadunaDemoStore
      .getState()
      .castLoanCommitteeVote(createdLoan.id, {
        voterName: 'Hajiya Fatima Bello',
        voterRole: 'Credit Committee Member',
        decision: 'Approve',
        comment: 'Approved on quorum',
      });
    expect(vote2.quorumReached).toBe(true);
    expect(vote2.outcome).toBe('Approved');

    const updated = useKadunaDemoStore
      .getState()
      .loans.find((l) => l.id === createdLoan.id);
    expect(updated?.status).toBe('Approved by Credit Committee');
  });

  it('supports CooPay R01-R06 rejection reason codes, short-paid state, and receipt re-upload', () => {
    expect(Object.keys(PAYMENT_REJECTION_REASONS)).toEqual([
      'R01',
      'R02',
      'R03',
      'R04',
      'R05',
      'R06',
    ]);

    const store = useKadunaDemoStore.getState();
    store.resetKadunaDemo();
    const inv = store.levyInvoices[0];

    store.rejectLevyInvoice(inv.id, 'R03', 'Short by 25%', true);
    let current = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === inv.id);
    expect(current?.status).toBe('Short-Paid — Supplementary Required');
    expect(current?.rejectionReasonCode).toBe('R03');

    useKadunaDemoStore
      .getState()
      .reuploadLevyEvidence(inv.id, 'First Bank', 'FBN-SUPP-999');
    current = useKadunaDemoStore
      .getState()
      .levyInvoices.find((i) => i.id === inv.id);
    expect(current?.status).toBe('Bank Teller Evidence Uploaded');
    expect(current?.tellerNumber).toBe('FBN-SUPP-999');
  });

  it('derives 7-state cooperative lifecycle, Grade A-D rating, and two-stage KYC', () => {
    const coop = useKadunaDemoStore.getState().cooperatives[0];
    const meta = deriveCooperativeGovernanceMeta(coop);
    expect(meta.lifecycleStatus).toBe('Active');
    expect(meta.ratingGrade).toBe('Grade A');
    expect(meta.kycStage).toBe('KYC Verified');
  });
});
