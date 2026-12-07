'use client';

import * as React from 'react';
import { CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type { KadunaLoanRecord } from '@/stores/use-kaduna-demo-store';

interface LoanRepaymentScheduleProps {
  loan: KadunaLoanRecord;
  currencySymbol: string;
  canPostRepayment: boolean;
  onPostRepayment: (loanId: string, installmentNumber: number) => void;
}

export function LoanRepaymentSchedule({
  loan,
  currencySymbol,
  canPostRepayment,
  onPostRepayment,
}: LoanRepaymentScheduleProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <CalendarClock className="h-4 w-4 text-primary" />
          Amortization &amp; Installment Repayment Schedule
        </h4>
        <span className="font-mono text-[11px] text-muted-foreground">
          {loan.schedule.filter((r) => r.status === 'Paid').length} /{' '}
          {loan.schedule.length} Paid
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Loan Repayment Schedule"
        className="overflow-x-auto rounded-xl border border-border/80"
      >
        <table className="w-full border-collapse text-start text-xs">
          <thead>
            <tr className="border-b border-border bg-card-subtle/60 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="py-2.5 ps-3 pe-2 text-start">#</th>
              <th className="px-2 py-2.5 text-start">Due Date</th>
              <th className="px-2 py-2.5 text-end">Installment</th>
              <th className="px-2 py-2.5 text-start">Status</th>
              <th className="py-2.5 ps-2 pe-3 text-end">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loan.schedule.map((row) => (
              <tr key={row.installmentNumber}>
                <td className="py-2.5 ps-3 pe-2 font-mono font-semibold text-muted-foreground">
                  #{row.installmentNumber}
                </td>
                <td className="px-2 py-2.5 font-mono text-foreground">
                  {row.dueDate}
                </td>
                <td className="px-2 py-2.5 text-end font-mono tabular-nums font-semibold">
                  {formatCurrency(
                    row.totalInstallmentNaira,
                    currencySymbol,
                    0,
                  )}
                </td>
                <td className="px-2 py-2.5">
                  <StatusBadge
                    label={row.status}
                    tone={
                      row.status === 'Paid'
                        ? 'success'
                        : row.status === 'Due Next'
                          ? 'warning'
                          : 'info'
                    }
                  />
                </td>
                <td className="py-2.5 ps-2 pe-3 text-end">
                  {row.status === 'Paid' ? (
                    <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                      {row.receiptRef ?? 'Settled'}
                    </span>
                  ) : loan.status === 'Disbursed & Active' &&
                    canPostRepayment ? (
                    <Button
                      type="button"
                      variant={
                        row.status === 'Due Next' ? 'default' : 'outline'
                      }
                      size="sm"
                      className="h-7 px-2.5 text-[11px]"
                      onClick={() => {
                        onPostRepayment(loan.id, row.installmentNumber);
                        toast.success(
                          `Posted Installment #${row.installmentNumber} (${formatCurrency(row.totalInstallmentNaira, currencySymbol, 0)}) for ${loan.loanNumber}.`,
                        );
                      }}
                    >
                      Post Repayment
                    </Button>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">
                      Pending Disbursement
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
