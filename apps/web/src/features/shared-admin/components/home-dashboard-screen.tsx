'use client';

/**
 * Screen ID: SH-04 | Home dashboard & Regulator 4-Level Geographic Drill-Down | Spec Document 1, Section 7
 * Archetype B: Executive Telemetry & Bento Ledger Dashboard (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * Kaduna 5 December 2026 Regulator Demo Feature #1:
 * - Interactive 4-Level Geographic Drill-Down: National (Nigeria) → State (Kaduna State) → LGA → Ward
 * - Live Cooperatives by Type & Status, Levies Collected in Naira (₦), Pending Approvals, and Regulator Alerts
 * - Guided Kaduna Demo Story Strip tracking Zazzau Sunrise Multipurpose Cooperative Society Ltd
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  FolderOpen,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  PageHeader,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useAuthStore } from '@/stores/use-auth-store';
import {
  SEED_AREA_OFFICES,
  SEED_LEVEL3_UNITS,
  SEED_STATES_OR_REGIONS,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import {
  useHomeDashboard,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/use-shared-shell';
import { CoopatrixOperationsDashboard } from './coopatrix-operations-dashboard';

type SimulatedDashboardState = 'READY' | 'LOADING' | 'EMPTY_CHARTS' | 'ERROR';

export function HomeDashboardScreen() {
  const { user } = useAuthStore();
  const {
    activePlatform,
    activeCountry,
    activeStateId,
    activeLgaId,
    setGeographyScope,
  } = useContextScopeStore();

  const {
    cooperatives,
    levyInvoices,
    accountSubmissions,
  } = useKadunaDemoStore();

  const { data, isLoading, isError, refetch } = useHomeDashboard();
  const { data: notifications = [] } = useNotifications();
  const markReadMutation = useMarkNotificationRead();

  const [simulatedState, setSimulatedState] =
    React.useState<SimulatedDashboardState>('READY');
  const [selectedWardId, setSelectedWardId] = React.useState<string>('ALL');

  const statesForCountry = React.useMemo(
    () =>
      SEED_STATES_OR_REGIONS.filter(
        (n) => n.countryId === activeCountry.id,
      ),
    [activeCountry.id],
  );

  const lgasForState = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter(
        (n) =>
          n.countryId === activeCountry.id &&
          (!activeStateId || activeStateId === 'ALL' || n.stateId === activeStateId),
      ),
    [activeCountry.id, activeStateId],
  );

  const wardsForLga = React.useMemo(
    () =>
      SEED_LEVEL3_UNITS.filter((n) =>
        !activeLgaId || activeLgaId === 'ALL'
          ? lgasForState.some((lga) => lga.id === n.level2Id)
          : n.level2Id === activeLgaId,
      ),
    [activeLgaId, lgasForState],
  );

  // Scoped cooperatives based on 4-level drill-down (National -> Level 1 -> Level 2 -> Level 3)
  const scopedCooperatives = React.useMemo(() => {
    return cooperatives.filter((coop) => {
      if (
        !matchesContextScope(
          coop.stateId,
          activeCountry.id,
          activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
        )
      ) {
        return false;
      }
      if (activeLgaId && activeLgaId !== 'ALL' && coop.lgaId !== activeLgaId) {
        return false;
      }
      if (selectedWardId && selectedWardId !== 'ALL' && coop.wardId !== selectedWardId) {
        return false;
      }
      return true;
    });
  }, [cooperatives, activeCountry.id, activeStateId, activeLgaId, selectedWardId]);

  const scopedLevyInvoices = React.useMemo(() => {
    const coopIds = new Set(scopedCooperatives.map((c) => c.id));
    return levyInvoices.filter((inv) => coopIds.has(inv.cooperativeId));
  }, [levyInvoices, scopedCooperatives]);

  const scopedAccountSubmissions = React.useMemo(() => {
    const coopIds = new Set(scopedCooperatives.map((c) => c.id));
    return accountSubmissions.filter((sub) => coopIds.has(sub.cooperativeId));
  }, [accountSubmissions, scopedCooperatives]);

  // Drill-down level summary label
  const activeStateNode = statesForCountry.find((s) => s.id === activeStateId);
  const activeLgaNode = lgasForState.find((l) => l.id === activeLgaId);
  const activeWardNode = wardsForLga.find((w) => w.id === selectedWardId);

  const drillDownLevelLabel = React.useMemo(() => {
    if (selectedWardId !== 'ALL' && activeWardNode) {
      return `${activeCountry.addressLabels.level3} Level: ${activeWardNode.name} (${activeLgaNode?.name ?? activeCountry.name})`;
    }
    if (activeLgaId !== 'ALL' && activeLgaNode) {
      return `${activeCountry.addressLabels.level2} Level: ${activeLgaNode.name}`;
    }
    if (activeStateId && activeStateId !== 'ALL' && activeStateNode) {
      return `${activeCountry.addressLabels.level1} Level: ${activeStateNode.name}`;
    }
    return `National Level: ${activeCountry.name} (All ${activeCountry.addressLabels.level1}s)`;
  }, [
    selectedWardId,
    activeWardNode,
    activeLgaId,
    activeLgaNode,
    activeStateId,
    activeStateNode,
    activeCountry,
  ]);

  // Dynamic KPIs derived from the 4-level drill-down
  const totalCoopsCount = scopedCooperatives.length;
  const approvedCoopsCount = scopedCooperatives.filter(
    (c) => c.registrationStage === 'Approved & Certificate Issued',
  ).length;
  const pendingApprovalsCount =
    scopedCooperatives.filter(
      (c) => c.registrationStage !== 'Approved & Certificate Issued',
    ).length +
    scopedAccountSubmissions.filter(
      (s) => s.status === 'Submitted' || s.status === 'Under Review',
    ).length;

  const paidLeviesNaira = scopedLevyInvoices
    .filter((i) => i.status === 'Paid & Verified')
    .reduce((sum, item) => sum + item.amountNaira, 0);

  const pendingLeviesNaira = scopedLevyInvoices
    .filter((i) => i.status !== 'Paid & Verified')
    .reduce((sum, item) => sum + item.amountNaira, 0);

  const totalMembersCount = scopedCooperatives.reduce(
    (sum, item) => sum + item.totalMembers,
    0,
  );

  // Cooperative distribution chart data dynamically adapting to current drill-down
  const drillDownChartData = React.useMemo(() => {
    if (activeLgaId === 'ALL') {
      // Group by LGA across Kaduna State
      return lgasForState.map((lga) => {
        const lgaCoops = cooperatives.filter((c) => c.lgaId === lga.id);
        return {
          name: lga.name.replace(' (Kafanchan)', ''),
          active: lgaCoops.filter(
            (c) => c.registrationStage === 'Approved & Certificate Issued',
          ).length,
          pending: lgaCoops.filter(
            (c) => c.registrationStage !== 'Approved & Certificate Issued',
          ).length,
          members: lgaCoops.reduce((acc, c) => acc + c.totalMembers, 0),
        };
      });
    }
    // Group by Ward within the selected LGA
    return wardsForLga.map((ward) => {
      const wardCoops = cooperatives.filter((c) => c.wardId === ward.id);
      return {
        name: ward.name,
        active: wardCoops.filter(
          (c) => c.registrationStage === 'Approved & Certificate Issued',
        ).length,
        pending: wardCoops.filter(
          (c) => c.registrationStage !== 'Approved & Certificate Issued',
        ).length,
        members: wardCoops.reduce((acc, c) => acc + c.totalMembers, 0),
      };
    });
  }, [activeLgaId, lgasForState, wardsForLga, cooperatives]);

  // Cooperatives by Type breakdown
  const cooperativesByType = React.useMemo(() => {
    const map = new Map<
      string,
      { type: string; count: number; members: number; savingsNaira: number }
    >();
    scopedCooperatives.forEach((coop) => {
      const existing = map.get(coop.cooperativeType) ?? {
        type: coop.cooperativeType,
        count: 0,
        members: 0,
        savingsNaira: 0,
      };
      existing.count += 1;
      existing.members += coop.totalMembers;
      existing.savingsNaira += coop.totalSavingsNaira;
      map.set(coop.cooperativeType, existing);
    });
    return Array.from(map.values());
  }, [scopedCooperatives]);

  if (isLoading || simulatedState === 'LOADING') {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSimulatedState('READY')}
          >
            Exit Loading Preview
          </Button>
        </div>
        <LoadingSkeletonState rows={5} showKpiCards />
      </div>
    );
  }

  if (isError || !data || simulatedState === 'ERROR') {
    return (
      <div className="space-y-4">
        <PageHeader
          screenId="SH-04"
          title="Executive Home Dashboard"
          description="At-a-glance summary of platform activity."
        />
        <ErrorRetryState
          title="Unable to load Home Dashboard telemetry"
          message="A network or service error prevented loading real-time metrics for your jurisdiction."
          onRetry={() => {
            setSimulatedState('READY');
            refetch();
          }}
        />
      </div>
    );
  }

  const recentNotifications = notifications.slice(0, 4);

  if (activePlatform === 'coopatrix') {
    return <CoopatrixOperationsDashboard />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        screenId="SH-04"
        title={
          activePlatform === 'coophub'
            ? 'Regulatory Supervision & Cooperative Registry Overview'
            : 'Cooperative Operations & Member Ledger Overview'
        }
        description={`Authenticated as ${user.fullName} · ${user.roleLabel} · ${drillDownLevelLabel}`}
        statusLabel="Live Telemetry"
        statusTone="success"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSimulatedState((prev) =>
                  prev === 'EMPTY_CHARTS' ? 'READY' : 'EMPTY_CHARTS',
                )
              }
            >
              {simulatedState === 'EMPTY_CHARTS'
                ? 'Restore Chart Data'
                : 'Empty Chart'}
            </Button>
            <Button asChild size="sm">
              <Link href="/coophub/enumeration/questionnaire">
                New Cooperative Enumeration
              </Link>
            </Button>
          </div>
        }
      />

      {/* Interactive 4-Level Geographic Drill-Down Bar (National -> State -> LGA -> Ward) */}
      <section
        aria-label="Four-Level Geographic Drill-Down Controls"
        className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              4-Level Regulatory Jurisdiction Drill-Down
            </span>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setGeographyScope({ stateId: 'ALL', lgaId: 'ALL' });
                  setSelectedWardId('ALL');
                }}
                className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                  activeStateId === 'ALL'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-card-subtle text-foreground hover:bg-muted'
                }`}
              >
                National ({activeCountry.name})
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              <button
                type="button"
                onClick={() => {
                  setGeographyScope({ stateId: 'NG-KD', lgaId: 'ALL' });
                  setSelectedWardId('ALL');
                }}
                className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                  activeStateId !== 'ALL' && activeLgaId === 'ALL'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-card-subtle text-foreground hover:bg-muted'
                }`}
              >
                {activeStateNode?.name ?? 'Kaduna State'}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              <button
                type="button"
                onClick={() => {
                  if (activeLgaId === 'ALL') {
                    setGeographyScope({
                      stateId: 'NG-KD',
                      lgaId: 'NG-KD-NORTH',
                    });
                  }
                  setSelectedWardId('ALL');
                }}
                className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                  activeLgaId !== 'ALL' && selectedWardId === 'ALL'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-card-subtle text-foreground hover:bg-muted'
                }`}
              >
                {activeLgaNode?.name ?? `All ${activeCountry.addressLabels.level2}s`}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span
                className={`rounded-md px-2 py-1 ${
                  selectedWardId !== 'ALL'
                    ? 'bg-primary text-primary-foreground font-semibold'
                    : 'bg-card-subtle text-muted-foreground'
                }`}
              >
                {activeWardNode?.name ?? `All ${activeCountry.addressLabels.level3}s`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:w-[620px]">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                1. {activeCountry.addressLabels.level1}
              </label>
              <Select
                value={activeStateId ?? 'ALL'}
                onValueChange={(val) => {
                  setGeographyScope({ stateId: val, lgaId: 'ALL' });
                  setSelectedWardId('ALL');
                }}
              >
                <SelectTrigger
                  aria-label={`Filter by ${activeCountry.addressLabels.level1}`}
                  className="h-9 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    All {activeCountry.addressLabels.level1}s (National)
                  </SelectItem>
                  {statesForCountry.map((st) => (
                    <SelectItem key={st.id} value={st.id}>
                      {st.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                2. {activeCountry.addressLabels.level2}
              </label>
              <Select
                value={activeLgaId ?? 'ALL'}
                onValueChange={(val) => {
                  setGeographyScope({
                    stateId: activeStateId === 'ALL' ? 'NG-KD' : activeStateId,
                    lgaId: val,
                  });
                  setSelectedWardId('ALL');
                }}
              >
                <SelectTrigger
                  aria-label={`Filter by ${activeCountry.addressLabels.level2}`}
                  className="h-9 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    All {activeCountry.addressLabels.level2}s ({lgasForState.length})
                  </SelectItem>
                  {lgasForState.map((lga) => (
                    <SelectItem key={lga.id} value={lga.id}>
                      {lga.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                3. {activeCountry.addressLabels.level3}
              </label>
              <Select
                value={selectedWardId}
                onValueChange={(val) => setSelectedWardId(val)}
              >
                <SelectTrigger
                  aria-label={`Filter by ${activeCountry.addressLabels.level3}`}
                  className="h-9 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    All {activeCountry.addressLabels.level3}s ({wardsForLga.length})
                  </SelectItem>
                  {wardsForLga.map((ward) => (
                    <SelectItem key={ward.id} value={ward.id}>
                      {ward.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Unified 4-Column Bento KPI Ledger Strip (Scoped to Drill-Down) */}
      <section
        aria-label="Executive Summary Metrics"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <Link
            href="/coophub/enumeration"
            className="group relative flex flex-col justify-between p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Enumerated Cooperatives
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </div>
            <div className="mt-3">
              <p className="font-mono tabular-nums text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                {totalCoopsCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono font-semibold text-foreground">
                  {totalMembersCount.toLocaleString()}
                </span>{' '}
                verified cooperators
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge
                label={`${approvedCoopsCount} Certified · ${totalCoopsCount - approvedCoopsCount} In Pipeline`}
                tone="success"
              />
            </div>
          </Link>

          <Link
            href="/coophub/coopay"
            className="group relative flex flex-col justify-between p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                CooPay Statutory Levies Collected
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </div>
            <div className="mt-3">
              <p className="font-mono tabular-nums text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                {formatCurrency(
                  paidLeviesNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Pending invoices:{' '}
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(
                    pendingLeviesNaira,
                    activeCountry.currencySymbol,
                    0,
                  )}
                </span>
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge
                label={`${scopedLevyInvoices.filter((i) => i.status === 'Paid & Verified').length} Receipts Verified`}
                tone="info"
              />
            </div>
          </Link>

          <Link
            href="/coophub/registration"
            className="group relative flex flex-col justify-between p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Pending Regulatory Approvals
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </div>
            <div className="mt-3">
              <p className="font-mono tabular-nums text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                {pendingApprovalsCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Registration applications & annual returns
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge
                label={
                  pendingApprovalsCount > 0
                    ? 'Area & State Desk Queue'
                    : 'All Queues Cleared'
                }
                tone={pendingApprovalsCount > 0 ? 'warning' : 'success'}
              />
            </div>
          </Link>

          <Link
            href="/coophub/account-submission"
            className="group relative flex flex-col justify-between p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Audited Annual Returns Filed
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </div>
            <div className="mt-3">
              <p className="font-mono tabular-nums text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                {scopedAccountSubmissions.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                FY 2025/2026 Coopatrix & portal filings
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge
                label={`${scopedAccountSubmissions.filter((s) => s.status === 'Accepted').length} Accepted · ${scopedAccountSubmissions.filter((s) => s.status === 'Queried').length} Queried`}
                tone="info"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* Section 2: Primary Asymmetric Analytics Grid */}
      <section
        aria-label="Analytics Charts"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left 7 Cols: Distribution Bar Chart by Kaduna LGA or Ward */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7 flex flex-col justify-between">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {activeLgaId === 'ALL'
                  ? `Geographic Distribution Across Kaduna ${activeCountry.addressLabels.level2}s`
                  : `Ward-Level Distribution Within ${activeLgaNode?.name}`}
              </span>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
                Certified Cooperatives vs. Pending Registration Intake
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                Certified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                In Approval Queue
              </span>
            </div>
          </div>

          {simulatedState === 'EMPTY_CHARTS' ? (
            <EmptyState
              title="No cooperative chart data recorded yet"
              description="Once enumeration questionnaires or registrations are submitted in this jurisdiction, distribution analytics will render here."
              actionLabel="Restore Live Telemetry"
              onAction={() => setSimulatedState('READY')}
              icon={<FolderOpen className="h-5 w-5" />}
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={drillDownChartData}
                  barGap={4}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--card-subtle)' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--card)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="active"
                    name="Certified & Active"
                    fill="#047857"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending Review"
                    fill="#D97706"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Cooperatives by Type & Regulatory Alerts */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Sectoral Composition
                </span>
                <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
                  Cooperatives by Type & Mobilized Savings
                </h2>
              </div>
              <StatusBadge
                label={`${cooperativesByType.length} Sectors`}
                tone="info"
              />
            </div>

            {cooperativesByType.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">
                No cooperatives match the currently selected Ward filter. Click
                &ldquo;All Wards&rdquo; above to broaden your view.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/30">
                {cooperativesByType.map((row) => (
                  <div
                    key={row.type}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{row.type}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {row.count} {row.count === 1 ? 'society' : 'societies'} ·{' '}
                        <span className="font-mono">{row.members}</span> members
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-foreground">
                      {formatCurrency(
                        row.savingsNaira,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Regulator Compliance Alerts Box */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Active Regulator Supervision Alerts
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-center justify-between gap-2">
                <span>
                  • <strong>Barnawa Women Micro-Credit</strong> awaiting State
                  Director final approval
                </span>
                <Link
                  href="/coophub/registration"
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  Review →
                </Link>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>
                  • <strong>Rigachikun Dairy Cooperative</strong> FY 2025/2026
                  return queried for schedule
                </span>
                <Link
                  href="/coophub/account-submission"
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  Inspect →
                </Link>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>
                  • <strong>Zazzau Sunrise Multipurpose</strong> annual
                  supervision levy due (₦125,000)
                </span>
                <Link
                  href="/coophub/coopay"
                  className="shrink-0 font-semibold text-primary hover:underline"
                >
                  CooPay →
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 3: Scoped Kaduna Cooperatives Drill-Down Table */}
      <section
        aria-label="Jurisdiction Cooperative Registry Table"
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Live Drill-Down Registry ({drillDownLevelLabel})
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              Cooperatives in Selected Jurisdiction ({scopedCooperatives.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/enumeration/import">
                Bulk Excel / CSV Import
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/coophub/enumeration">
                Full Enumeration Register →
              </Link>
            </Button>
          </div>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Cooperatives in selected jurisdiction"
          className="overflow-x-auto"
        >
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="py-3 ps-3 pe-3 text-start">Cooperative Society</th>
                <th className="px-3 py-3 text-start">
                  {activeCountry.addressLabels.level2} &{' '}
                  {activeCountry.addressLabels.level3}
                </th>
                <th className="px-3 py-3 text-start">Sector Type</th>
                <th className="px-3 py-3 text-end">Members</th>
                <th className="px-3 py-3 text-end">Share Capital</th>
                <th className="px-3 py-3 text-start">Regulatory Status &amp; Rating</th>
                <th className="py-3 ps-3 pe-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {scopedCooperatives.map((coop) => {
                const govMeta = deriveCooperativeGovernanceMeta(coop);
                return (
                <tr
                  key={coop.id}
                  className="hover:bg-card-subtle/50 transition-colors"
                >
                  <th
                    scope="row"
                    className="py-3.5 ps-3 pe-3 text-start font-medium text-foreground"
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold">{coop.name}</span>
                          <span className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                            {govMeta.ratingGrade}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {coop.registrationNumber} · {govMeta.kycStage} · GPS: {coop.gpsLatitude},{' '}
                          {coop.gpsLongitude}
                        </p>
                      </div>
                    </div>
                  </th>
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        setGeographyScope({
                          stateId: coop.stateId,
                          lgaId: coop.lgaId,
                        });
                        setSelectedWardId(coop.wardId);
                      }}
                      className="cursor-pointer text-start hover:text-primary"
                    >
                      <p className="font-semibold text-foreground">
                        {coop.lgaName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {coop.wardName}
                      </p>
                    </button>
                  </td>
                  <td className="px-3 py-3.5 text-muted-foreground">
                    {coop.cooperativeType}
                  </td>
                  <td className="px-3 py-3.5 text-end font-mono tabular-nums font-semibold">
                    {coop.totalMembers}
                  </td>
                  <td className="px-3 py-3.5 text-end font-mono tabular-nums font-semibold">
                    {formatCurrency(
                      coop.shareCapitalNaira,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex flex-col gap-1">
                      <StatusBadge
                        label={govMeta.lifecycleStatus}
                        tone={
                          govMeta.lifecycleStatus === 'Active'
                            ? 'success'
                            : govMeta.lifecycleStatus === 'Enumerated / Provisional'
                              ? 'info'
                              : 'warning'
                        }
                      />
                      <span className="text-[10px] text-muted-foreground">
                        {coop.registrationStage}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 ps-3 pe-3 text-end">
                    <div className="flex items-center justify-end gap-2">
                      {coop.registrationStage ===
                      'Approved & Certificate Issued' ? (
                        <Link
                          href="/coophub/certification"
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Certificate
                        </Link>
                      ) : (
                        <Link
                          href="/coophub/registration"
                          className="inline-flex items-center gap-1 font-semibold text-amber-600 hover:underline"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Review
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Bottom Operational Directory & Live Notification Stream */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Architectural Module Directory */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Domain Modules
              </span>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
                Active Workspace Directory
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.shortcuts.map((sc) => (
              <Link
                key={sc.id}
                href={sc.href}
                className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card-subtle/40 p-4 transition-all hover:border-primary/50 hover:bg-card hover:shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                      {sc.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {sc.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Recent Notifications & Escalations Stream */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Action Required
              </span>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
                Recent Notifications & Escalations
              </h2>
            </div>
            <Button asChild variant="outline" size="sm" className="h-7 text-xs">
              <Link href="/notifications">View All</Link>
            </Button>
          </div>

          <div className="divide-y divide-border">
            {recentNotifications.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={item.category.replace('_', ' ')}
                    tone={item.priorityTone}
                  />
                  <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                    {formatDisplayDate(item.createdAt, 'dd MMM · HH:mm')}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {item.message}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <Link
                    href={item.targetHref}
                    onClick={() => markReadMutation.mutate(item.id)}
                    className="font-semibold text-primary hover:underline"
                  >
                    Inspect {item.targetRecordRef} →
                  </Link>
                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={() => markReadMutation.mutate(item.id)}
                      className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
