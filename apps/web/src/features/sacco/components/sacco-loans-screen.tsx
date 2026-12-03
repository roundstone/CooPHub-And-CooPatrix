'use client';

/**
 * Screen ID: SC-09, SC-12, SC-15 & SC-18 | SACCO Loans: Application, Credit Committee Approval, Disbursement & Repayment
 * - Loan Application Form with 2-Guarantor selection, product rules, and automatic interest/installment calculation
 * - Strict sequential workflow: Submitted (Pending Credit Committee) → Approved by Credit Committee → Disbursed & Active → Fully Repaid
 * - Full Amortization & Repayment Schedule with one-click installment repayment posting and printable Loan Offer / Repayment Receipt
 * - RBAC enforced via RequirePermission & usePermissions() (sacco.loans.clerk, sacco.loans.committee, sacco.loans.manager, sacco.teller.post)
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Banknote,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  PiggyBank,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  NoResultsState,
  OtpAuthorisationModal,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
  WorkflowStatusTimeline,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  type KadunaLoanRecord,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import type { SemanticStatusTone, WorkflowTimelineEntry } from '@/types';
import { toast } from 'sonner';

const LOAN_PRODUCTS = [
  {
    name: 'Dry-Season Agro-Input & Irrigation Facility',
    defaultRate: 12,
    defaultTenor: 6,
  },
  {
    name: 'SME Working Capital & Poultry Feed Loan',
    defaultRate: 10,
    defaultTenor: 6,
  },
  {
    name: 'Emergency / Quick Member Welfare Loan',
    defaultRate: 8,
    defaultTenor: 3,
  },
  {
    name: 'Equipment & Solar Cold-Chain Asset Loan',
    defaultRate: 14,
    defaultTenor: 12,
  },
];

function getLoanTone(status: KadunaLoanRecord['status']): SemanticStatusTone {
  switch (status) {
    case 'Fully Repaid':
      return 'success';
    case 'Disbursed & Active':
      return 'info';
    case 'Approved by Credit Committee':
      return 'warning';
    default:
      return 'warning';
  }
}

function buildLoanTimeline(loan: KadunaLoanRecord): WorkflowTimelineEntry[] {
  const entries: WorkflowTimelineEntry[] = [
    {
      id: `${loan.id}-applied`,
      status: 'APPLIED',
      statusLabel: 'Loan Application & Guarantor Endorsement Submitted',
      tone: 'info',
      actorName: loan.memberName,
      actorRole: `Cooperator (${loan.memberNumber})`,
      timestamp: loan.appliedAt,
      comment: `Requested ₦${loan.principalAmountNaira.toLocaleString()} for ${loan.tenorMonths} months at ${loan.annualInterestRatePercent}% p.a. Backed by ${loan.guarantorOneName} and ${loan.guarantorTwoName}.`,
    },
  ];

  if (
    loan.status === 'Approved by Credit Committee' ||
    loan.status === 'Disbursed & Active' ||
    loan.status === 'Fully Repaid'
  ) {
    entries.push({
      id: `${loan.id}-approved`,
      status: 'APPROVED',
      statusLabel: 'Approved by Cooperative Credit Committee',
      tone: 'info',
      actorName: 'Credit Committee Appraisal Panel',
      actorRole: 'SACCO Credit Committee',
      timestamp: loan.approvedAt ?? new Date().toISOString(),
      comment:
        'Verified 2× member savings coverage, clean repayment history, and valid guarantor pledges.',
    });
  }

  if (loan.status === 'Disbursed & Active' || loan.status === 'Fully Repaid') {
    entries.push({
      id: `${loan.id}-disbursed`,
      status: 'DISBURSED',
      statusLabel: 'Loan Principal Disbursed to Member Bank Account',
      tone: 'success',
      actorName: 'SACCO Manager & Treasury Desk',
      actorRole: 'Loan Disbursement Authorizer',
      timestamp: loan.disbursedAt ?? new Date().toISOString(),
      comment: `Disbursed ₦${loan.principalAmountNaira.toLocaleString()} via direct EFT. Amortization schedule (${loan.tenorMonths} installments) activated.`,
    });
  }

  if (loan.status === 'Fully Repaid') {
    entries.push({
      id: `${loan.id}-repaid`,
      status: 'REPAID',
      statusLabel: 'Loan Fully Repaid & Guarantor Liens Released',
      tone: 'success',
      actorName: 'Coopatrix Automated Loan Ledger',
      actorRole: 'Treasury Reconciliation',
      timestamp: new Date().toISOString(),
      comment: `All ${loan.tenorMonths} installments settled in full (₦${loan.totalRepayableNaira.toLocaleString()}).`,
    });
  }

  return entries;
}

export function SaccoLoansScreen() {
  const { hasAnyPermission } = usePermissions();
  const canApplyLoan = hasAnyPermission([
    'sacco.loans.clerk',
    'sacco.loans.manager',
    'sacco.teller.post',
    'membership.manage',
  ]);
  const canApproveCommittee = hasAnyPermission(['sacco.loans.committee']);
  const canDisburseManager = hasAnyPermission([
    'sacco.loans.manager',
    'finance.manage',
  ]);
  const canPostRepayment = hasAnyPermission([
    'sacco.teller.post',
    'sacco.loans.manager',
    'finance.manage',
  ]);

  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    coopatrixSetup,
    members,
    loans,
    applyForLoan,
    advanceLoanStatus,
    castLoanCommitteeVote,
    postLoanRepayment,
  } = useKadunaDemoStore();

  const [committeeVoterName, setCommitteeVoterName] = React.useState(
    'Deacon Samuel Obi (Committee Chair)',
  );
  const [committeeVoteComment, setCommitteeVoteComment] = React.useState(
    'Savings coverage, repayment capacity & guarantor pledges verified.',
  );
  const [disburseOtpOpen, setDisburseOtpOpen] = React.useState(false);

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [selectedLoanId, setSelectedLoanId] = React.useState<string>(
    loans[2]?.id ?? loans[0]?.id ?? '',
  );
  const [showApplicationForm, setShowApplicationForm] = React.useState(false);
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  // Loan Application Form State
  const [applicantMemberId, setApplicantMemberId] = React.useState<string>(
    members[3]?.id ?? members[0]?.id ?? '',
  );
  const [productName, setProductName] = React.useState<string>(
    LOAN_PRODUCTS[0].name,
  );
  const [principalAmount, setPrincipalAmount] = React.useState<number>(400000);
  const [annualRate, setAnnualRate] = React.useState<number>(12);
  const [tenorMonths, setTenorMonths] = React.useState<number>(6);
  const [purpose, setPurpose] = React.useState<string>(
    'Purchase of ginger drying trays and organic fertilizer bags for dry-season harvest',
  );
  const [guarantorOne, setGuarantorOne] = React.useState<string>(
    `${members[0]?.fullName ?? 'Alhaji Kabiru Bello'} (${members[0]?.memberNumber ?? 'ZSM-2026-001'})`,
  );
  const [guarantorTwo, setGuarantorTwo] = React.useState<string>(
    `${members[2]?.fullName ?? 'Mr. Yohanna Auta'} (${members[2]?.memberNumber ?? 'ZSM-2026-003'})`,
  );
  const [compulsoryInsuranceLocked, setCompulsoryInsuranceLocked] =
    React.useState(true);
  const [insuranceRatePercent, setInsuranceRatePercent] = React.useState(1.5);
  const [insuranceProvider, setInsuranceProvider] = React.useState(
    'CoopShield Credit-Life Mutual',
  );

  const applicantMember = React.useMemo(
    () => members.find((m) => m.id === applicantMemberId) || members[0],
    [members, applicantMemberId],
  );

  const maxEligibleAmount =
    (applicantMember?.regularSavingsBalanceNaira ?? 400000) *
    coopatrixSetup.maxLoanToSavingsMultiplier;

  const filteredLoans = React.useMemo(() => {
    return loans.filter((ln) => {
      if (statusFilter !== 'ALL' && ln.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ln.loanNumber.toLowerCase().includes(q) ||
          ln.memberName.toLowerCase().includes(q) ||
          ln.memberNumber.toLowerCase().includes(q) ||
          ln.productName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [loans, statusFilter, searchQuery]);

  const selectedLoan = React.useMemo(
    () =>
      loans.find((l) => l.id === selectedLoanId) ||
      filteredLoans[0] ||
      loans[0],
    [loans, filteredLoans, selectedLoanId],
  );

  const totalPortfolioPrincipal = loans.reduce(
    (sum, l) => sum + l.principalAmountNaira,
    0,
  );
  const totalOutstandingBalance = loans
    .filter((l) => l.status === 'Disbursed & Active')
    .reduce((sum, l) => sum + l.outstandingBalanceNaira, 0);
  const totalCollectedRepayments = loans.reduce(
    (sum, l) => sum + l.amountPaidNaira,
    0,
  );
  const pendingApprovalCount = loans.filter(
    (l) =>
      l.status === 'Submitted — Pending Credit Committee' ||
      l.status === 'Approved by Credit Committee',
  ).length;

  const handleSubmitLoanApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (principalAmount <= 0) {
      toast.error('Enter a valid loan principal amount.');
      return;
    }

    const created = applyForLoan({
      memberId: applicantMemberId,
      productName,
      purpose,
      principalAmountNaira: Number(principalAmount),
      annualInterestRatePercent: Number(annualRate),
      tenorMonths: Number(tenorMonths),
      guarantorOneName: guarantorOne,
      guarantorTwoName: guarantorTwo,
    });

    setSelectedLoanId(created.id);
    setShowApplicationForm(false);
    toast.success(
      `Loan application ${created.loanNumber} (${formatCurrency(created.principalAmountNaira, activeCountry.currencySymbol, 0)}) submitted to Credit Committee.`,
    );
  };

  const loanDocumentArtifact: PrintableArtifactMetadata | null =
    React.useMemo(() => {
      if (!selectedLoan) return null;
      return {
        documentType: 'STOP_ORDER_FORM',
        title: 'COOPERATIVE SACCO LOAN OFFER & REPAYMENT SCHEDULE',
        subtitle:
          'Official Credit Committee Facility Terms, Guarantor Covenant & Amortization Summary',
        serialNumber: selectedLoan.loanNumber,
        controlNumber: `LN-${selectedLoan.loanNumber}`,
        recipientName: `${selectedLoan.memberName} (${selectedLoan.memberNumber})`,
        issuedBy: activeCoop?.name ?? activeCooperativeName,
        issuedDate: formatDisplayDate(
          selectedLoan.disbursedAt ?? selectedLoan.appliedAt,
          'dd MMMM yyyy',
        ),
        fields: [
          {
            label: 'Loan Facility Reference',
            value: selectedLoan.loanNumber,
            isMono: true,
          },
          {
            label: 'Loan Product & Status',
            value: `${selectedLoan.productName} (${selectedLoan.status})`,
          },
          {
            label: 'Approved Principal & Interest Rate',
            value: `${formatCurrency(selectedLoan.principalAmountNaira, activeCountry.currencySymbol, 0)} @ ${selectedLoan.annualInterestRatePercent}% p.a. (${selectedLoan.tenorMonths} months)`,
            isMono: true,
          },
          {
            label: 'Total Repayable (Principal + Interest)',
            value: formatCurrency(
              selectedLoan.totalRepayableNaira,
              activeCountry.currencySymbol,
              2,
            ),
            isMono: true,
          },
          {
            label: 'Amount Repaid / Outstanding Balance',
            value: `${formatCurrency(selectedLoan.amountPaidNaira, activeCountry.currencySymbol, 0)} Paid · ${formatCurrency(selectedLoan.outstandingBalanceNaira, activeCountry.currencySymbol, 0)} Balance`,
            isMono: true,
          },
          {
            label: 'Registered Member Guarantors',
            value: `${selectedLoan.guarantorOneName} & ${selectedLoan.guarantorTwoName}`,
          },
        ],
        footerSignatoryName: 'Alhaji Kabiru Bello',
        footerSignatoryTitle: `Credit Committee & SACCO Management — ${activeCoop?.name ?? activeCooperativeName}`,
      };
    }, [
      selectedLoan,
      activeCoop?.name,
      activeCooperativeName,
      activeCountry.currencySymbol,
    ]);

  return (
    <RequirePermission
      anyPermissions={[
        'sacco.loans.clerk',
        'sacco.loans.committee',
        'sacco.loans.manager',
        'sacco.teller.post',
        'sacco.products.manage',
        'finance.manage',
      ]}
    >
      <div className="space-y-6" data-screen-id="SC-09">
        <PageHeader
          screenId="SC-09"
          title="SACCO Loans, Credit Committee Appraisal & Repayment Ledger"
          description="Manage the full member credit lifecycle: loan application with guarantors, Credit Committee approval, EFT disbursement, and installment repayment posting."
          statusLabel={`${loans.length} Loan Facilities`}
          statusTone="info"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canApplyLoan && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowApplicationForm((prev) => !prev)}
                >
                  <Plus className="me-1.5 h-4 w-4" />
                  {showApplicationForm
                    ? 'Close Application Form'
                    : 'New Loan Application'}
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco/operations">
                  Stop Orders &amp; Aging
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco">
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Savings & Deposits
                </Link>
              </Button>
            </div>
          }
        />

        {/* Collapsible Loan Application Form */}
        {showApplicationForm && (
          <form
            onSubmit={handleSubmitLoanApplication}
            aria-label="New Member Loan Application Form"
            className="rounded-2xl border border-primary/30 bg-primary/5 p-6 shadow-2xs space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  SACCO Loans Intake Desk
                </span>
                <h2 className="text-base font-bold text-foreground">
                  Submit Cooperator Loan Application & Guarantor Backing
                </h2>
              </div>
              <StatusBadge
                label={`Max Eligible (${coopatrixSetup.maxLoanToSavingsMultiplier}× Savings): ${formatCurrency(maxEligibleAmount, activeCountry.currencySymbol, 0)}`}
                tone={
                  principalAmount <= maxEligibleAmount ? 'success' : 'warning'
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Applicant Cooperator *
                </label>
                <Select
                  value={applicantMemberId}
                  onValueChange={(val) => setApplicantMemberId(val)}
                >
                  <SelectTrigger
                    aria-label="Applicant Cooperator"
                    className="h-9 bg-card text-xs"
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
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Loan Product *
                </label>
                <Select
                  value={productName}
                  onValueChange={(val) => {
                    setProductName(val);
                    const found = LOAN_PRODUCTS.find((p) => p.name === val);
                    if (found) {
                      setAnnualRate(found.defaultRate);
                      setTenorMonths(found.defaultTenor);
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label="Loan Product"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LOAN_PRODUCTS.map((p) => (
                      <SelectItem key={p.name} value={p.name}>
                        {p.name} ({p.defaultRate}% p.a.)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="loan-principal"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Principal Requested ({activeCountry.currencySymbol}) *
                </label>
                <Input
                  id="loan-principal"
                  type="number"
                  min={25000}
                  value={principalAmount}
                  onChange={(e) => setPrincipalAmount(Number(e.target.value))}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="loan-rate"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Annual Interest Rate (% p.a.) *
                </label>
                <Input
                  id="loan-rate"
                  type="number"
                  min={1}
                  max={30}
                  value={annualRate}
                  onChange={(e) => setAnnualRate(Number(e.target.value))}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="loan-tenor"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Repayment Tenor (Months) *
                </label>
                <Input
                  id="loan-tenor"
                  type="number"
                  min={1}
                  max={24}
                  value={tenorMonths}
                  onChange={(e) => setTenorMonths(Number(e.target.value))}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="loan-purpose"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Loan Purpose *
                </label>
                <Input
                  id="loan-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="h-9 bg-card text-xs"
                  required
                />
              </div>

              <div className="sm:col-span-3 grid grid-cols-1 gap-4 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="loan-ins-provider"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Credit-Life Insurance Underwriter
                  </label>
                  <Input
                    id="loan-ins-provider"
                    value={insuranceProvider}
                    onChange={(e) => setInsuranceProvider(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loan-ins-rate"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Insurance Premium (%){' '}
                    {compulsoryInsuranceLocked ? '(Regulator Compulsory)' : ''}
                  </label>
                  <Input
                    id="loan-ins-rate"
                    type="number"
                    step="0.1"
                    disabled={compulsoryInsuranceLocked}
                    value={insuranceRatePercent}
                    onChange={(e) =>
                      setInsuranceRatePercent(Number(e.target.value))
                    }
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Computed Premium:{' '}
                    <span className="font-mono text-primary">
                      {formatCurrency(
                        Math.round(
                          principalAmount * (insuranceRatePercent / 100),
                        ),
                        activeCountry.currencySymbol,
                      )}
                    </span>
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setCompulsoryInsuranceLocked((prev) => !prev)
                    }
                  >
                    {compulsoryInsuranceLocked
                      ? 'Unlock Compulsory Insurance'
                      : 'Lock Compulsory Insurance'}
                  </Button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  1st Cooperator Guarantor *
                </label>
                <Select
                  value={guarantorOne}
                  onValueChange={(val) => setGuarantorOne(val)}
                >
                  <SelectTrigger
                    aria-label="First Guarantor"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => {
                      const label = `${m.fullName} (${m.memberNumber})`;
                      return (
                        <SelectItem key={m.id} value={label}>
                          {label}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  2nd Cooperator Guarantor *
                </label>
                <Select
                  value={guarantorTwo}
                  onValueChange={(val) => setGuarantorTwo(val)}
                >
                  <SelectTrigger
                    aria-label="Second Guarantor"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => {
                      const label = `${m.fullName} (${m.memberNumber})`;
                      return (
                        <SelectItem key={m.id} value={label}>
                          {label}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button type="submit" size="sm" className="h-9 w-full">
                  <FileCheck2 className="me-1.5 h-4 w-4" />
                  Submit to Credit Committee
                </Button>
              </div>
            </div>
          </form>
        )}

        {/* 4-Column Hairline KPI Strip */}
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
                {formatCurrency(
                  totalPortfolioPrincipal,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {loans.length} member credit facilities
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Active Outstanding Exposure
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalOutstandingBalance,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                0% PAR-30 delinquency · 100% performing
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Total Repayments Collected
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalCollectedRepayments,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Principal + accrued interest recovered
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Credit Committee & Disbursement Queue
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {pendingApprovalCount}
              </p>
              <div className="mt-1.5">
                <StatusBadge
                  label={
                    pendingApprovalCount > 0
                      ? 'Awaiting Appraisal / EFT'
                      : 'All Facilities Disbursed'
                  }
                  tone={pendingApprovalCount > 0 ? 'warning' : 'success'}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <search
          aria-label="Filter Member Loans"
          className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search loan number (ZSM-LN-...), member name, or loan product..."
                className="h-9 ps-9 text-xs"
              />
            </div>

            <div className="sm:col-span-5">
              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val)}
              >
                <SelectTrigger
                  aria-label="Filter Loans by Status"
                  className="h-9 text-xs"
                >
                  <SelectValue placeholder="All Loan Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Loan Statuses</SelectItem>
                  <SelectItem value="Submitted — Pending Credit Committee">
                    Submitted — Pending Credit Committee
                  </SelectItem>
                  <SelectItem value="Approved by Credit Committee">
                    Approved by Credit Committee
                  </SelectItem>
                  <SelectItem value="Disbursed & Active">
                    Disbursed & Active
                  </SelectItem>
                  <SelectItem value="Fully Repaid">Fully Repaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </search>

        {/* Main Split Workbench: Left Loans Portfolio Table + Right Appraisal, Disbursement & Repayment Schedule */}
        {filteredLoans.length === 0 ? (
          <NoResultsState
            searchQuery={searchQuery || statusFilter}
            onResetFilters={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 6 Columns: Loan Facilities List */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <h2 className="text-sm font-semibold text-foreground">
                  Loan Portfolio & Approval Queue ({filteredLoans.length})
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
                        Loan Ref & Borrower
                      </th>
                      <th className="px-2.5 py-3 text-end">Principal</th>
                      <th className="px-2.5 py-3 text-end">Balance</th>
                      <th className="py-3 ps-2 pe-3 text-start">Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredLoans.map((loan) => {
                      const isSelected = selectedLoan?.id === loan.id;
                      return (
                        <tr
                          key={loan.id}
                          onClick={() => setSelectedLoanId(loan.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-primary/10'
                              : 'hover:bg-card-subtle/60'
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
                              {loan.productName}
                            </p>
                          </th>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold">
                            {formatCurrency(
                              loan.principalAmountNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                            <p className="text-[10px] text-muted-foreground">
                              {loan.tenorMonths}m @ {loan.annualInterestRatePercent}%
                            </p>
                          </td>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-foreground">
                            {formatCurrency(
                              loan.outstandingBalanceNaira,
                              activeCountry.currencySymbol,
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
            </div>

            {/* Right 6 Columns: Selected Loan Appraisal, Disbursement & Repayment Schedule */}
            <div className="space-y-5 lg:col-span-6">
              {selectedLoan ? (
                <>
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-primary">
                            {selectedLoan.loanNumber}
                          </span>
                          <StatusBadge
                            label={selectedLoan.status}
                            tone={getLoanTone(selectedLoan.status)}
                          />
                        </div>
                        <h3 className="mt-1 text-base font-bold text-foreground">
                          {selectedLoan.memberName} ({selectedLoan.memberNumber})
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {selectedLoan.productName} — {selectedLoan.purpose}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPrintModalOpen(true)}
                      >
                        <Printer className="me-1.5 h-3.5 w-3.5" />
                        Print Offer / Schedule
                      </Button>
                    </div>

                    {/* Financial Summary Strip */}
                    <div className="grid grid-cols-3 gap-2.5 text-xs">
                      <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                        <span className="text-[11px] text-muted-foreground">
                          Principal + Interest
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold text-foreground">
                          {formatCurrency(
                            selectedLoan.totalRepayableNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                        <span className="text-[11px] text-muted-foreground">
                          Total Repaid
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(
                            selectedLoan.amountPaidNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                        <span className="text-[11px] text-muted-foreground">
                          Outstanding Balance
                        </span>
                        <p className="mt-1 font-mono text-sm font-bold text-foreground">
                          {formatCurrency(
                            selectedLoan.outstandingBalanceNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Guarantors Box */}
                    <div className="rounded-xl border border-border/80 bg-card-subtle/30 p-3.5 text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-foreground">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        Pledged Cooperator Guarantors
                      </span>
                      <p className="mt-1 text-muted-foreground">
                        1. <strong className="text-foreground">{selectedLoan.guarantorOneName}</strong> · 2.{' '}
                        <strong className="text-foreground">{selectedLoan.guarantorTwoName}</strong>
                      </p>
                    </div>

                    {/* Sequential Workflow Controls: Step 1 Credit Committee Quorum Vote -> Step 2 Manager 2FA OTP Disbursement */}
                    {selectedLoan.status ===
                      'Submitted — Pending Credit Committee' && (
                      <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              Step 1: Credit Committee Quorum Majority Voting (2 of 3 Required)
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Standard development &amp; credit loans require independent committee votes before disbursement.
                            </p>
                          </div>
                          <StatusBadge
                            label={`${(selectedLoan.committeeVotes ?? []).filter((v) => v.decision === 'Approve').length} / ${selectedLoan.requiredQuorumCount ?? 3} Votes`}
                            tone="info"
                          />
                        </div>

                        {(selectedLoan.committeeVotes ?? []).length > 0 && (
                          <div className="space-y-1.5 rounded-lg border border-border bg-card p-2.5 text-[11px]">
                            {(selectedLoan.committeeVotes ?? []).map((v) => (
                              <div
                                key={`${v.voterName}-${v.votedAt}`}
                                className="flex items-center justify-between gap-2"
                              >
                                <span className="font-medium text-foreground">
                                  {v.voterName}
                                </span>
                                <StatusBadge
                                  label={v.decision}
                                  tone={
                                    v.decision === 'Approve'
                                      ? 'success'
                                      : v.decision === 'Reject'
                                        ? 'danger'
                                        : 'warning'
                                  }
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {canApproveCommittee ? (
                          <div className="space-y-2.5">
                            <Select
                              value={committeeVoterName}
                              onValueChange={setCommitteeVoterName}
                            >
                              <SelectTrigger
                                aria-label="Select Credit Committee Member"
                                className="h-8 bg-card text-xs"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Deacon Samuel Obi (Committee Chair)">
                                  Deacon Samuel Obi (Committee Chair)
                                </SelectItem>
                                <SelectItem value="Hajiya Fatima Bello (Committee Member)">
                                  Hajiya Fatima Bello (Committee Member)
                                </SelectItem>
                                <SelectItem value="Mr. Daniel Kazah (Committee Member)">
                                  Mr. Daniel Kazah (Committee Member)
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              value={committeeVoteComment}
                              onChange={(e) =>
                                setCommitteeVoteComment(e.target.value)
                              }
                              placeholder="Mandatory committee appraisal remark..."
                              className="h-8 bg-card text-xs"
                            />
                            <div className="grid grid-cols-3 gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  const res = castLoanCommitteeVote(
                                    selectedLoan.id,
                                    {
                                      voterName: committeeVoterName,
                                      voterRole: 'Credit Committee Member',
                                      decision: 'Approve',
                                      comment: committeeVoteComment,
                                    },
                                  );
                                  if (res.outcome === 'Approved') {
                                    toast.success(
                                      `Quorum majority reached! ${selectedLoan.loanNumber} approved by Credit Committee.`,
                                    );
                                  } else {
                                    toast.info(
                                      `Recorded Approve vote from ${committeeVoterName}. Select a second committee member to complete quorum.`,
                                    );
                                  }
                                }}
                              >
                                <ShieldCheck className="me-1 h-3.5 w-3.5" />
                                Vote Approve
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  castLoanCommitteeVote(selectedLoan.id, {
                                    voterName: committeeVoterName,
                                    voterRole: 'Credit Committee Member',
                                    decision: 'Return',
                                    comment: committeeVoteComment,
                                  });
                                  toast.warning(
                                    `Vote recorded to return ${selectedLoan.loanNumber} for updated figures.`,
                                  );
                                }}
                              >
                                Return
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  castLoanCommitteeVote(selectedLoan.id, {
                                    voterName: committeeVoterName,
                                    voterRole: 'Credit Committee Member',
                                    decision: 'Reject',
                                    comment: committeeVoteComment,
                                  });
                                  toast.error(
                                    `Recorded Reject vote from ${committeeVoterName}.`,
                                  );
                                }}
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            Awaiting Credit Committee quorum vote.
                          </p>
                        )}
                      </div>
                    )}

                    {selectedLoan.status === 'Approved by Credit Committee' && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-2.5">
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          Step 2: Authorize EFT Disbursement to Member Account (2FA OTP Required)
                        </p>
                        {canDisburseManager ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setDisburseOtpOpen(true)}
                            className="w-full"
                          >
                            <Banknote className="me-1.5 h-4 w-4" />
                            Disburse Principal ({formatCurrency(selectedLoan.principalAmountNaira, activeCountry.currencySymbol, 0)}) via 2FA OTP
                          </Button>
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            Awaiting SACCO Manager EFT disbursement authorization.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Amortization & Repayment Schedule Table */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                          <CalendarClock className="h-4 w-4 text-primary" />
                          Amortization & Installment Repayment Schedule
                        </h4>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {selectedLoan.schedule.filter((r) => r.status === 'Paid').length} /{' '}
                          {selectedLoan.schedule.length} Paid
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
                            {selectedLoan.schedule.map((row) => (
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
                                    activeCountry.currencySymbol,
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
                                  ) : selectedLoan.status ===
                                      'Disbursed & Active' &&
                                    canPostRepayment ? (
                                    <Button
                                      type="button"
                                      variant={
                                        row.status === 'Due Next'
                                          ? 'default'
                                          : 'outline'
                                      }
                                      size="sm"
                                      className="h-7 px-2.5 text-[11px]"
                                      onClick={() => {
                                        postLoanRepayment(
                                          selectedLoan.id,
                                          row.installmentNumber,
                                        );
                                        toast.success(
                                          `Posted Installment #${row.installmentNumber} (${formatCurrency(row.totalInstallmentNaira, activeCountry.currencySymbol, 0)}) for ${selectedLoan.loanNumber}.`,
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
                  </div>

                  <WorkflowStatusTimeline
                    title="Loan Credit Appraisal & Disbursement History"
                    entries={buildLoanTimeline(selectedLoan)}
                  />
                </>
              ) : null}
            </div>
          </div>
        )}

        {loanDocumentArtifact && (
          <PrintableDocumentModal
            open={printModalOpen}
            onOpenChange={setPrintModalOpen}
            artifact={loanDocumentArtifact}
          />
        )}

        {selectedLoan && (
          <OtpAuthorisationModal
            open={disburseOtpOpen}
            onOpenChange={setDisburseOtpOpen}
            title="Authorize Loan Principal EFT Disbursement"
            recipientDescription="SACCO Manager / Treasurer (+234 803 ••• 0520)"
            actionLabel={`Verify OTP & Disburse ${formatCurrency(selectedLoan.principalAmountNaira, activeCountry.currencySymbol, 0)}`}
            onAuthorised={() => {
              advanceLoanStatus(selectedLoan.id, 'Disbursed & Active');
              toast.success(
                `2FA OTP verified. Disbursed ${formatCurrency(selectedLoan.principalAmountNaira, activeCountry.currencySymbol, 0)} for ${selectedLoan.loanNumber}. Repayment schedule is now active.`,
              );
            }}
          />
        )}
      </div>
    </RequirePermission>
  );
}
