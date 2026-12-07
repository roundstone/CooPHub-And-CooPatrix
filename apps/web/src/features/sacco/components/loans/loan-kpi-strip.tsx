'use client';

import * as React from 'react';
import { formatCurrency } from '@/lib/utils/formatters';

interface LoanKpiStripProps {
  totalPortfolioPrincipal: number;
  totalOutstandingBalance: number;
  totalCollected: number;
  loanCount: number;
  pendingApprovalCount: number;
  currencySymbol: string;
}

export function LoanKpiStrip({
  totalPortfolioPrincipal,
  totalOutstandingBalance,
  totalCollected,
  loanCount,
  pendingApprovalCount,
  currencySymbol,
}: LoanKpiStripProps) {
  return (
    <section
      aria-label="SACCO Loan Portfolio Metrics"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
    >
      <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Total Loan Principal Originated
          </span>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
            {formatCurrency(totalPortfolioPrincipal, currencySymbol, 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Across {loanCount} member credit facilities
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Outstanding Loan Portfolio
          </span>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
            {formatCurrency(totalOutstandingBalance, currencySymbol, 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Principal + scheduled interest receivable
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Total Interest &amp; Principal Collected
          </span>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(totalCollected, currencySymbol, 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Posted directly to member loan ledger
          </p>
        </div>

        <div className="p-5">
          <span className="text-xs font-medium text-muted-foreground">
            Credit Committee &amp; Disbursement Queue
          </span>
          <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
            {pendingApprovalCount}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Awaiting committee approval or disbursement
          </p>
        </div>
      </div>
    </section>
  );
}
