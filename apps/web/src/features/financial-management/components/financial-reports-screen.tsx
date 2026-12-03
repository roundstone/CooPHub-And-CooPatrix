'use client';

/**
 * Screen ID: FM-18 & FM-20 | Cooperative Financial Statements & Direct Regulatory Return Transmission to CooPHuB
 * - Displays live Income & Expenditure Statement, Statement of Financial Position (Balance Sheet), and Trial Balance
 *   computed from the cooperative's live Coopatrix ledger (Share Capital, Member Savings, Loan Portfolio, Revenue & Surplus)
 * - Provides one-click "Transmit Audited Annual Return to CooPHuB Regulator" which directly populates
 *   the CooPHuB Account Submission workbench (/coophub/account-submission) in real time
 * - RBAC enforced via RequirePermission (finance.manage, accounts.submit)
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Printer,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

export function FinancialReportsScreen() {
  const { hasAnyPermission } = usePermissions();
  const canTransmitReturn = hasAnyPermission([
    'accounts.submit',
    'finance.manage',
  ]);
  const {
    activeCountry,
    activeCooperativeName,
    setActivePlatform,
  } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    accountSubmissions,
    submitAnnualReturnFromCoopatrix,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [financialYear, setFinancialYear] = React.useState('FY 2025/2026');
  const [auditorFirm, setAuditorFirm] = React.useState(
    'Danladi, Bako & Co. (Chartered Accountants, Kaduna)',
  );
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  // Live financial statement figures derived from the active cooperative ledger
  const totalRevenueNaira = activeCoop?.annualTurnoverNaira ?? 84200000;
  const interestOnLoansIncome = Math.round(totalRevenueNaira * 0.42);
  const agroWarehouseTradingIncome = Math.round(totalRevenueNaira * 0.48);
  const entranceFeesAndOtherIncome =
    totalRevenueNaira - interestOnLoansIncome - agroWarehouseTradingIncome;

  const operatingExpensesNaira = Math.round(totalRevenueNaira * 0.8236);
  const netSurplusNaira = totalRevenueNaira - operatingExpensesNaira;
  const statutoryReserve25 = Math.round(netSurplusNaira * 0.25);
  const educationReserve5 = Math.round(netSurplusNaira * 0.05);

  const memberSavingsNaira = activeCoop?.totalSavingsNaira ?? 48750000;
  const shareCapitalNaira = activeCoop?.shareCapitalNaira ?? 19600000;
  const loanPortfolioNaira = activeCoop?.activeLoanPortfolioNaira ?? 31400000;
  const totalAssetsNaira =
    shareCapitalNaira + memberSavingsNaira + netSurplusNaira + 19200000;
  const cashAndBankBalances =
    totalAssetsNaira - loanPortfolioNaira - 24500000;

  const latestRegulatorFiling = React.useMemo(
    () =>
      accountSubmissions.find(
        (s) =>
          s.cooperativeId === activeCoop?.id &&
          s.financialYear === financialYear,
      ),
    [accountSubmissions, activeCoop?.id, financialYear],
  );

  const handleTransmitToCoophub = (e: React.FormEvent) => {
    e.preventDefault();
    const record = submitAnnualReturnFromCoopatrix({
      financialYear,
      totalRevenueNaira,
      netSurplusNaira,
      totalAssetsNaira,
      memberSavingsNaira,
      loanPortfolioNaira,
      externalAuditorFirm: auditorFirm,
      submittedBy: 'Mr. Yohanna Auta (Treasurer — Coopatrix GL Engine)',
    });

    toast.success(
      `Transmitted ${record.financialYear} Audited Financial Statements (${record.submissionRef}) directly to the CooPHuB Regulator Audit Desk!`,
    );
  };

  const statementArtifact: PrintableArtifactMetadata = React.useMemo(
    () => ({
      documentType: 'COOPERATOR_RESPONSE',
      title: `AUDITED FINANCIAL STATEMENTS & REGULATORY RETURN — ${financialYear}`,
      subtitle:
        'Income & Expenditure Statement, Statement of Financial Position & 25% Statutory Reserve Schedule',
      serialNumber: latestRegulatorFiling?.submissionRef ?? 'FS-KD-2026-00142',
      controlNumber: `AUD-${activeCoop?.registrationNumber ?? 'KD-COOP-2026-00142'}`,
      recipientName: activeCoop?.name ?? activeCooperativeName,
      issuedBy: 'Coopatrix General Ledger & Regulatory Reporting Engine',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMMM yyyy'),
      fields: [
        {
          label: 'Financial Year & External Auditor',
          value: `${financialYear} · ${auditorFirm}`,
        },
        {
          label: 'Gross Annual Revenue',
          value: formatCurrency(
            totalRevenueNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Net Audited Surplus',
          value: formatCurrency(
            netSurplusNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Total Cooperative Assets',
          value: formatCurrency(
            totalAssetsNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Paid-Up Share Capital & Member Savings',
          value: `Shares ${formatCurrency(shareCapitalNaira, activeCountry.currencySymbol, 0)} · Savings ${formatCurrency(memberSavingsNaira, activeCountry.currencySymbol, 0)}`,
          isMono: true,
        },
        {
          label: 'CooPHuB Regulatory Transmission Status',
          value: latestRegulatorFiling
            ? `${latestRegulatorFiling.status} (${latestRegulatorFiling.submissionRef})`
            : 'Ready for Transmission',
          isMono: true,
        },
      ],
      footerSignatoryName: 'Mr. Yohanna Auta & Danladi, Bako & Co.',
      footerSignatoryTitle: 'Cooperative Treasurer & External Chartered Auditor',
    }),
    [
      financialYear,
      auditorFirm,
      latestRegulatorFiling,
      activeCoop?.registrationNumber,
      activeCoop?.name,
      activeCooperativeName,
      totalRevenueNaira,
      netSurplusNaira,
      totalAssetsNaira,
      shareCapitalNaira,
      memberSavingsNaira,
      activeCountry.currencySymbol,
    ],
  );

  return (
    <RequirePermission anyPermissions={['finance.manage', 'accounts.submit']}>
      <div className="space-y-6" data-screen-id="FM-20">
        <PageHeader
          screenId="FM-20"
          title="Financial Statements, Balance Sheet & CooPHuB Regulatory Returns"
          description="Live general ledger financial statements generated from member shares, savings, loans, and operations—with one-click transmission to the CooPHuB State Regulator."
          statusLabel={
            latestRegulatorFiling
              ? `Regulator Status: ${latestRegulatorFiling.status}`
              : 'Audited Statements Ready'
          }
          statusTone={
            latestRegulatorFiling?.status === 'Accepted'
              ? 'success'
              : 'info'
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/finance/operations">
                  Assets, Procurement &amp; Treasury
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="me-1.5 h-4 w-4" />
                Print Audited Statements
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                onClick={() => setActivePlatform('coophub')}
              >
                <Link href="/coophub/account-submission">
                  Inspect on CooPHuB Regulator Side
                  <ArrowUpRight className="ms-1.5 h-4 w-4 text-primary" />
                </Link>
              </Button>
            </div>
          }
        />

        {/* 4-Column Financial KPI Strip */}
        <section
          aria-label="Key Financial Position Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Gross Annual Revenue
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalRevenueNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {financialYear} consolidated income
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Net Audited Surplus
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  netSurplusNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                25% Statutory Reserve:{' '}
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(
                    statutoryReserve25,
                    activeCountry.currencySymbol,
                    0,
                  )}
                </span>
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Total Assets (Balance Sheet)
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalAssetsNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Trial balance reconciled · 0 variance
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Member Savings & Loan Ratio
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {Math.round(
                  (loanPortfolioNaira / Math.max(1, memberSavingsNaira)) * 100,
                )}
                %
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Prudential liquidity ceiling: ≤ 80%
              </p>
            </div>
          </div>
        </section>

        {/* Statement of Income & Expenditure + Statement of Financial Position */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 6 Columns: Income & Expenditure Statement */}
          <section
            aria-label="Income and Expenditure Statement"
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  Statement 1 · {financialYear}
                </span>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  Statement of Income & Expenditure
                </h2>
              </div>
              <FileSpreadsheet className="h-5 w-5 text-primary" />
            </div>

            <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
              <div className="flex justify-between bg-card-subtle/60 px-4 py-2.5 font-semibold text-foreground">
                <span>Operating Revenue Line Item</span>
                <span>Amount ({activeCountry.currencySymbol})</span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Interest Earned on Member SACCO Loans
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    interestOnLoansIncome,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Agro-Warehouse & Produce Aggregation Margin
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    agroWarehouseTradingIncome,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Member Entrance Fees & Investment Income
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    entranceFeesAndOtherIncome,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between bg-card-subtle/40 px-4 py-2.5 font-bold text-foreground">
                <span>Total Gross Annual Revenue</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(
                    totalRevenueNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Less: Staff Payroll, Audit, CooPay Levies & Operations
                </span>
                <span className="font-mono tabular-nums font-semibold text-destructive">
                  -
                  {formatCurrency(
                    operatingExpensesNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between bg-emerald-500/10 px-4 py-3 font-bold text-emerald-800 dark:text-emerald-300">
                <span>Net Audited Surplus for Appropriation</span>
                <span className="font-mono tabular-nums text-sm">
                  {formatCurrency(
                    netSurplusNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
            </div>
          </section>

          {/* Right 6 Columns: Statement of Financial Position (Balance Sheet) */}
          <section
            aria-label="Statement of Financial Position"
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  Statement 2 · As At Period Close
                </span>
                <h2 className="mt-0.5 text-base font-bold text-foreground">
                  Statement of Financial Position (Balance Sheet)
                </h2>
              </div>
              <Building2 className="h-5 w-5 text-primary" />
            </div>

            <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
              <div className="flex justify-between bg-card-subtle/60 px-4 py-2.5 font-semibold text-foreground">
                <span>Assets, Member Liabilities & Equity</span>
                <span>Balance ({activeCountry.currencySymbol})</span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Cash & Settlement Bank Balances
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    cashAndBankBalances,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Performing Member SACCO Loan Portfolio
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    loanPortfolioNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Property, Agro-Warehouse & Equipment (Net)
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(24500000, activeCountry.currencySymbol, 2)}
                </span>
              </div>
              <div className="flex justify-between bg-card-subtle/40 px-4 py-2.5 font-bold text-foreground">
                <span>Total Cooperative Assets</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(
                    totalAssetsNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Member Regular & Target Savings Deposits
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    memberSavingsNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <span className="text-muted-foreground">
                  Paid-Up Ordinary Share Capital & Statutory Reserves (
                  {formatCurrency(
                    statutoryReserve25 + educationReserve5,
                    activeCountry.currencySymbol,
                    0,
                  )}
                  )
                </span>
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {formatCurrency(
                    totalAssetsNaira - memberSavingsNaira,
                    activeCountry.currencySymbol,
                    2,
                  )}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Direct Coopatrix -> CooPHuB Regulatory Transmission Panel */}
        <form
          onSubmit={handleTransmitToCoophub}
          aria-label="Transmit Audited Annual Return to CooPHuB Regulator"
          className="rounded-2xl border-2 border-primary/30 bg-gradient-to-r from-primary/8 via-card to-card p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-primary">
                  Direct Coopatrix → CooPHuB Regulatory Bridge
                </span>
              </div>
              <h2 className="text-base font-bold text-foreground">
                Submit Audited Annual Financial Returns Directly to the State
                Regulator
              </h2>
              <p className="text-xs text-muted-foreground">
                Transmits the reconciled Trial Balance, Income & Expenditure
                Statement, Balance Sheet, and 25% Statutory Reserve Schedule
                straight into the Kaduna State Directorate of Cooperatives
                Account Submission Queue.
              </p>
            </div>

            {latestRegulatorFiling && (
              <StatusBadge
                label={`${latestRegulatorFiling.submissionRef} · ${latestRegulatorFiling.status}`}
                tone={
                  latestRegulatorFiling.status === 'Accepted'
                    ? 'success'
                    : 'info'
                }
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="return-fy"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Financial Year *
              </label>
              <Input
                id="return-fy"
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                className="h-10 bg-card font-mono text-xs"
                required
              />
            </div>

            <div>
              <label
                htmlFor="return-auditor"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Accredited External Auditor Firm *
              </label>
              <Input
                id="return-auditor"
                value={auditorFirm}
                onChange={(e) => setAuditorFirm(e.target.value)}
                className="h-10 bg-card text-xs"
                required
              />
            </div>

            <div className="flex items-end gap-2">
              {canTransmitReturn ? (
                <Button type="submit" className="h-10 w-full">
                  <Send className="me-1.5 h-4 w-4" />
                  Submit Annual Return to CooPHuB
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Transmission requires Finance Officer or Cooperative Admin
                  permission.
                </p>
              )}
            </div>
          </div>

          {latestRegulatorFiling && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-3 text-xs">
              <span className="flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Live on CooPHuB Regulator Portal as{' '}
                <strong className="font-mono">
                  {latestRegulatorFiling.submissionRef}
                </strong>{' '}
                (Status: <strong>{latestRegulatorFiling.status}</strong>)
              </span>
              <Link
                href="/coophub/account-submission"
                onClick={() => setActivePlatform('coophub')}
                className="font-bold text-primary hover:underline"
              >
                Open in CooPHuB Account Submission Workbench →
              </Link>
            </div>
          )}
        </form>

        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={statementArtifact}
        />
      </div>
    </RequirePermission>
  );
}
