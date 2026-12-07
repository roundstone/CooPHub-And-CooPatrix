'use client';

import * as React from 'react';
import { StatusBadge, TablePagination } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { KadunaLoanRecord } from '@/stores/use-kaduna-demo-store';
import { getLoanTone } from './loan-helpers';

interface LoanPortfolioTableProps {
  loans: KadunaLoanRecord[];
  totalFilteredCount: number;
  selectedLoanId: string;
  currencySymbol: string;
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onSelectLoan: (loanId: string) => void;
  onPageChange: (page: number) => void;
}

export function LoanPortfolioTable({
  loans,
  totalFilteredCount,
  selectedLoanId,
  currencySymbol,
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onSelectLoan,
  onPageChange,
}: LoanPortfolioTableProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-6 space-y-3">
      <div className="flex items-center justify-between border-b border-border/70 pb-3">
        <h2 className="text-sm font-semibold text-foreground">
          Loan Portfolio &amp; Approval Queue ({totalFilteredCount})
        </h2>
        <span className="text-xs text-muted-foreground">
          Select a loan to approve, disburse, or post repayment
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Member Loan Portfolio Table"
        className="overflow-x-auto"
      >
        <table className="w-full border-collapse text-start text-xs">
          <thead>
            <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="py-3 ps-3 pe-2 text-start">
                Loan Ref &amp; Borrower
              </th>
              <th className="px-2.5 py-3 text-end">Principal</th>
              <th className="px-2.5 py-3 text-end">Balance</th>
              <th className="py-3 ps-2 pe-3 text-start">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loans.map((loan) => {
              const isSelected = selectedLoanId === loan.id;
              return (
                <tr
                  key={loan.id}
                  onClick={() => onSelectLoan(loan.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary/10' : 'hover:bg-card-subtle/60'
                  }`}
                >
                  <th
                    scope="row"
                    className="py-3.5 ps-3 pe-2 text-start font-medium text-foreground"
                  >
                    <span className="font-mono text-xs font-bold text-primary">
                      {loan.loanNumber}
                    </span>
                    <p className="font-semibold text-foreground">
                      {loan.memberName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {loan.productName} ·{' '}
                      <span className="font-medium text-foreground">
                        {(loan.loanFundingSource ?? 'INTERNAL') === 'INTERNAL'
                          ? 'Internal Fund'
                          : 'External Fund'}
                      </span>
                    </p>
                  </th>
                  <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold">
                    {formatCurrency(
                      loan.principalAmountNaira,
                      currencySymbol,
                      0,
                    )}
                    <p className="text-[10px] text-muted-foreground">
                      {loan.tenorMonths}m @ {loan.annualInterestRatePercent}%
                    </p>
                  </td>
                  <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-foreground">
                    {formatCurrency(
                      loan.outstandingBalanceNaira,
                      currencySymbol,
                      0,
                    )}
                  </td>
                  <td className="py-3.5 ps-2 pe-3">
                    <StatusBadge
                      label={loan.status}
                      tone={getLoanTone(loan.status)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <TablePagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={onPageChange}
        itemLabel="loans"
      />
    </div>
  );
}
