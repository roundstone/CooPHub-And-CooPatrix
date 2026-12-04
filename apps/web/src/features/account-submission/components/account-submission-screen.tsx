'use client';

/**
 * Screen ID: AS-01, AS-03 & AS-05 | Annual Account Submission & Regulator Audit Review Workbench
 * - Displays annual financial returns submitted by cooperatives (both via direct Coopatrix financial transmission and portal upload)
 * - Supports all 4 required regulator statuses: Submitted, Under Review, Accepted, and Queried
 * - Interactive Regulator Audit Dossier showing Total Revenue, Net Surplus, Total Assets, Member Savings, Loan Portfolio,
 *   External Auditor attestation, and one-click Regulator Status transitions with WorkflowStatusTimeline
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  Plus,
  Search,
  Send,
  UploadCloud,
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
  PageHeader,
  RequirePermission,
  StatusBadge,
  WorkflowStatusTimeline,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  SEED_AREA_OFFICES,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type AccountReturnStatus,
  type KadunaAccountSubmission,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import type { SemanticStatusTone, WorkflowTimelineEntry } from '@/types';
import { toast } from 'sonner';

function getReturnStatusTone(status: AccountReturnStatus): SemanticStatusTone {
  switch (status) {
    case 'Accepted':
      return 'success';
    case 'Under Review':
      return 'info';
    case 'Submitted':
      return 'warning';
    case 'Queried':
      return 'danger';
    default:
      return 'offline';
  }
}

function buildReturnTimeline(
  sub: KadunaAccountSubmission,
): WorkflowTimelineEntry[] {
  const entries: WorkflowTimelineEntry[] = [
    {
      id: `${sub.id}-filed`,
      status: 'SUBMITTED',
      statusLabel: `Annual Financial Return Submitted (${sub.financialYear})`,
      tone: 'info',
      actorName: sub.submittedBy,
      actorRole: sub.sourceChannel,
      timestamp: sub.submittedAt,
      comment: `Audited by ${sub.externalAuditorFirm}. Total Assets: ₦${sub.totalAssetsNaira.toLocaleString()} · Net Surplus: ₦${sub.netSurplusNaira.toLocaleString()}.`,
    },
  ];

  if (
    sub.status === 'Under Review' ||
    sub.status === 'Accepted' ||
    sub.status === 'Queried'
  ) {
    entries.push({
      id: `${sub.id}-review`,
      status: 'UNDER_REVIEW',
      statusLabel: 'Assigned to State Cooperative Audit Desk',
      tone: 'info',
      actorName:
        sub.regulatorReviewer ??
        'Hajiya Zainab Lawal (Chief Cooperative Auditor, Kaduna)',
      actorRole: 'State Directorate Audit & Compliance Desk',
      timestamp: sub.submittedAt,
      comment:
        'Verifying 25% Statutory Reserve appropriation, trial balance reconciliation, and external auditor practising license.',
    });
  }

  if (sub.status === 'Queried') {
    entries.push({
      id: `${sub.id}-queried`,
      status: 'QUERIED',
      statusLabel: 'Audit Query Issued to Cooperative Treasurer',
      tone: 'danger',
      actorName:
        sub.regulatorReviewer ??
        'Hajiya Zainab Lawal (Chief Cooperative Auditor, Kaduna)',
      actorRole: 'State Directorate Audit & Compliance Desk',
      timestamp: new Date().toISOString(),
      comment:
        sub.regulatorRemarks ??
        'Please attach supporting depreciation schedule and signed AGM surplus appropriation resolution.',
    });
  }

  if (sub.status === 'Accepted') {
    entries.push({
      id: `${sub.id}-accepted`,
      status: 'ACCEPTED',
      statusLabel: 'Audited Annual Return Accepted & Filed',
      tone: 'success',
      actorName:
        sub.regulatorReviewer ??
        'Alhaji Suleiman Abdulkadir (Director of Cooperatives)',
      actorRole: 'State Director / Registrar of Cooperatives',
      timestamp: new Date().toISOString(),
      comment:
        sub.regulatorRemarks ??
        'Audited financial statements and statutory reserve appropriation verified and cleared for year-end dividend distribution.',
    });
  }

  return entries;
}

export function AccountSubmissionScreen() {
  const { hasPermission } = usePermissions();
  const canSubmitAccounts = hasPermission('accounts.submit');
  const canReviewAccounts = hasPermission('accounts.review');
  const {
    activeCountry,
    activeStateId,
    activeLgaId,
    setGeographyScope,
  } = useContextScopeStore();
  const {
    cooperatives,
    accountSubmissions,
    updateAccountSubmissionStatus,
    submitAnnualReturnFromCoopatrix,
  } = useKadunaDemoStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [selectedSubId, setSelectedSubId] = React.useState<string>(
    accountSubmissions[0]?.id ?? '',
  );
  const [reviewerNote, setReviewerNote] = React.useState<string>('');

  // Cooperative Filing Drawer / Form State
  const [showSubmitForm, setShowSubmitForm] = React.useState(false);
  const [filingYear, setFilingYear] = React.useState('FY 2025/2026');
  const [filingRevenue, setFilingRevenue] = React.useState(84200000);
  const [filingSurplus, setFilingSurplus] = React.useState(14850000);
  const [filingAssets, setFilingAssets] = React.useState(102400000);
  const [filingSavings, setFilingSavings] = React.useState(48750000);
  const [filingLoans, setFilingLoans] = React.useState(31400000);
  const [filingAuditor, setFilingAuditor] = React.useState(
    'Danladi, Bako & Co. (Chartered Accountants, Kaduna)',
  );
  const [attachedAuditFile, setAttachedAuditFile] = React.useState(
    'Zazzau_Sunrise_FY2025_2026_Audited_Financial_Statements.pdf',
  );

  const lgasForState = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter(
        (n) =>
          n.countryId === activeCountry.id &&
          (!activeStateId ||
            activeStateId === 'ALL' ||
            n.stateId === activeStateId),
      ),
    [activeCountry.id, activeStateId],
  );

  const filteredSubmissions = React.useMemo(() => {
    return accountSubmissions.filter((sub) => {
      const coop = cooperatives.find((c) => c.id === sub.cooperativeId);
      if (
        coop &&
        !matchesContextScope(
          coop.stateId,
          activeCountry.id,
          activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
        )
      ) {
        return false;
      }
      if (
        activeLgaId &&
        activeLgaId !== 'ALL' &&
        sub.lgaId !== activeLgaId
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && sub.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          sub.cooperativeName.toLowerCase().includes(q) ||
          sub.submissionRef.toLowerCase().includes(q) ||
          sub.externalAuditorFirm.toLowerCase().includes(q) ||
          sub.lgaName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accountSubmissions, activeLgaId, statusFilter, searchQuery]);

  const selectedSubmission = React.useMemo(
    () =>
      accountSubmissions.find((s) => s.id === selectedSubId) ||
      filteredSubmissions[0] ||
      accountSubmissions[0],
    [accountSubmissions, filteredSubmissions, selectedSubId],
  );

  const submittedCount = accountSubmissions.filter(
    (s) => s.status === 'Submitted',
  ).length;
  const underReviewCount = accountSubmissions.filter(
    (s) => s.status === 'Under Review',
  ).length;
  const acceptedCount = accountSubmissions.filter(
    (s) => s.status === 'Accepted',
  ).length;
  const queriedCount = accountSubmissions.filter(
    (s) => s.status === 'Queried',
  ).length;

  const handleFileAnnualReturn = (e: React.FormEvent) => {
    e.preventDefault();
    const record = submitAnnualReturnFromCoopatrix({
      financialYear: filingYear,
      totalRevenueNaira: Number(filingRevenue),
      netSurplusNaira: Number(filingSurplus),
      totalAssetsNaira: Number(filingAssets),
      memberSavingsNaira: Number(filingSavings),
      loanPortfolioNaira: Number(filingLoans),
      externalAuditorFirm: filingAuditor,
      submittedBy: 'Mr. Yohanna Auta (Treasurer)',
    });
    setSelectedSubId(record.id);
    setShowSubmitForm(false);
    toast.success(
      `Annual financial return (${record.submissionRef}) submitted for ${record.cooperativeName}.`,
    );
  };

  const handleStatusChange = (
    sub: KadunaAccountSubmission,
    nextStatus: AccountReturnStatus,
  ) => {
    const defaultNoteByStatus: Record<AccountReturnStatus, string> = {
      'Not Yet Submitted': '',
      Submitted: 'Return logged at State Cooperative Audit Desk.',
      'Under Review':
        'Assigned to Chief Cooperative Auditor for Trial Balance & Statutory Reserve verification.',
      Accepted:
        'Audited financial statements, 25% statutory reserve transfer, and external audit certificate verified and accepted.',
      Queried:
        'Please attach detailed fixed-asset depreciation schedule and signed AGM surplus appropriation minutes.',
    };

    const reviewer =
      nextStatus === 'Accepted'
        ? 'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)'
        : 'Hajiya Zainab Lawal (Chief Cooperative Auditor, Kaduna)';

    updateAccountSubmissionStatus(
      sub.id,
      nextStatus,
      reviewer,
      reviewerNote.trim() || defaultNoteByStatus[nextStatus],
    );
    setReviewerNote('');
    toast.success(
      `${sub.cooperativeName} (${sub.submissionRef}) marked as ${nextStatus}.`,
    );
  };

  return (
    <RequirePermission anyPermissions={['accounts.submit', 'accounts.review']}>
    <div className="space-y-6" data-screen-id="AS-01">
      <PageHeader
        screenId="AS-01"
        title="Annual Account Submissions & Regulator Audit Workbench"
        description="Submit audited annual financial returns and supervise cooperative compliance across Submitted, Under Review, Accepted, and Queried audit states."
        statusLabel={`${acceptedCount} Accepted · ${submittedCount + underReviewCount} In Audit`}
        statusTone="success"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/account-submission/settings">
                TAT Escalation &amp; Reports
              </Link>
            </Button>
            {canSubmitAccounts && (
              <Button
                type="button"
                size="sm"
                onClick={() => setShowSubmitForm((prev) => !prev)}
              >
                <Plus className="me-1.5 h-4 w-4" />
                {showSubmitForm
                  ? 'Close Return Filing Form'
                  : 'Submit Cooperative Annual Accounts'}
              </Button>
            )}
          </div>
        }
      />

      {/* Collapsible Cooperative Annual Accounts Filing Form */}
      {showSubmitForm && (
        <form
          onSubmit={handleFileAnnualReturn}
          aria-label="Submit Cooperative Annual Accounts Form"
          className="rounded-2xl border border-primary/30 bg-primary/5 p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Cooperative Treasurer Filing Desk
              </span>
              <h2 className="text-sm font-bold text-foreground">
                File Audited Annual Financial Statements & Surplus Schedule (
                {cooperatives[0]?.name})
              </h2>
            </div>
            <StatusBadge
              label="Synced with Coopatrix General Ledger"
              tone="info"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="filing-year"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Financial Year *
              </label>
              <Input
                id="filing-year"
                value={filingYear}
                onChange={(e) => setFilingYear(e.target.value)}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filing-revenue"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Gross Revenue ({activeCountry.currencySymbol}) *
              </label>
              <Input
                id="filing-revenue"
                type="number"
                value={filingRevenue}
                onChange={(e) => setFilingRevenue(Number(e.target.value))}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filing-surplus"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Net Audited Surplus ({activeCountry.currencySymbol}) *
              </label>
              <Input
                id="filing-surplus"
                type="number"
                value={filingSurplus}
                onChange={(e) => setFilingSurplus(Number(e.target.value))}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filing-assets"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Total Cooperative Assets ({activeCountry.currencySymbol}) *
              </label>
              <Input
                id="filing-assets"
                type="number"
                value={filingAssets}
                onChange={(e) => setFilingAssets(Number(e.target.value))}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filing-savings"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Member Savings Liability ({activeCountry.currencySymbol}) *
              </label>
              <Input
                id="filing-savings"
                type="number"
                value={filingSavings}
                onChange={(e) => setFilingSavings(Number(e.target.value))}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="filing-loans"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Performing Loan Portfolio ({activeCountry.currencySymbol}) *
              </label>
              <Input
                id="filing-loans"
                type="number"
                value={filingLoans}
                onChange={(e) => setFilingLoans(Number(e.target.value))}
                className="h-9 bg-card font-mono text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="filing-auditor"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Accredited External Auditor Firm *
              </label>
              <Input
                id="filing-auditor"
                value={filingAuditor}
                onChange={(e) => setFilingAuditor(e.target.value)}
                className="h-9 bg-card text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Signed Audit Report PDF
              </label>
              <label className="flex h-9 cursor-pointer items-center justify-between rounded-lg border border-border bg-card px-3 text-xs">
                <span className="truncate font-mono text-[11px] text-primary">
                  {attachedAuditFile}
                </span>
                <UploadCloud className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <input
                  type="file"
                  accept=".pdf,.xlsx"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setAttachedAuditFile(f.name);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" size="sm">
              <Send className="me-1.5 h-4 w-4" />
              Transmit Annual Financial Return to Regulator
            </Button>
          </div>
        </form>
      )}

      {/* 4-Column Status Filter KPI Strip (Submitted, Under Review, Accepted, Queried) */}
      <section
        aria-label="Annual Return Status Summary"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <button
            type="button"
            onClick={() =>
              setStatusFilter(
                statusFilter === 'Submitted' ? 'ALL' : 'Submitted',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              1. Submitted Returns
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {submittedCount}
            </p>
            <div className="mt-1.5">
              <StatusBadge label="Submitted" tone="warning" />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter(
                statusFilter === 'Under Review' ? 'ALL' : 'Under Review',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              2. Under Audit Review
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {underReviewCount}
            </p>
            <div className="mt-1.5">
              <StatusBadge label="Under Review" tone="info" />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'Accepted' ? 'ALL' : 'Accepted')
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              3. Accepted & Cleared
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {acceptedCount}
            </p>
            <div className="mt-1.5">
              <StatusBadge label="Accepted" tone="success" />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'Queried' ? 'ALL' : 'Queried')
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              4. Queried for Clarification
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {queriedCount}
            </p>
            <div className="mt-1.5">
              <StatusBadge label="Queried" tone="danger" />
            </div>
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <search
        aria-label="Filter Annual Account Submissions"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search return reference (RET-KD-...), cooperative name, external auditor, or LGA..."
              className="h-9 ps-9 text-xs"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              value={activeLgaId ?? 'ALL'}
              onValueChange={(val) =>
                setGeographyScope({
                  stateId:
                    !activeStateId || activeStateId === 'ALL'
                      ? 'NG-KD'
                      : activeStateId,
                  lgaId: val,
                })
              }
            >
              <SelectTrigger
                aria-label="Filter by Local Government Area"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All LGAs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  All {activeCountry.addressLabels.level2}s
                </SelectItem>
                {lgasForState.map((lga) => (
                  <SelectItem key={lga.id} value={lga.id}>
                    {lga.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-3">
            <Select
              value={statusFilter}
              onValueChange={(val) => setStatusFilter(val)}
            >
              <SelectTrigger
                aria-label="Filter by Audit Status"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All Audit Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Audit Statuses</SelectItem>
                <SelectItem value="Submitted">Submitted</SelectItem>
                <SelectItem value="Under Review">Under Review</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
                <SelectItem value="Queried">Queried</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </search>

      {/* Main Split Workbench: Left Returns Table + Right Regulator Audit Review Panel */}
      {filteredSubmissions.length === 0 ? (
        <NoResultsState
          searchQuery={searchQuery || statusFilter}
          onResetFilters={() => {
            setSearchQuery('');
            setStatusFilter('ALL');
            setGeographyScope({ stateId: 'NG-KD', lgaId: 'ALL' });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Submitted Annual Financial Returns Table */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Filed Annual Financial Returns ({filteredSubmissions.length})
              </h2>
              <span className="text-xs text-muted-foreground">
                Select any filing to inspect audited figures & update status
              </span>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Cooperative annual account submissions"
              className="overflow-x-auto"
            >
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 ps-3 pe-2 text-start">
                      Return Ref & Cooperative
                    </th>
                    <th className="px-2.5 py-3 text-end">Gross Revenue</th>
                    <th className="px-2.5 py-3 text-end">Net Surplus</th>
                    <th className="py-3 ps-2 pe-3 text-start">
                      Source & Audit Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredSubmissions.map((sub) => {
                    const isSelected = selectedSubmission?.id === sub.id;
                    return (
                      <tr
                        key={sub.id}
                        onClick={() => setSelectedSubId(sub.id)}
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
                          <div className="flex items-start gap-2">
                            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <div>
                              <span className="font-mono text-xs font-bold text-primary">
                                {sub.submissionRef} · {sub.financialYear}
                              </span>
                              <p className="font-semibold text-foreground">
                                {sub.cooperativeName}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {sub.lgaName} · {sub.wardName}
                              </p>
                            </div>
                          </div>
                        </th>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold">
                          {formatCurrency(
                            sub.totalRevenueNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(
                            sub.netSurplusNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </td>
                        <td className="py-3.5 ps-2 pe-3">
                          <StatusBadge
                            label={sub.status}
                            tone={getReturnStatusTone(sub.status)}
                          />
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {sub.sourceChannel}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 5 Columns: Regulator Financial Statement Inspector & Decision Controls */}
          <div className="space-y-5 lg:col-span-5">
            {selectedSubmission ? (
              <>
                <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                  <div className="border-b border-border pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {selectedSubmission.submissionRef} ·{' '}
                        {selectedSubmission.financialYear}
                      </span>
                      <StatusBadge
                        label={selectedSubmission.status}
                        tone={getReturnStatusTone(selectedSubmission.status)}
                      />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-foreground">
                      {selectedSubmission.cooperativeName}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      External Auditor:{' '}
                      <strong className="text-foreground">
                        {selectedSubmission.externalAuditorFirm}
                      </strong>
                    </p>
                  </div>

                  {/* Audited Balance Sheet & Surplus Summary Grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        Gross Annual Revenue
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-foreground">
                        {formatCurrency(
                          selectedSubmission.totalRevenueNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        Net Audited Surplus
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(
                          selectedSubmission.netSurplusNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        Total Cooperative Assets
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-foreground">
                        {formatCurrency(
                          selectedSubmission.totalAssetsNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        Member Savings & Loans
                      </span>
                      <p className="mt-1 font-mono text-xs font-semibold text-foreground">
                        Sav:{' '}
                        {formatCurrency(
                          selectedSubmission.memberSavingsNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Loans:{' '}
                        {formatCurrency(
                          selectedSubmission.loanPortfolioNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Attached Schedules */}
                  <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/30 text-xs">
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                        Audited Trial Balance & Income Statement
                      </span>
                      <StatusBadge label="Balanced" tone="success" />
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        <FileCheck2 className="h-3.5 w-3.5 text-primary" />
                        Statutory Reserve Appropriation (25% ={' '}
                        {formatCurrency(
                          Math.round(selectedSubmission.netSurplusNaira * 0.25),
                          activeCountry.currencySymbol,
                          0,
                        )}
                        )
                      </span>
                      <StatusBadge label="Compliant" tone="success" />
                    </div>
                  </div>

                  {/* Regulator Audit Decision Controls */}
                  {canReviewAccounts ? (
                    <div className="space-y-3 rounded-xl border border-border bg-card-subtle/50 p-4">
                      <label
                        htmlFor="audit-reviewer-note"
                        className="block text-xs font-semibold text-foreground"
                      >
                        Regulator Audit Remarks / Query Instruction
                      </label>
                      <Input
                        id="audit-reviewer-note"
                        value={reviewerNote}
                        onChange={(e) => setReviewerNote(e.target.value)}
                        placeholder="Enter audit clearance note or query instruction..."
                        className="h-9 bg-card text-xs"
                      />

                      <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                        <Button
                          type="button"
                          variant={
                            selectedSubmission.status === 'Under Review'
                              ? 'secondary'
                              : 'outline'
                          }
                          size="sm"
                          onClick={() =>
                            handleStatusChange(
                              selectedSubmission,
                              'Under Review',
                            )
                          }
                          className="text-xs"
                        >
                          <Clock className="me-1 h-3.5 w-3.5" />
                          Mark Under Review
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(selectedSubmission, 'Accepted')
                          }
                          className="text-xs"
                        >
                          <CheckCircle2 className="me-1 h-3.5 w-3.5" />
                          Accept Return
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(selectedSubmission, 'Queried')
                          }
                          className="text-xs text-destructive hover:text-destructive"
                        >
                          <AlertCircle className="me-1 h-3.5 w-3.5" />
                          Query Return
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-border bg-card-subtle/50 px-3.5 py-2.5 text-xs text-muted-foreground">
                      Cooperative View: Audit review status decisions (`Under Review`, `Accepted`, `Queried`) are executed by the State Directorate Cooperative Audit Desk.
                    </p>
                  )}
                </div>

                <WorkflowStatusTimeline
                  title="Annual Return Audit Trail"
                  entries={buildReturnTimeline(selectedSubmission)}
                />
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
    </RequirePermission>
  );
}
