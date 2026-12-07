'use client';

/**
 * Screen IDs: GV-01..GV-07
 * CooPHuB Phase 5 — Cooperative Governance Dashboard, Statutory Policies Repository,
 * Policy Broadcasts, Compliance & Infractions Surveillance, Alerts & Reminders,
 * Weekly Ageing Report, and AGM & Executive Trustee Dates.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertOctagon,
  BellRing,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  FileSpreadsheet,
  Megaphone,
  Plus,
  Scale,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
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
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatDisplayDate } from '@/lib/utils/formatters';
import {
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';

type GovernanceTab =
  | 'overview'
  | 'policies'
  | 'infractions'
  | 'alerts'
  | 'ageing';

interface StatutoryPolicy {
  id: string;
  title: string;
  source: 'Cooperative Societies Act' | 'Model Cooperative Bye-Laws' | 'Regulatory Circular';
  effectiveDate: string;
  summary: string;
}

interface PolicyBroadcastLog {
  id: string;
  policyTitle: string;
  targetAudience: string;
  message: string;
  recipientCount: number;
  sentAt: string;
}

interface AlertDeliveryLog {
  id: string;
  cooperativeName: string;
  channel: 'SMS & Email' | 'Email';
  trigger: string;
  recipients: string;
  sentAt: string;
  status: 'Delivered' | 'Scheduled';
}

const STATUTORY_POLICIES: StatutoryPolicy[] = [
  {
    id: 'POL-01',
    title: 'Section 34 — Annual Audited Accounts & 25% Statutory Reserve',
    source: 'Cooperative Societies Act',
    effectiveDate: '2026-01-01',
    summary:
      'Every registered society must submit audited financial statements within 90 days of financial year-end and appropriate at least 25% of net surplus to the Statutory Reserve.',
  },
  {
    id: 'POL-02',
    title: 'Executive Committee Tenure Limit & Mandatory AGM Renewal',
    source: 'Model Cooperative Bye-Laws',
    effectiveDate: '2025-07-01',
    summary:
      'Elected trustees serve a maximum 3-year term per mandate. Societies with expired executive tenures must convene an Annual General Meeting within 30 days.',
  },
  {
    id: 'POL-03',
    title: 'CooPay Statutory Levy & Intervention Escrow Compliance',
    source: 'Regulatory Circular',
    effectiveDate: '2026-02-15',
    summary:
      'Only societies with active status, verified KYC, and up-to-date supervision levies qualify for state intervention grants without a Director waiver.',
  },
];

const INITIAL_BROADCASTS: PolicyBroadcastLog[] = [
  {
    id: 'BRD-2026-01',
    policyTitle: 'Section 34 — Annual Audited Accounts & 25% Statutory Reserve',
    targetAudience: 'All Registered Cooperatives (Kaduna State)',
    message:
      'Reminder: FY 2025/2026 audited financial returns are due for electronic filing via Coopatrix or CooPHuB portal.',
    recipientCount: 6,
    sentAt: '2026-03-01T09:30:00Z',
  },
];

const INITIAL_ALERTS: AlertDeliveryLog[] = [
  {
    id: 'ALT-01',
    cooperativeName: 'Rigachikun Dairy Cooperative Society',
    channel: 'SMS & Email',
    trigger: 'Annual Return Queried — 14-Day Cure Window',
    recipients: 'Society Secretary, Treasurer, Igabi Area Officer',
    sentAt: '2026-03-10T08:00:00Z',
    status: 'Delivered',
  },
  {
    id: 'ALT-02',
    cooperativeName: 'Barnawa Women Micro-Credit Cooperative',
    channel: 'Email',
    trigger: 'Executive Trustee Tenure Expiring in 30 Days',
    recipients: 'President, Secretary, Kaduna South CAO',
    sentAt: '2026-03-14T10:15:00Z',
    status: 'Delivered',
  },
];

export function GovernanceDashboardScreen() {
  const { hasPermission } = usePermissions();
  const canManagePolicies = hasPermission('governance.broadcast');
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

  const [activeTab, setActiveTab] = React.useState<GovernanceTab>('overview');

  // GV-07: AGM & Executive Dates overrides
  const [selectedCoopId, setSelectedCoopId] = React.useState(
    cooperatives[0]?.id ?? '',
  );
  const [lastAgmDate, setLastAgmDate] = React.useState('2025-11-18');
  const [nextAgmDueDate, setNextAgmDueDate] = React.useState('2026-11-18');
  const [tenureExpiryDate, setTenureExpiryDate] = React.useState('2027-06-30');
  const [agmOverrides, setAgmOverrides] = React.useState<
    Record<
      string,
      { lastAgm: string; nextAgm: string; tenureExpiry: string }
    >
  >({});

  // GV-02 & GV-03: Statutory Policies / Bye-Laws + Policy Broadcast composer
  const [policies, setPolicies] =
    React.useState<StatutoryPolicy[]>(STATUTORY_POLICIES);
  const [createPolicyOpen, setCreatePolicyOpen] = React.useState(false);
  const [newPolicyTitle, setNewPolicyTitle] = React.useState('');
  const [newPolicySource, setNewPolicySource] = React.useState<
    StatutoryPolicy['source']
  >('Model Cooperative Bye-Laws');
  const [newPolicyEffectiveDate, setNewPolicyEffectiveDate] = React.useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [newPolicySummary, setNewPolicySummary] = React.useState('');

  const [selectedPolicyId, setSelectedPolicyId] = React.useState(
    STATUTORY_POLICIES[0].id,
  );
  const [broadcastTargetLga, setBroadcastTargetLga] = React.useState('ALL');
  const [broadcastMessage, setBroadcastMessage] = React.useState(
    'Please ensure all audited schedules and AGM minutes are uploaded before the statutory deadline.',
  );
  const [broadcastLogs, setBroadcastLogs] =
    React.useState<PolicyBroadcastLog[]>(INITIAL_BROADCASTS);

  // GV-04: Infractions severity filter
  const [severityFilter, setSeverityFilter] = React.useState('ALL');

  // GV-05: Alerts log
  const [alertLogs, setAlertLogs] =
    React.useState<AlertDeliveryLog[]>(INITIAL_ALERTS);

  // GV-06: Ageing filter
  const [ageingLgaFilter, setAgeingLgaFilter] = React.useState('ALL');

  const lgaOptions = React.useMemo(
    () => Array.from(new Set(cooperatives.map((c) => c.lgaName))).sort(),
    [cooperatives],
  );

  const governanceRows = React.useMemo(() => {
    return cooperatives.map((coop, idx) => {
      const meta = deriveCooperativeGovernanceMeta(coop);
      const submission = accountSubmissions.find(
        (s) => s.cooperativeId === coop.id,
      );
      const override = agmOverrides[coop.id];
      const tenureExpiry = override?.tenureExpiry ?? meta.executiveTenureExpiry;
      const nextAgm = override?.nextAgm ?? '2026-11-18';
      const lastAgm = override?.lastAgm ?? '2025-11-18';

      const hasInfraction =
        coop.enumerationStatus === 'Flagged for Review' ||
        submission?.status === 'Queried' ||
        !submission;
      const severity: 'Critical' | 'Warning' | 'Compliant' =
        coop.enumerationStatus === 'Flagged for Review' ||
        submission?.status === 'Queried'
          ? 'Critical'
          : !submission
            ? 'Warning'
            : 'Compliant';

      // Ageing bucket assignment for GV-06
      const ageingBucket =
        submission?.status === 'Accepted'
          ? 'Compliant'
          : submission?.status === 'Queried'
            ? '31–90d Overdue'
            : idx % 3 === 0
              ? 'Due in 30d'
              : idx % 2 === 0
                ? '1–30d Overdue'
                : 'Due in 7d';

      return {
        coop,
        meta,
        submission,
        lastAgm,
        nextAgm,
        tenureExpiry,
        hasInfraction,
        severity,
        ageingBucket,
      };
    });
  }, [accountSubmissions, agmOverrides, cooperatives]);

  const infractions = React.useMemo(() => {
    return governanceRows.filter((row) => {
      if (!row.hasInfraction) return false;
      if (severityFilter === 'ALL') return true;
      return row.severity === severityFilter;
    });
  }, [governanceRows, severityFilter]);

  const filteredAgeingRows = React.useMemo(() => {
    if (ageingLgaFilter === 'ALL') return governanceRows;
    return governanceRows.filter((r) => r.coop.lgaName === ageingLgaFilter);
  }, [ageingLgaFilter, governanceRows]);

  const handleSaveAgmDates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoopId) return;
    setAgmOverrides((prev) => ({
      ...prev,
      [selectedCoopId]: {
        lastAgm: lastAgmDate,
        nextAgm: nextAgmDueDate,
        tenureExpiry: tenureExpiryDate,
      },
    }));
    const coopName =
      cooperatives.find((c) => c.id === selectedCoopId)?.name ?? 'Cooperative';
    toast.success(`Updated AGM & Executive Trustee dates for ${coopName}.`);
  };

  const handleCreatePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPolicyTitle.trim() || !newPolicySummary.trim()) {
      toast.error('Enter both a policy/bye-law title and summary.');
      return;
    }
    const created: StatutoryPolicy = {
      id: `POL-${String(policies.length + 1).padStart(2, '0')}-${Date.now()}`,
      title: newPolicyTitle.trim(),
      source: newPolicySource,
      effectiveDate:
        newPolicyEffectiveDate || new Date().toISOString().slice(0, 10),
      summary: newPolicySummary.trim(),
    };
    setPolicies((prev) => [created, ...prev]);
    setSelectedPolicyId(created.id);
    setNewPolicyTitle('');
    setNewPolicySummary('');
    setCreatePolicyOpen(false);
    toast.success(`Added "${created.title}" (${created.source}) to repository.`);
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    const policy =
      policies.find((p) => p.id === selectedPolicyId) ?? policies[0];
    const targetCoops =
      broadcastTargetLga === 'ALL'
        ? cooperatives
        : cooperatives.filter((c) => c.lgaName === broadcastTargetLga);

    const newLog: PolicyBroadcastLog = {
      id: `BRD-2026-0${broadcastLogs.length + 1}`,
      policyTitle: policy.title,
      targetAudience:
        broadcastTargetLga === 'ALL'
          ? `All ${activeCountry.addressLabels.level2}s`
          : broadcastTargetLga,
      message: broadcastMessage.trim(),
      recipientCount: targetCoops.length,
      sentAt: new Date().toISOString(),
    };

    setBroadcastLogs((prev) => [newLog, ...prev]);
    toast.success(
      `Policy broadcast dispatched to ${targetCoops.length} cooperative society(ies).`,
    );
  };

  const handleTriggerAlert = (coopName: string, triggerReason: string) => {
    const newAlert: AlertDeliveryLog = {
      id: `ALT-0${alertLogs.length + 1}`,
      cooperativeName: coopName,
      channel: 'SMS & Email',
      trigger: triggerReason,
      recipients: 'Trustees, Secretary & Area Cooperative Officer',
      sentAt: new Date().toISOString(),
      status: 'Delivered',
    };
    setAlertLogs((prev) => [newAlert, ...prev]);
    toast.success(`Reminder alert dispatched to ${coopName}.`);
  };

  return (
    <RequirePermission
      anyPermissions={['governance.view', 'governance.broadcast']}
    >
      <div className="space-y-6" data-screen-id="GV-01">
        <PageHeader
          screenId="GV-01"
          title="Governance, Compliance, Policy Broadcasts & Ageing"
          description="Monitor cooperative lifecycle health, statutory policies, policy broadcasts, trustee infractions, automated reminders, and weekly compliance ageing."
          statusLabel={`${infractions.length} Flagged · ${broadcastLogs.length} Broadcasts`}
          statusTone={infractions.length > 0 ? 'warning' : 'success'}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/governance/executive-tenure">
                  Executive Officers Tenure
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/account-submission/settings">
                  TAT Escalation &amp; Reports
                </Link>
              </Button>
            </div>
          }
        />

        {/* Tab Navigation */}
        <div
          role="tablist"
          aria-label="Governance and compliance tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'overview'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            Compliance Health &amp; AGM Dates
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'policies'}
            onClick={() => setActiveTab('policies')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'policies'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" />
            Policies &amp; Broadcasts
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'infractions'}
            onClick={() => setActiveTab('infractions')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'infractions'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Compliance &amp; Infractions ({infractions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'alerts'}
            onClick={() => setActiveTab('alerts')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'alerts'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            Alerts &amp; Reminders
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ageing'}
            onClick={() => setActiveTab('ageing')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'ageing'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Weekly Ageing Report
          </button>
        </div>

        {/* Tab 1: GV-01 & GV-07 */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {governanceRows.map(({ coop, meta, submission, nextAgm, tenureExpiry }) => (
                <div
                  key={coop.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">
                        {coop.name}
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        {coop.lgaName} · {coop.cooperativeType}
                      </p>
                    </div>
                    <StatusBadge
                      label={meta.ratingGrade}
                      tone={
                        meta.ratingGrade === 'Grade A' ||
                        meta.ratingGrade === 'Grade B'
                          ? 'success'
                          : 'warning'
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/40 p-3 text-[11px]">
                    <div>
                      <span className="text-muted-foreground block">
                        Lifecycle
                      </span>
                      <span className="font-semibold text-foreground">
                        {meta.lifecycleStatus}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">
                        Annual Return
                      </span>
                      <span className="font-semibold text-foreground">
                        {submission?.status ?? 'Pending Filing'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">
                        Next AGM Due
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {nextAgm}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">
                        Tenure Expiry
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {tenureExpiry}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* GV-07: AGM & Executive Dates Form */}
            <form
              onSubmit={handleSaveAgmDates}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Update AGM &amp; Executive Trustee Tenure Dates
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label className="text-xs font-semibold">
                    Cooperative Society
                  </Label>
                  <Select
                    value={selectedCoopId}
                    onValueChange={setSelectedCoopId}
                  >
                    <SelectTrigger
                      aria-label="Select cooperative for AGM dates"
                      className="mt-1"
                    >
                      <SelectValue placeholder="Choose cooperative" />
                    </SelectTrigger>
                    <SelectContent>
                      {cooperatives.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="last-agm" className="text-xs font-semibold">
                    Last AGM Date
                  </Label>
                  <DatePicker
                    id="last-agm"
                    value={lastAgmDate}
                    onChange={setLastAgmDate}
                    className="mt-1 h-9"
                  />
                </div>
                <div>
                  <Label htmlFor="next-agm" className="text-xs font-semibold">
                    Next AGM Due Date
                  </Label>
                  <DatePicker
                    id="next-agm"
                    value={nextAgmDueDate}
                    onChange={setNextAgmDueDate}
                    className="mt-1 h-9"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="tenure-expiry"
                    className="text-xs font-semibold"
                  >
                    Executive Tenure End Date
                  </Label>
                  <DatePicker
                    id="tenure-expiry"
                    value={tenureExpiryDate}
                    onChange={setTenureExpiryDate}
                    className="mt-1 h-9"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  <CheckCircle2 className="me-1.5 h-4 w-4" />
                  Save AGM &amp; Trustee Dates
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Policies & Broadcasts (GV-02 & GV-03) */}
        {activeTab === 'policies' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-bold text-foreground">
                    Statutory Policies &amp; Bye-Laws Repository
                  </h2>
                </div>
                {canManagePolicies && (
                  <Button
                    type="button"
                    size="sm"
                    variant={createPolicyOpen ? 'outline' : 'default'}
                    onClick={() => setCreatePolicyOpen((prev) => !prev)}
                  >
                    <Plus className="me-1.5 h-3.5 w-3.5" />
                    {createPolicyOpen
                      ? 'Close Form'
                      : 'Create Policy / Bye-Law'}
                  </Button>
                )}
              </div>

              {createPolicyOpen && canManagePolicies && (
                <form
                  onSubmit={handleCreatePolicy}
                  className="space-y-3 rounded-xl border border-dashed border-border bg-card-subtle/40 p-4 text-xs"
                >
                  <div>
                    <Label
                      htmlFor="new-policy-title"
                      className="text-xs font-semibold"
                    >
                      Policy or Bye-Law Title *
                    </Label>
                    <Input
                      id="new-policy-title"
                      value={newPolicyTitle}
                      onChange={(e) => setNewPolicyTitle(e.target.value)}
                      placeholder="e.g. Bye-Law Art. 14 — Mandatory Electronic Passbook Audit"
                      className="mt-1 h-9 text-xs"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <Label className="text-xs font-semibold">
                        Legal / Regulatory Source *
                      </Label>
                      <Select
                        value={newPolicySource}
                        onValueChange={(v) =>
                          setNewPolicySource(v as StatutoryPolicy['source'])
                        }
                      >
                        <SelectTrigger
                          aria-label="Policy source"
                          className="mt-1 h-9 text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Model Cooperative Bye-Laws">
                            Model Cooperative Bye-Laws
                          </SelectItem>
                          <SelectItem value="Cooperative Societies Act">
                            Cooperative Societies Act
                          </SelectItem>
                          <SelectItem value="Regulatory Circular">
                            Regulatory Circular
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label
                        htmlFor="new-policy-effective"
                        className="text-xs font-semibold"
                      >
                        Effective Date *
                      </Label>
                      <DatePicker
                        id="new-policy-effective"
                        value={newPolicyEffectiveDate}
                        onChange={setNewPolicyEffectiveDate}
                        className="mt-1 h-9"
                      />
                    </div>
                  </div>
                  <div>
                    <Label
                      htmlFor="new-policy-summary"
                      className="text-xs font-semibold"
                    >
                      Summary &amp; Compliance Requirement *
                    </Label>
                    <Textarea
                      id="new-policy-summary"
                      value={newPolicySummary}
                      onChange={(e) => setNewPolicySummary(e.target.value)}
                      placeholder="Describe the statutory obligation or bye-law rule..."
                      className="mt-1 h-20 text-xs"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCreatePolicyOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" size="sm">
                      Save Policy / Bye-Law
                    </Button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {policies.map((policy) => (
                  <div
                    key={policy.id}
                    className="rounded-xl border border-border/70 bg-background p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">
                        {policy.title}
                      </span>
                      <StatusBadge label={policy.source} tone="info" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {policy.summary}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground">
                      Effective: {formatDisplayDate(policy.effectiveDate)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <form
                onSubmit={handleSendBroadcast}
                className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-bold text-foreground">
                    Compose Policy Broadcast
                  </h2>
                </div>
                <div>
                  <Label className="text-xs font-semibold">
                    Referenced Policy / Circular
                  </Label>
                  <Select
                    value={selectedPolicyId}
                    onValueChange={setSelectedPolicyId}
                  >
                    <SelectTrigger
                      aria-label="Select statutory policy"
                      className="mt-1"
                    >
                      <SelectValue placeholder="Choose policy" />
                    </SelectTrigger>
                    <SelectContent>
                      {policies.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">
                    Target {activeCountry.addressLabels.level2}
                  </Label>
                  <Select
                    value={broadcastTargetLga}
                    onValueChange={setBroadcastTargetLga}
                  >
                    <SelectTrigger
                      aria-label="Target area office for broadcast"
                      className="mt-1"
                    >
                      <SelectValue placeholder="All Area Offices" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">
                        All {activeCountry.addressLabels.level2}s
                      </SelectItem>
                      {lgaOptions.map((lga) => (
                        <SelectItem key={lga} value={lga}>
                          {lga}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label
                    htmlFor="broadcast-message"
                    className="text-xs font-semibold"
                  >
                    Broadcast Notice Text
                  </Label>
                  <textarea
                    id="broadcast-message"
                    rows={3}
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" size="sm">
                    <Send className="me-1.5 h-4 w-4" />
                    Send Policy Broadcast
                  </Button>
                </div>
              </form>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Past Broadcast Delivery Log
                </h3>
                <div className="space-y-2.5">
                  {broadcastLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-border/70 bg-background p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {log.policyTitle}
                        </span>
                        <StatusBadge
                          label={`${log.recipientCount} Societies`}
                          tone="success"
                        />
                      </div>
                      <p className="text-muted-foreground">{log.message}</p>
                      <p className="text-[11px] text-muted-foreground">
                        Audience: {log.targetAudience} · Sent:{' '}
                        {formatDisplayDate(log.sentAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Compliance & Infractions (GV-04) */}
        {activeTab === 'infractions' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Compliance &amp; Infractions Surveillance
                </h2>
                <p className="text-xs text-muted-foreground">
                  Societies flagged for overdue returns, queried accounts, or governance review. Gross unresolved infractions can be escalated to statutory de-registration.
                </p>
              </div>
              <div className="w-48">
                <Select
                  value={severityFilter}
                  onValueChange={setSeverityFilter}
                >
                  <SelectTrigger aria-label="Filter infractions by severity">
                    <SelectValue placeholder="All Severities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Severities</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                    <SelectItem value="Warning">Warning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {infractions.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No compliance infractions match the selected severity filter.
              </p>
            ) : (
              <div className="space-y-3">
                {infractions.map(({ coop, submission, severity }) => (
                  <div
                    key={coop.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="h-4 w-4 text-rose-600" />
                        <span className="text-xs font-bold text-foreground">
                          {coop.name}
                        </span>
                        <StatusBadge
                          label={severity}
                          tone={severity === 'Critical' ? 'danger' : 'warning'}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {coop.lgaName} ·{' '}
                        {submission?.status === 'Queried'
                          ? 'Annual financial return queried and unresolved'
                          : coop.enumerationStatus === 'Flagged for Review'
                            ? 'Flagged during field governance verification'
                            : 'Annual audited accounts not yet submitted'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleTriggerAlert(
                            coop.name,
                            'Governance Infraction Cure Notice',
                          )
                        }
                      >
                        <BellRing className="me-1.5 h-3.5 w-3.5" />
                        Send Notice
                      </Button>
                      <Button asChild size="sm" variant="destructive">
                        <Link href="/coophub/registration/deregistration">
                          Escalate to De-registration
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Alerts & Reminders (GV-05) */}
        {activeTab === 'alerts' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Automated SMS &amp; Email Alerts Audit Log
              </h2>
              <p className="text-xs text-muted-foreground">
                Tracks statutory countdown reminders sent to Cooperative Trustees, Secretaries, and Area Officers.
              </p>
            </div>
            <div className="space-y-3">
              {alertLogs.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {alert.cooperativeName}
                      </span>
                      <StatusBadge label={alert.channel} tone="info" />
                    </div>
                    <p className="text-muted-foreground">
                      {alert.trigger} · Recipients: {alert.recipients}
                    </p>
                  </div>
                  <div className="text-end">
                    <StatusBadge label={alert.status} tone="success" />
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDisplayDate(alert.sentAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Weekly Ageing Report (GV-06) */}
        {activeTab === 'ageing' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Weekly Governance &amp; Return Ageing Matrix
                </h2>
                <p className="text-xs text-muted-foreground">
                  Categorizes cooperatives across statutory ageing buckets (Due in 30d, Due in 7d, 1–30d Overdue, 31–90d Overdue, 90d+ Critical).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-48">
                  <Select
                    value={ageingLgaFilter}
                    onValueChange={setAgeingLgaFilter}
                  >
                    <SelectTrigger aria-label="Filter ageing report by area office">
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
                <Button asChild size="sm" variant="outline">
                  <Link href="/reports">Open in Report Builder</Link>
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Cooperative Society
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      {activeCountry.addressLabels.level2}
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Annual Return
                    </th>
                    <th className="py-2.5 pe-4 text-start font-semibold">
                      Ageing Bucket
                    </th>
                    <th className="py-2.5 text-end font-semibold">
                      Trustee Tenure Expiry
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredAgeingRows.map(
                    ({ coop, submission, ageingBucket, tenureExpiry }) => (
                      <tr key={coop.id}>
                        <td className="py-3 pe-4 font-medium text-foreground">
                          {coop.name}
                        </td>
                        <td className="py-3 pe-4 text-muted-foreground">
                          {coop.lgaName}
                        </td>
                        <td className="py-3 pe-4 text-muted-foreground">
                          {submission?.status ?? 'Not Yet Submitted'}
                        </td>
                        <td className="py-3 pe-4">
                          <StatusBadge
                            label={ageingBucket}
                            tone={
                              ageingBucket === 'Compliant'
                                ? 'success'
                                : ageingBucket.includes('Overdue')
                                  ? 'danger'
                                  : 'warning'
                            }
                          />
                        </td>
                        <td className="py-3 text-end font-mono text-muted-foreground">
                          {tenureExpiry}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </RequirePermission>
  );
}
