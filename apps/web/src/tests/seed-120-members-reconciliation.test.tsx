import { describe, expect, it } from 'vitest';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

describe('120-Member Seed Data — End-to-End Financial & Transaction Reconciliation', () => {
  it('seeds exactly 120 members and reconciles totals across Cooperative, Savings, Loans, Dividends & Annual Accounts', () => {
    const state = useKadunaDemoStore.getState();
    const {
      members,
      cooperatives,
      savingsTransactions,
      loans,
      dividendAllocations,
      accountSubmissions,
    } = state;

    expect(members).toHaveLength(120);
    expect(savingsTransactions).toHaveLength(120);
    expect(dividendAllocations).toHaveLength(120);

    const primaryCoop = cooperatives[0];
    const maleCount = members.filter((m) => m.gender === 'Male').length;
    const femaleCount = members.filter((m) => m.gender === 'Female').length;
    const sumShareCapital = members.reduce((s, m) => s + m.shareCapitalNaira, 0);
    const sumSavings = members.reduce(
      (s, m) => s + m.regularSavingsBalanceNaira + m.targetSavingsBalanceNaira,
      0,
    );
    const sumMemberLoans = members.reduce(
      (s, m) => s + m.activeLoanBalanceNaira,
      0,
    );

    expect(primaryCoop.totalMembers).toBe(120);
    expect(primaryCoop.maleMembers).toBe(maleCount);
    expect(primaryCoop.femaleMembers).toBe(femaleCount);
    expect(primaryCoop.maleMembers + primaryCoop.femaleMembers).toBe(120);
    expect(primaryCoop.shareCapitalNaira).toBe(sumShareCapital);
    expect(primaryCoop.totalSavingsNaira).toBe(sumSavings);
    expect(primaryCoop.activeLoanPortfolioNaira).toBe(sumMemberLoans);

    expect(accountSubmissions[0].memberSavingsNaira).toBe(sumSavings);
    expect(accountSubmissions[0].loanPortfolioNaira).toBe(sumMemberLoans);

    const disbursedLoanMemberIds = new Set(
      loans
        .filter((l) => l.status === 'Disbursed & Active')
        .map((l) => l.memberId),
    );
    for (const m of members) {
      if (m.activeLoanBalanceNaira > 0) {
        expect(disbursedLoanMemberIds.has(m.id)).toBe(true);
      }
    }
  });
});
