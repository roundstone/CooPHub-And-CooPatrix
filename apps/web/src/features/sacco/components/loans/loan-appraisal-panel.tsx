'use client';

import * as React from 'react';
import { Banknote, CalendarClock, History, Printer, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge, WorkflowStatusTimeline } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  KadunaLoanRecord,
  LoanCommitteeVote,
} from '@/stores/use-kaduna-demo-store';
import { buildLoanTimeline, getLoanTone } from './loan-helpers';
import { LoanCommitteeControls } from './loan-committee-controls';
import { LoanRepaymentSchedule } from './loan-repayment-schedule';

interface LoanAppraisalPanelProps {
  loan: KadunaLoanRecord;
  currencySymbol: string;
  canApproveCommittee: boolean;
  canDisburseManager: boolean;
  canPostRepayment: boolean;
  onPrintOpen: () => void;
  onDisburseOtpOpen: () => void;
  onCastCommitteeVote: (
    loanId: string,
    vote: Omit<LoanCommitteeVote, 'votedAt'>,
  ) => { outcome: string };
  onPostRepayment: (loanId: string, installmentNumber: number) => void;
}

export function LoanAppraisalPanel({
  loan,
  currencySymbol,
  canApproveCommittee,
  canDisburseManager,
  canPostRepayment,
  onPrintOpen,
  onDisburseOtpOpen,
  onCastCommitteeVote,
  onPostRepayment,
}: LoanAppraisalPanelProps) {
  const [detailTab, setDetailTab] = React.useState<'schedule' | 'history'>(
    'schedule',
  );
  const timelineEntries = React.useMemo(() => buildLoanTimeline(loan), [loan]);

  return (
    <div className="space-y-5 lg:col-span-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-primary">
                {loan.loanNumber}
              </span>
              <StatusBadge label={loan.status} tone={getLoanTone(loan.status)} />
              <StatusBadge
                label={
                  (loan.loanFundingSource ?? 'INTERNAL') === 'INTERNAL'
                    ? 'Internal Loan (No Regulator Consent)'
                    : 'External / Intervention Fund'
                }
                tone={
                  (loan.loanFundingSource ?? 'INTERNAL') === 'INTERNAL'
                    ? 'success'
                    : 'info'
                }
              />
            </div>
            <h3 className="mt-1 text-base font-bold text-foreground">
              {loan.memberName} ({loan.memberNumber})
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {loan.productName}
              {loan.internalPolicyName
                ? ` · Policy: ${loan.internalPolicyName}`
                : ''}{' '}
              — {loan.purpose}
            </p>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={onPrintOpen}>
            <Printer className="me-1.5 h-3.5 w-3.5" />
            Print Offer / Schedule
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
            <span className="text-[11px] text-muted-foreground">
              Principal + Interest
            </span>
            <p className="mt-1 font-mono text-sm font-bold text-foreground">
              {formatCurrency(loan.totalRepayableNaira, currencySymbol, 0)}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
            <span className="text-[11px] text-muted-foreground">Total Repaid</span>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(loan.amountPaidNaira, currencySymbol, 0)}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
            <span className="text-[11px] text-muted-foreground">
              Outstanding Balance
            </span>
            <p className="mt-1 font-mono text-sm font-bold text-foreground">
              {formatCurrency(loan.outstandingBalanceNaira, currencySymbol, 0)}
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Selected loan appraisal sections"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={detailTab === 'schedule'}
            onClick={() => setDetailTab('schedule')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              detailTab === 'schedule'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Appraisal &amp; Schedule
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={detailTab === 'history'}
            onClick={() => setDetailTab('history')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              detailTab === 'history'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Appraisal &amp; Disbursement History ({timelineEntries.length})
          </button>
        </div>

        {detailTab === 'schedule' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-border/80 bg-card-subtle/30 p-3.5 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                <Users className="h-3.5 w-3.5 text-primary" />
                Pledged Cooperator Guarantors
              </span>
              <p className="mt-1 text-muted-foreground">
                1. <strong className="text-foreground">{loan.guarantorOneName}</strong> ·
                2. <strong className="text-foreground">{loan.guarantorTwoName}</strong>
              </p>
            </div>

            {((loan.insurancePremiumNaira ?? 0) > 0 ||
              (loan.adminFeeAmountNaira ?? 0) > 0) && (
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/80 bg-card-subtle/30 p-3 text-[11px]">
                <div>
                  <span className="text-muted-foreground">Credit-Life Ins.</span>
                  <p className="font-mono font-semibold text-foreground">
                    {formatCurrency(loan.insurancePremiumNaira ?? 0, currencySymbol, 0)}{' '}
                    ({loan.insuranceRatePercent ?? 0}%)
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Admin Fee Markup</span>
                  <p className="font-mono font-semibold text-foreground">
                    {formatCurrency(loan.adminFeeAmountNaira ?? 0, currencySymbol, 0)}{' '}
                    ({loan.adminFeeMarkupPercent ?? 0}%)
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Net Disbursement</span>
                  <p className="font-mono font-bold text-primary">
                    {formatCurrency(
                      loan.netDisbursedNaira ?? loan.principalAmountNaira,
                      currencySymbol,
                      0,
                    )}
                  </p>
                </div>
              </div>
            )}

            {loan.status === 'Submitted — Pending Credit Committee' && (
              <LoanCommitteeControls
                loan={loan}
                canApproveCommittee={canApproveCommittee}
                onCastCommitteeVote={onCastCommitteeVote}
              />
            )}

            {loan.status === 'Approved by Credit Committee' && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  Step 2: Authorize EFT Disbursement to Member Account (2FA OTP Required)
                </p>
                {canDisburseManager ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={onDisburseOtpOpen}
                    className="w-full"
                  >
                    <Banknote className="me-1.5 h-4 w-4" />
                    Disburse Principal (
                    {formatCurrency(loan.principalAmountNaira, currencySymbol, 0)}) via
                    2FA OTP
                  </Button>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Awaiting SACCO Manager EFT disbursement authorization.
                  </p>
                )}
              </div>
            )}

            <LoanRepaymentSchedule
              loan={loan}
              currencySymbol={currencySymbol}
              canPostRepayment={canPostRepayment}
              onPostRepayment={onPostRepayment}
            />
          </div>
        )}

        {detailTab === 'history' && (
          <WorkflowStatusTimeline
            title="Loan Credit Appraisal & Disbursement History"
            entries={timelineEntries}
          />
        )}
      </div>
    </div>
  );
}
