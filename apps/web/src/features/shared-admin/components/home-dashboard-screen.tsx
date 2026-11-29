'use client';

/**
 * Screen ID: SH-04 | Home dashboard | Spec Document 1, Section 7
 * Archetype B: Executive Telemetry & Bento Ledger Dashboard (`06_WORLD_CLASS_UI_UX_STYLE_GUIDE.md`)
 * - Unified 4-column Hairline KPI Ledger Strip (`divide-x divide-border`)
 * - Custom SVG gradient Recharts with horizontal-only dashed gridlines and axis-line removal
 * - Pure typographic card headings without decorative icon spam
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
import { ArrowUpRight, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  PageHeader,
  StatusBadge,
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  useHomeDashboard,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/use-shared-shell';

type SimulatedDashboardState = 'READY' | 'LOADING' | 'EMPTY_CHARTS' | 'ERROR';

export function HomeDashboardScreen() {
  const { user } = useAuthStore();
  const { activePlatform, activeCountry } = useContextScopeStore();
  const { data, isLoading, isError, refetch } = useHomeDashboard();
  const { data: notifications = [] } = useNotifications();
  const markReadMutation = useMarkNotificationRead();

  const [simulatedState, setSimulatedState] =
    React.useState<SimulatedDashboardState>('READY');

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

  return (
    <div className="space-y-7">
      <PageHeader
        screenId="SH-04"
        title={
          activePlatform === 'coophub'
            ? 'Regulatory & Funding Overview'
            : 'Cooperative Operations Overview'
        }
        description={`Authenticated as ${user.fullName} · ${user.roleLabel}`}
        statusLabel="Live Telemetry"
        statusTone="success"
        actions={
          <div className="flex items-center gap-2">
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
              <Link href="/reports">Report & Query Builder</Link>
            </Button>
          </div>
        }
      />

      {/* Section 1: Unified 4-Column Bento KPI Ledger Strip (1px internal hairlines) */}
      <section
        aria-label="Executive Summary Metrics"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {data.kpiTiles.map((tile) => (
            <Link
              key={tile.id}
              href={tile.targetHref}
              className="group relative flex flex-col justify-between p-6 transition-colors hover:bg-card-subtle/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {tile.label}
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </div>

              <div className="mt-3">
                <p className="font-tabular text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                  {tile.value}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <StatusBadge label={tile.changeLabel} tone={tile.tone} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 2: Primary Asymmetric Analytics Grid */}
      <section
        aria-label="Analytics Charts"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left 7 Cols: Distribution Bar Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7 flex flex-col justify-between">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {activePlatform === 'coophub'
                  ? `Geographic Distribution by ${activeCountry.addressLabels.level1}`
                  : 'Branch Membership Composition'}
              </span>
              <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
                {activePlatform === 'coophub'
                  ? 'Verified Cooperatives vs. Pending Intake'
                  : 'Active, Pending & Dormant Cooperators'}
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                Pending
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
                Inactive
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
                  data={data.cooperativeDistribution}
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
                    name="Active / Verified"
                    fill="#047857"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="pending"
                    name="Pending Review"
                    fill="#D97706"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="inactive"
                    name="Inactive"
                    fill="#94A3B8"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Financial Velocity Area Chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-5 flex flex-col justify-between">
          <div className="mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {activePlatform === 'coophub'
                ? 'CooPay Revolving Fund Velocity'
                : 'SACCO Portfolio Liquidity'}
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              Disbursements vs. Repayments ({activeCountry.currencySymbol}M)
            </h2>
          </div>

          {simulatedState === 'EMPTY_CHARTS' ? (
            <EmptyState
              title="No disbursement or repayment history"
              description="Create a disbursement fund or disburse a SACCO loan to track repayment velocity."
              actionLabel="Restore Chart Data"
              onAction={() => setSimulatedState('READY')}
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.disbursementTrends}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradDisbursed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F766E" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0F766E" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="gradRepaid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="period"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--card)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="disbursedMillions"
                    name={`Disbursed (${activeCountry.currencySymbol}M)`}
                    stroke="#0F766E"
                    strokeWidth={2}
                    fill="url(#gradDisbursed)"
                  />
                  <Area
                    type="monotone"
                    dataKey="repaidMillions"
                    name={`Repaid (${activeCountry.currencySymbol}M)`}
                    stroke="#D97706"
                    strokeWidth={2}
                    fill="url(#gradRepaid)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Bottom Operational Directory & Live Notification Stream */}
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

        {/* Right 5 Cols: Recent Notifications & Escalations Stream (SH-05) */}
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
                  <span className="font-tabular text-[11px] text-muted-foreground">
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
