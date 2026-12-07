'use client';

/**
 * Screen IDs: SC-10..SC-24
 * Coopatrix Phase 7 — Institutional Stop Orders, Employer Deduction Schedules,
 * Loan Guarantor Exposure Monitor, and SACCO Loan Aging & Delinquency Matrix.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
  TablePagination,
  usePagination,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type SaccoOpsTab =
  | 'stop-orders'
  | 'deductions'
  | 'guarantors'
  | 'aging'
  | 'funeral';

interface StopOrderRecord {
  id: string;
  orderNumber: string;
  memberId: string;
  memberName: string;
  memberNumber: string;
  employerName: string;
  monthlyFuneralNaira: number;
  monthlySavingsNaira: number;
  monthlyLoanRepaymentNaira: number;
  effectiveDate: string;
  status: 'Active Check-Off' | 'Pending Employer Sign-Off';
}

interface FuneralClaimRecord {
  id: string;
  claimNo: string;
  memberName: string;
  beneficiaryName: string;
  burialCertRef: string;
  benefitAmountNaira: number;
  status: 'Pending Committee Approval' | 'Approved & Disbursed';
}

interface EmployerDeductionBatch {
  id: string;
  batchRef: string;
  employerName: string;
  payrollMonth: string;
  memberCount: number;
  totalRemittedNaira: number;
  savingsAllocatedNaira: number;
  loanAllocatedNaira: number;
  status: 'Pending Posting' | 'Posted & Reconciled';
}

export function SaccoOperationsReportsScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const { members, loans } = useKadunaDemoStore();

  const [activeTab, setActiveTab] =
    React.useState<SaccoOpsTab>('stop-orders');
  const guarantorsPagination = usePagination(members, 20);
  const agingLoansPagination = usePagination(loans, 20);

  const [stopOrders, setStopOrders] = React.useState<StopOrderRecord[]>(() => [
    {
      id: 'SO-01',
      orderNumber: 'STP-KD-2026-001',
      memberId: members[0]?.id ?? 'M-1',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      memberNumber: members[0]?.memberNumber ?? 'ZSM-2026-0001',
      employerName: 'Kaduna State Ministry of Agriculture',
      monthlyFuneralNaira: 2500,
      monthlySavingsNaira: 25000,
      monthlyLoanRepaymentNaira: 45000,
      effectiveDate: '2026-02-01',
      status: 'Active Check-Off',
    },
    {
      id: 'SO-02',
      orderNumber: 'STP-KD-2026-002',
      memberId: members[1]?.id ?? 'M-2',
      memberName: members[1]?.fullName ?? 'Hajiya Fatima Sani',
      memberNumber: members[1]?.memberNumber ?? 'ZSM-2026-0002',
      employerName: 'Ahmadu Bello University Teaching Hospital',
      monthlyFuneralNaira: 2500,
      monthlySavingsNaira: 30000,
      monthlyLoanRepaymentNaira: 0,
      effectiveDate: '2026-03-01',
      status: 'Pending Employer Sign-Off',
    },
  ]);

  const [funeralClaims, setFuneralClaims] = React.useState<FuneralClaimRecord[]>([
    {
      id: 'FNR-01',
      claimNo: 'FNR-KD-2026-009',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      beneficiaryName: 'Fatima Abdullahi (Next of Kin)',
      burialCertRef: 'KD-REG-DEATH-4412',
      benefitAmountNaira: 250000,
      status: 'Pending Committee Approval',
    },
  ]);
  const [funeralBeneficiary, setFuneralBeneficiary] = React.useState('');
  const [funeralCertRef, setFuneralCertRef] = React.useState('');
  const [monthlyFuneral, setMonthlyFuneral] = React.useState('2500');

  const [batches, setBatches] = React.useState<EmployerDeductionBatch[]>([
    {
      id: 'BAT-2026-11',
      batchRef: 'PAY-KD-2026-11-01',
      employerName: 'Kaduna State Ministry of Agriculture',
      payrollMonth: 'November 2026',
      memberCount: 18,
      totalRemittedNaira: 1260000,
      savingsAllocatedNaira: 450000,
      loanAllocatedNaira: 810000,
      status: 'Pending Posting',
    },
    {
      id: 'BAT-2026-10',
      batchRef: 'PAY-KD-2026-10-01',
      employerName: 'Kaduna State Ministry of Agriculture',
      payrollMonth: 'October 2026',
      memberCount: 18,
      totalRemittedNaira: 1260000,
      savingsAllocatedNaira: 450000,
      loanAllocatedNaira: 810000,
      status: 'Posted & Reconciled',
    },
  ]);

  // New Stop Order form state
  const [selectedMemberId, setSelectedMemberId] = React.useState(
    members[0]?.id ?? '',
  );
  const [employerName, setEmployerName] = React.useState(
    'Kaduna State Civil Service Commission',
  );
  const [monthlySavings, setMonthlySavings] = React.useState('20000');
  const [monthlyLoan, setMonthlyLoan] = React.useState('35000');

  const [printableStopOrder, setPrintableStopOrder] =
    React.useState<PrintableArtifactMetadata | null>(null);

  const handleCreateStopOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find((m) => m.id === selectedMemberId) ?? members[0];
    if (!member) return;

    const created: StopOrderRecord = {
      id: `SO-0${stopOrders.length + 1}`,
      orderNumber: `STP-KD-2026-00${stopOrders.length + 1}`,
      memberId: member.id,
      memberName: member.fullName,
      memberNumber: member.memberNumber,
      employerName: employerName.trim() || 'Employer Payroll Desk',
      monthlyFuneralNaira: Math.max(0, Number(monthlyFuneral) || 0),
      monthlySavingsNaira: Math.max(0, Number(monthlySavings) || 0),
      monthlyLoanRepaymentNaira: Math.max(0, Number(monthlyLoan) || 0),
      effectiveDate: new Date().toISOString().slice(0, 10),
      status: 'Active Check-Off',
    };

    setStopOrders((prev) => [created, ...prev]);
    toast.success(
      `Issued Stop Order ${created.orderNumber} for ${created.memberName}.`,
    );
  };

  const openStopOrderPrint = (order: StopOrderRecord) => {
    setPrintableStopOrder({
      title: 'Institutional Payroll Stop-Order Mandate',
      subtitle: 'Irrevocable Monthly Cooperative Check-Off Authority',
      documentType: 'STOP_ORDER_FORM',
      serialNumber: order.orderNumber,
      controlNumber: `CTRL-${order.orderNumber}`,
      issuedDate: formatDisplayDate(order.effectiveDate),
      issuedBy: activeCooperativeName,
      recipientName: order.memberName,
      fields: [
        { label: 'Member Name', value: order.memberName },
        { label: 'Membership Number', value: order.memberNumber, isMono: true },
        { label: 'Employer / MDA', value: order.employerName },
        {
          label: 'Monthly Savings Deduction',
          value: formatCurrency(
            order.monthlySavingsNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
        {
          label: 'Monthly Loan Repayment',
          value: formatCurrency(
            order.monthlyLoanRepaymentNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
        {
          label: 'Total Monthly Check-Off',
          value: formatCurrency(
            order.monthlySavingsNaira + order.monthlyLoanRepaymentNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
      ],
    });
  };

  const handlePostDeductionBatch = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId ? { ...b, status: 'Posted & Reconciled' } : b,
      ),
    );
    toast.success(
      'Employer deduction schedule posted to member savings and loan ledgers.',
    );
  };

  const totalOutstandingPortfolio = loans.reduce(
    (sum, l) => sum + (l.outstandingBalanceNaira ?? l.principalAmountNaira),
    0,
  );

  return (
    <RequirePermission
      anyPermissions={[
        'sacco.teller.post',
        'sacco.loans.clerk',
        'sacco.loans.committee',
        'sacco.loans.manager',
      ]}
    >
      <div className="space-y-6" data-screen-id="SC-10">
        <PageHeader
          screenId="SC-10"
          title="SACCO Stop Orders, Employer Deductions & Loan Aging"
          description="Manage institutional payroll stop-order mandates, reconcile employer check-off batches, monitor guarantor exposure, and review portfolio aging."
          statusLabel={`${stopOrders.length} Stop Orders · ${loans.length} Active Facilities`}
          statusTone="info"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco">
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Savings &amp; Deposits
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco/loans">Loans &amp; Committee</Link>
              </Button>
            </div>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="SACCO operations and reports tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stop-orders'}
            onClick={() => setActiveTab('stop-orders')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'stop-orders'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Institutional Stop Orders
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deductions'}
            onClick={() => setActiveTab('deductions')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'deductions'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Employer Deduction Batches
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guarantors'}
            onClick={() => setActiveTab('guarantors')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'guarantors'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Guarantor Exposure
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'aging'}
            onClick={() => setActiveTab('aging')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'aging'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Loan Aging &amp; Delinquency
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'funeral'}
            onClick={() => setActiveTab('funeral')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'funeral'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Funeral Scheme Claims
          </button>
        </div>

        {/* Tab 1: Stop Orders (SC-10..SC-11) */}
        {activeTab === 'stop-orders' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateStopOrder}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                Issue Institutional Stop Order
              </h2>
              <div>
                <Label className="text-xs font-semibold">Member</Label>
                <Select
                  value={selectedMemberId}
                  onValueChange={setSelectedMemberId}
                >
                  <SelectTrigger
                    aria-label="Select member for stop order"
                    className="mt-1"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.fullName} ({m.memberNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="so-employer" className="text-xs font-semibold">
                  Employer / Ministry / MDA
                </Label>
                <Input
                  id="so-employer"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="so-savings" className="text-xs font-semibold">
                    Savings ({activeCountry.currencySymbol})
                  </Label>
                  <Input
                    id="so-savings"
                    type="number"
                    value={monthlySavings}
                    onChange={(e) => setMonthlySavings(e.target.value)}
                    className="mt-1 h-9 font-mono text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="so-loan" className="text-xs font-semibold">
                    Loan Repay ({activeCountry.currencySymbol})
                  </Label>
                  <Input
                    id="so-loan"
                    type="number"
                    value={monthlyLoan}
                    onChange={(e) => setMonthlyLoan(e.target.value)}
                    className="mt-1 h-9 font-mono text-xs"
                  />
                </div>
              </div>
              <Button type="submit" size="sm" className="w-full">
                Create Stop-Order Mandate
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Active &amp; Pending Payroll Stop Orders
              </h2>
              <div className="space-y-3">
                {stopOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          {order.orderNumber}
                        </span>
                        <span className="font-bold text-foreground">
                          {order.memberName}
                        </span>
                        <StatusBadge
                          label={order.status}
                          tone={
                            order.status === 'Active Check-Off'
                              ? 'success'
                              : 'warning'
                          }
                        />
                      </div>
                      <p className="text-muted-foreground">
                        {order.employerName} · Total Check-Off:{' '}
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(
                            order.monthlySavingsNaira +
                              order.monthlyLoanRepaymentNaira,
                            activeCountry.currencySymbol,
                          )}
                        </span>
                        /mo
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openStopOrderPrint(order)}
                    >
                      <Printer className="me-1.5 h-3.5 w-3.5" />
                      Print Stop Order
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Employer Deduction Upload & Allocation (SC-12) */}
        {activeTab === 'deductions' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Employer Deduction Schedule Upload &amp; Allocation
              </h2>
              <p className="text-xs text-muted-foreground">
                Reconcile monthly payroll remittance schedules using the 3-way Stop-Order Waterfall (Funeral Fund → Loan Repayment → Member Savings).
              </p>
            </div>
            <div className="space-y-3">
              {batches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">
                        {batch.batchRef}
                      </span>
                      <span className="font-bold text-foreground">
                        {batch.employerName} — {batch.payrollMonth}
                      </span>
                      <StatusBadge
                        label={batch.status}
                        tone={
                          batch.status === 'Posted & Reconciled'
                            ? 'success'
                            : 'warning'
                        }
                      />
                    </div>
                    <p className="text-muted-foreground">
                      {batch.memberCount} Members · Total Remitted:{' '}
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(
                          batch.totalRemittedNaira,
                          activeCountry.currencySymbol,
                        )}
                      </span>{' '}
                      (Savings:{' '}
                      {formatCurrency(
                        batch.savingsAllocatedNaira,
                        activeCountry.currencySymbol,
                      )}{' '}
                      · Loans:{' '}
                      {formatCurrency(
                        batch.loanAllocatedNaira,
                        activeCountry.currencySymbol,
                      )}
                      )
                    </p>
                  </div>
                  {batch.status === 'Pending Posting' ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handlePostDeductionBatch(batch.id)}
                    >
                      <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                      Post Batch Allocation
                    </Button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700">
                      Reconciled
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Guarantor Exposure (SC-13..SC-18) */}
        {activeTab === 'guarantors' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-foreground">
              Member Guarantor Liability &amp; Free-Savings Monitor
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Member
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Regular Savings
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Guarantor Encumbrance
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Unencumbered Savings
                    </th>
                    <th className="py-2.5 text-end font-semibold">
                      Exposure Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {guarantorsPagination.paginatedItems.map((m) => {
                    const encumbered = m.guarantorEncumbranceNaira ?? 0;
                    const freeSavings = Math.max(
                      0,
                      m.regularSavingsBalanceNaira - encumbered,
                    );
                    const highExposure =
                      encumbered > m.regularSavingsBalanceNaira * 0.6;

                    return (
                      <tr key={m.id}>
                        <td className="py-3 pe-4 font-medium text-foreground">
                          {m.fullName}
                        </td>
                        <td className="py-3 pe-4 font-mono tabular-nums">
                          {formatCurrency(
                            m.regularSavingsBalanceNaira,
                            activeCountry.currencySymbol,
                          )}
                        </td>
                        <td className="py-3 pe-4 font-mono tabular-nums text-amber-700">
                          {formatCurrency(
                            encumbered,
                            activeCountry.currencySymbol,
                          )}
                        </td>
                        <td className="py-3 pe-4 font-mono tabular-nums font-semibold text-emerald-700">
                          {formatCurrency(
                            freeSavings,
                            activeCountry.currencySymbol,
                          )}
                        </td>
                        <td className="py-3 text-end">
                          <StatusBadge
                            label={
                              highExposure
                                ? 'High Guarantee Load'
                                : 'Within Threshold'
                            }
                            tone={highExposure ? 'warning' : 'success'}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={guarantorsPagination.page}
              totalPages={guarantorsPagination.totalPages}
              totalItems={guarantorsPagination.totalItems}
              startIndex={guarantorsPagination.startIndex}
              endIndex={guarantorsPagination.endIndex}
              onPageChange={guarantorsPagination.setPage}
              itemLabel="members"
            />
          </div>
        )}

        {/* Tab 4: Loan Aging & Delinquency Matrix (SC-19..SC-24) */}
        {activeTab === 'aging' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  SACCO Loan Portfolio Aging &amp; Delinquency (PAR)
                </h2>
                <p className="text-xs text-muted-foreground">
                  Total Active Portfolio:{' '}
                  <span className="font-mono font-semibold text-foreground">
                    {formatCurrency(
                      totalOutstandingPortfolio,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/coopatrix/finance">
                  <FileSpreadsheet className="me-1.5 h-3.5 w-3.5" />
                  Open GL &amp; Provisioning
                </Link>
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Loan Ref
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Borrower
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Outstanding Principal
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Aging Bucket
                    </th>
                    <th className="py-2.5 text-end font-semibold">
                      Committee Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {agingLoansPagination.paginatedItems.map((loan, idx) => {
                    const bucket =
                      idx === 0
                        ? 'Current (0d)'
                        : idx === 1
                          ? '1–30d Past Due'
                          : 'Current (0d)';

                    return (
                      <tr key={loan.id}>
                        <td className="py-3 pe-4 font-mono text-[11px] font-semibold text-primary">
                          {loan.loanNumber}
                        </td>
                        <td className="py-3 pe-4 font-medium text-foreground">
                          {loan.memberName}
                        </td>
                        <td className="py-3 pe-4 font-mono tabular-nums font-semibold">
                          {formatCurrency(
                            loan.outstandingBalanceNaira ??
                              loan.principalAmountNaira,
                            activeCountry.currencySymbol,
                          )}
                        </td>
                        <td className="py-3 pe-4">
                          <StatusBadge
                            label={bucket}
                            tone={bucket === 'Current (0d)' ? 'success' : 'warning'}
                          />
                        </td>
                        <td className="py-3 text-end">
                          <StatusBadge label={loan.status} tone="info" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={agingLoansPagination.page}
              totalPages={agingLoansPagination.totalPages}
              totalItems={agingLoansPagination.totalItems}
              startIndex={agingLoansPagination.startIndex}
              endIndex={agingLoansPagination.endIndex}
              onPageChange={agingLoansPagination.setPage}
              itemLabel="loans"
            />
          </div>
        )}

        {/* Tab 5: Funeral Scheme Claims (H6) */}
        {activeTab === 'funeral' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!funeralBeneficiary.trim()) {
                  toast.error('Please enter the beneficiary name.');
                  return;
                }
                const created: FuneralClaimRecord = {
                  id: `FNR-0${funeralClaims.length + 1}`,
                  claimNo: `FNR-KD-2026-0${10 + funeralClaims.length}`,
                  memberName: members[0]?.fullName ?? 'Member',
                  beneficiaryName: funeralBeneficiary.trim(),
                  burialCertRef: funeralCertRef.trim() || 'CERT-KD-2026',
                  benefitAmountNaira: 250000,
                  status: 'Pending Committee Approval',
                };
                setFuneralClaims((prev) => [created, ...prev]);
                setFuneralBeneficiary('');
                setFuneralCertRef('');
                toast.success(`Submitted Funeral Scheme claim ${created.claimNo}.`);
              }}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                File Funeral Scheme Claim
              </h2>
              <div>
                <Label htmlFor="fnr-ben" className="text-xs font-semibold">
                  Beneficiary / Next-of-Kin *
                </Label>
                <Input
                  id="fnr-ben"
                  placeholder="Full Name"
                  value={funeralBeneficiary}
                  onChange={(e) => setFuneralBeneficiary(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="fnr-cert" className="text-xs font-semibold">
                  Burial / Death Certificate Ref
                </Label>
                <Input
                  id="fnr-cert"
                  placeholder="e.g., KD-REG-DEATH-5510"
                  value={funeralCertRef}
                  onChange={(e) => setFuneralCertRef(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                Submit Funeral Claim
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Funeral Scheme Claims &amp; Approvals
              </h2>
              <div className="space-y-3">
                {funeralClaims.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          {c.claimNo}
                        </span>
                        <span className="font-bold text-foreground">
                          {c.beneficiaryName}
                        </span>
                        <StatusBadge
                          label={c.status}
                          tone={
                            c.status === 'Approved & Disbursed'
                              ? 'success'
                              : 'warning'
                          }
                        />
                      </div>
                      <p className="text-muted-foreground">
                        Member: {c.memberName} · Ref: {c.burialCertRef} · Benefit:{' '}
                        {formatCurrency(
                          c.benefitAmountNaira,
                          activeCountry.currencySymbol,
                        )}
                      </p>
                    </div>
                    {c.status === 'Pending Committee Approval' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setFuneralClaims((prev) =>
                            prev.map((x) =>
                              x.id === c.id
                                ? { ...x, status: 'Approved & Disbursed' }
                                : x,
                            ),
                          );
                          toast.success(
                            `Approved & disbursed Funeral Claim ${c.claimNo}.`,
                          );
                        }}
                      >
                        Approve &amp; Disburse
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {printableStopOrder && (
          <PrintableDocumentModal
            open={Boolean(printableStopOrder)}
            onOpenChange={(open) => {
              if (!open) setPrintableStopOrder(null);
            }}
            artifact={printableStopOrder}
          />
        )}
      </div>
    </RequirePermission>
  );
}
