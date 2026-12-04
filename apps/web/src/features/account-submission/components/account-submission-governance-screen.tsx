'use client';

/**
 * Screen IDs: AS-06, AS-07 & AS-08
 * CooPHuB Phase 5 — Submission Recipients, Turnaround Time (TAT) & Director Escalation,
 * and Account Submission Compliance Dashboard & Reports.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  MailCheck,
  Send,
  ShieldAlert,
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type AccountSettingsTab = 'recipients' | 'tat' | 'reports';

interface SubmissionRecipient {
  id: string;
  roleLabel: string;
  email: string;
  enabled: boolean;
}

const INITIAL_RECIPIENTS: SubmissionRecipient[] = [
  {
    id: 'REC-STATE-DEPT',
    roleLabel: 'State Department of Cooperatives',
    email: 'audit.desk@kadunacooperatives.gov.ng',
    enabled: true,
  },
  {
    id: 'REC-STATE-FED',
    roleLabel: 'State Cooperative Federation (KADCOFED)',
    email: 'compliance@kadcofed.org.ng',
    enabled: true,
  },
  {
    id: 'REC-CAO',
    roleLabel: 'Cooperative Area Officer (Area Office)',
    email: 'area.officers@kadunacooperatives.gov.ng',
    enabled: true,
  },
  {
    id: 'REC-LGA-FED',
    roleLabel: 'Federation Local Government Cooperative Officer',
    email: 'lga.desks@kadcofed.org.ng',
    enabled: false,
  },
];

export function AccountSubmissionSettingsAndReportsScreen() {
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives: allCooperatives, accountSubmissions: allSubmissions } =
    useKadunaDemoStore();

  const cooperatives = React.useMemo(
    () =>
      allCooperatives.filter((c) =>
        matchesContextScope(c.stateId, activeCountry.id, activeStateId),
      ),
    [allCooperatives, activeCountry.id, activeStateId],
  );

  const accountSubmissions = React.useMemo(() => {
    const ids = new Set(cooperatives.map((c) => c.id));
    return allSubmissions.filter((s) => ids.has(s.cooperativeId));
  }, [allSubmissions, cooperatives]);

  const [activeTab, setActiveTab] =
    React.useState<AccountSettingsTab>('tat');
  const [recipients, setRecipients] =
    React.useState<SubmissionRecipient[]>(INITIAL_RECIPIENTS);

  const [standardTatDays, setStandardTatDays] = React.useState('14');
  const [reminderIntervalDays, setReminderIntervalDays] = React.useState('3');
  const [directorEscalationEmail, setDirectorEscalationEmail] = React.useState(
    'director.cooperatives@kadunacooperatives.gov.ng',
  );
  const [escalatedIds, setEscalatedIds] = React.useState<string[]>([]);
  const [selectedLgaFilter, setSelectedLgaFilter] = React.useState('ALL');

  const lgaOptions = React.useMemo(
    () => Array.from(new Set(cooperatives.map((c) => c.lgaName))).sort(),
    [cooperatives],
  );

  const filteredSubmissions = React.useMemo(() => {
    if (selectedLgaFilter === 'ALL') return accountSubmissions;
    const coopIdsInLga = new Set(
      cooperatives
        .filter((c) => c.lgaName === selectedLgaFilter)
        .map((c) => c.id),
    );
    return accountSubmissions.filter((s) => coopIdsInLga.has(s.cooperativeId));
  }, [accountSubmissions, cooperatives, selectedLgaFilter]);

  const acceptedCount = filteredSubmissions.filter(
    (s) => s.status === 'Accepted',
  ).length;
  const inReviewCount = filteredSubmissions.filter(
    (s) => s.status === 'Under Review' || s.status === 'Submitted',
  ).length;
  const queriedCount = filteredSubmissions.filter(
    (s) => s.status === 'Queried',
  ).length;
  const complianceRate =
    filteredSubmissions.length > 0
      ? Math.round((acceptedCount / filteredSubmissions.length) * 100)
      : 0;

  const totalReportedAssets = filteredSubmissions.reduce(
    (sum, s) => sum + s.totalAssetsNaira,
    0,
  );
  const totalReportedSurplus = filteredSubmissions.reduce(
    (sum, s) => sum + s.netSurplusNaira,
    0,
  );

  const handleToggleRecipient = (id: string) => {
    setRecipients((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    );
  };

  const handleEmailChange = (id: string, email: string) => {
    setRecipients((prev) =>
      prev.map((r) => (r.id === id ? { ...r, email } : r)),
    );
  };

  const handleSaveRecipients = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Saved ${recipients.filter((r) => r.enabled).length} active submission recipient desks.`,
    );
  };

  const handleSaveTatPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Audit Turnaround Time set to ${standardTatDays} working days with escalation to ${directorEscalationEmail}.`,
    );
  };

  const handleEscalateToDirector = (submissionId: string, coopName: string) => {
    if (escalatedIds.includes(submissionId)) return;
    setEscalatedIds((prev) => [...prev, submissionId]);
    toast.success(
      `Escalated ${coopName} annual return to the Director of Cooperatives (${directorEscalationEmail}).`,
    );
  };

  const tatLimit = Math.max(1, Number(standardTatDays) || 14);

  return (
    <RequirePermission anyPermissions={['accounts.review', 'accounts.submit']}>
      <div className="space-y-6" data-screen-id="AS-06">
        <PageHeader
          screenId="AS-06"
          title="Annual Account Recipients, Turnaround Escalation & Reports"
          description="Configure official submission routing, monitor audit turnaround time (TAT) breaches with Director escalation, and review compliance metrics."
          statusLabel={`${complianceRate}% Accepted · ${escalatedIds.length} Escalated`}
          statusTone={escalatedIds.length > 0 ? 'warning' : 'success'}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/account-submission">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Account Submissions
              </Link>
            </Button>
          }
        />

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Account submission settings and reports tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tat'}
            onClick={() => setActiveTab('tat')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'tat'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Turnaround Time &amp; Escalation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recipients'}
            onClick={() => setActiveTab('recipients')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'recipients'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <MailCheck className="h-3.5 w-3.5" />
            Submission Recipients
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'reports'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Compliance &amp; Asset Reports
          </button>
        </div>

        {/* Tab 1: TAT & Escalation (AS-07) */}
        {activeTab === 'tat' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveTatPolicy}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Audit Turnaround Time (TAT) &amp; Director Escalation Policy
                </h2>
                <p className="text-xs text-muted-foreground">
                  Define the maximum review window before pending or queried returns automatically escalate to the Director&apos;s office.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="tat-days" className="text-xs font-semibold">
                    Standard Review TAT (Working Days)
                  </Label>
                  <Input
                    id="tat-days"
                    type="number"
                    min={1}
                    value={standardTatDays}
                    onChange={(e) => setStandardTatDays(e.target.value)}
                    className="mt-1 h-9 font-mono text-xs"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="tat-reminder-days"
                    className="text-xs font-semibold"
                  >
                    Periodic Cooperative Update Interval (Days)
                  </Label>
                  <Input
                    id="tat-reminder-days"
                    type="number"
                    min={1}
                    value={reminderIntervalDays}
                    onChange={(e) => setReminderIntervalDays(e.target.value)}
                    className="mt-1 h-9 font-mono text-xs"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="director-email"
                    className="text-xs font-semibold"
                  >
                    Director&apos;s Office Escalation Email
                  </Label>
                  <Input
                    id="director-email"
                    type="email"
                    value={directorEscalationEmail}
                    onChange={(e) => setDirectorEscalationEmail(e.target.value)}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  <CheckCircle2 className="me-1.5 h-4 w-4" />
                  Save TAT &amp; Escalation Rules
                </Button>
              </div>
            </form>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Active Filings Turnaround Queue
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Filings exceeding {tatLimit} working days without final sign-off can be escalated directly to the Director of Cooperatives.
                  </p>
                </div>
                <StatusBadge
                  label={`${accountSubmissions.length} Tracked Filings`}
                  tone="info"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Reference
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Cooperative Society
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Submitted Date
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Elapsed / TAT
                      </th>
                      <th className="py-2.5 pe-4 text-start font-semibold">
                        Audit Status
                      </th>
                      <th className="py-2.5 text-end font-semibold">
                        Escalation Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {accountSubmissions.map((sub, idx) => {
                      const simulatedElapsed =
                        sub.status === 'Accepted'
                          ? 6
                          : sub.status === 'Queried'
                            ? tatLimit + 4 + idx
                            : tatLimit - 2 + idx * 3;
                      const isBreached =
                        sub.status !== 'Accepted' &&
                        simulatedElapsed > tatLimit;
                      const isEscalated = escalatedIds.includes(sub.id);

                      return (
                        <tr key={sub.id}>
                          <td className="py-3 pe-4 font-mono text-[11px] font-semibold text-foreground">
                            {sub.submissionRef}
                          </td>
                          <td className="py-3 pe-4 font-medium text-foreground">
                            {sub.cooperativeName}
                          </td>
                          <td className="py-3 pe-4 text-muted-foreground">
                            {formatDisplayDate(sub.submittedAt)}
                          </td>
                          <td className="py-3 pe-4 font-mono tabular-nums">
                            {simulatedElapsed}d / {tatLimit}d
                          </td>
                          <td className="py-3 pe-4">
                            <StatusBadge
                              label={
                                isEscalated
                                  ? 'Escalated to Director'
                                  : isBreached
                                    ? 'TAT Breached'
                                    : sub.status
                              }
                              tone={
                                isEscalated || isBreached
                                  ? 'danger'
                                  : sub.status === 'Accepted'
                                    ? 'success'
                                    : 'warning'
                              }
                            />
                          </td>
                          <td className="py-3 text-end">
                            {sub.status === 'Accepted' ? (
                              <span className="text-[11px] text-muted-foreground">
                                Completed
                              </span>
                            ) : isEscalated ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Director Notified
                              </span>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                variant={isBreached ? 'destructive' : 'outline'}
                                onClick={() =>
                                  handleEscalateToDirector(
                                    sub.id,
                                    sub.cooperativeName,
                                  )
                                }
                              >
                                <ShieldAlert className="me-1.5 h-3.5 w-3.5" />
                                Escalate to Director
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Submission Recipients (AS-06) */}
        {activeTab === 'recipients' && (
          <form
            onSubmit={handleSaveRecipients}
            className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
          >
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Statutory Submission Recipients Routing
              </h2>
              <p className="text-xs text-muted-foreground">
                Select which regulatory and federation desks automatically receive copies of every audited annual account filing.
              </p>
            </div>

            <div className="space-y-3">
              {recipients.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <label className="flex items-center gap-3 text-xs font-semibold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rec.enabled}
                      onChange={() => handleToggleRecipient(rec.id)}
                      className="h-4 w-4 rounded border-border text-primary"
                    />
                    {rec.roleLabel}
                  </label>
                  <div className="sm:w-80">
                    <Input
                      type="email"
                      aria-label={`${rec.roleLabel} email`}
                      value={rec.email}
                      onChange={(e) =>
                        handleEmailChange(rec.id, e.target.value)
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="sm">
                <Send className="me-1.5 h-4 w-4" />
                Save Recipient Routing
              </Button>
            </div>
          </form>
        )}

        {/* Tab 3: Compliance & Asset Reports (AS-08) */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Annual Account Compliance &amp; Asset Rollup
                </h2>
                <p className="text-xs text-muted-foreground">
                  Filter filings by {activeCountry.addressLabels.level2} to inspect acceptance rates and reported balance sheets.
                </p>
              </div>
              <div className="w-60">
                <Select
                  value={selectedLgaFilter}
                  onValueChange={setSelectedLgaFilter}
                >
                  <SelectTrigger aria-label="Filter reports by area office">
                    <SelectValue placeholder="All Area Offices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Area Offices</SelectItem>
                    {lgaOptions.map((lga) => (
                      <SelectItem key={lga} value={lga}>
                        {lga}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Compliance Acceptance Rate
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                  {complianceRate}%
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {acceptedCount} Accepted · {inReviewCount} In Review ·{' '}
                  {queriedCount} Queried
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Reported Total Assets
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                  {formatCurrency(totalReportedAssets, activeCountry.currencySymbol)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Across {filteredSubmissions.length} audited returns
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Reported Net Surplus
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
                  {formatCurrency(totalReportedSurplus, activeCountry.currencySymbol)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Subject to 25% Statutory Reserve
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Queried / Action Required
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
                  {queriedCount}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Awaiting external auditor schedules
                </p>
              </div>
            </div>

            {queriedCount > 0 && (
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <div className="flex items-center gap-3 text-xs text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    {queriedCount} cooperative filing(s) remain queried. Review unresolved compliance infractions in Governance &amp; Compliance.
                  </span>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/coophub/governance">Open Governance</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </RequirePermission>
  );
}
