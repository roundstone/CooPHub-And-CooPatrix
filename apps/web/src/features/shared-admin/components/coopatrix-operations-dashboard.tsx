'use client';

/**
 * Screen ID: SH-04 (Coopatrix Context) | Cooperative Operations & Member ERP Dashboard
 * Ring-fenced to the active Cooperative Society & Branch — zero lateral visibility into other societies
 * or Regulator-only jurisdiction drill-downs.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Coins,
  Landmark,
  PiggyBank,
  ShieldCheck,
  UserPlus,
  Users,
  Vote,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader, StatusBadge } from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';

export function CoopatrixOperationsDashboard() {
  const { user } = useAuthStore();
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    members,
    loans,
    savingsTransactions,
    levyInvoices,
    accountSubmissions,
    agmResolutions,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) ?? cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const govMeta = activeCoop
    ? deriveCooperativeGovernanceMeta(activeCoop)
    : null;

  const totalShareCapital = members.reduce(
    (sum, m) => sum + m.shareCapitalNaira,
    0,
  );
  const totalRegularSavings = members.reduce(
    (sum, m) => sum + m.regularSavingsBalanceNaira,
    0,
  );
  const totalTargetSavings = members.reduce(
    (sum, m) => sum + m.targetSavingsBalanceNaira,
    0,
  );
  const totalSavingsAndEquity =
    totalShareCapital + totalRegularSavings + totalTargetSavings;

  const activeLoanExposure = loans
    .filter((l) => l.status === 'Disbursed & Active')
    .reduce((sum, l) => sum + l.outstandingBalanceNaira, 0);
  const pendingCommitteeLoans = loans.filter(
    (l) => l.status === 'Submitted — Pending Credit Committee',
  );

  const kycVerifiedCount = members.filter(
    (m) => m.kycStatus === 'Verified' || m.kycStatus === 'KYC Verified',
  ).length;
  const kycPendingCount = members.length - kycVerifiedCount;

  const societyPendingLevies = levyInvoices.filter(
    (inv) =>
      inv.cooperativeId === activeCoop?.id &&
      inv.status !== 'Paid & Verified',
  );
  const societyPendingLevyTotal = societyPendingLevies.reduce(
    (sum, inv) => sum + inv.amountNaira,
    0,
  );

  const latestReturn = accountSubmissions.find(
    (s) => s.cooperativeId === activeCoop?.id,
  );

  const memberEquityChartData = React.useMemo(
    () =>
      members.slice(0, 6).map((m) => ({
        name: m.fullName.split(' ').slice(0, 2).join(' '),
        Savings: m.regularSavingsBalanceNaira + m.targetSavingsBalanceNaira,
        Shares: m.shareCapitalNaira,
        Loans: m.activeLoanBalanceNaira,
      })),
    [members],
  );

  return (
    <div className="space-y-6" data-screen-id="SH-04-COOPATRIX">
      <PageHeader
        screenId="SH-04"
        title="Cooperative Operations & Member ERP Overview"
        description={`${activeCoop?.name ?? activeCooperativeName} · Signed in as ${user.fullName} (${user.roleLabel})`}
        statusLabel={
          govMeta
            ? `${govMeta.lifecycleStatus} · ${govMeta.ratingGrade}`
            : 'Active'
        }
        statusTone="success"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/membership">
                <UserPlus className="me-1.5 h-3.5 w-3.5" />
                Enroll Member
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/sacco">
                <PiggyBank className="me-1.5 h-3.5 w-3.5" />
                Post Savings
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/coopatrix/sacco/loans">
                <Banknote className="me-1.5 h-3.5 w-3.5" />
                Loan Desk
              </Link>
            </Button>
          </div>
        }
      />

      {/* 4-Column Cooperative KPI Strip */}
      <section
        aria-label="Cooperative Operations KPI Summary"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <Link
            href="/coopatrix/membership"
            className="group p-5 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Active Cooperators &amp; KYC
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {members.length}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <StatusBadge
                label={`${kycVerifiedCount} KYC Verified`}
                tone="success"
              />
              {kycPendingCount > 0 && (
                <StatusBadge
                  label={`${kycPendingCount} KYC Pending`}
                  tone="warning"
                />
              )}
            </div>
          </Link>

          <Link
            href="/coopatrix/sacco"
            className="group p-5 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Member Savings &amp; Share Equity
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {formatCurrency(
                totalSavingsAndEquity,
                activeCountry.currencySymbol,
                0,
              )}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Shares:{' '}
              <span className="font-mono font-semibold text-foreground">
                {formatCurrency(
                  totalShareCapital,
                  activeCountry.currencySymbol,
                  0,
                )}
              </span>
            </p>
          </Link>

          <Link
            href="/coopatrix/sacco/loans"
            className="group p-5 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Active SACCO Loan Portfolio
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {formatCurrency(
                activeLoanExposure,
                activeCountry.currencySymbol,
                0,
              )}
            </p>
            <div className="mt-2">
              <StatusBadge
                label={`${pendingCommitteeLoans.length} Awaiting Credit Committee`}
                tone={pendingCommitteeLoans.length > 0 ? 'warning' : 'success'}
              />
            </div>
          </Link>

          <Link
            href="/coopatrix/finance"
            className="group p-5 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Statutory &amp; AGM Standing
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
            </div>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {govMeta?.ratingGrade ?? 'Grade A'}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Annual Return: {latestReturn?.status ?? 'Submitted'} ·{' '}
              {agmResolutions.length} AGM Motions
            </p>
          </Link>
        </div>
      </section>

      {/* Main Split Grid: Member Equity & Loan Exposure Chart + Society Action Desk */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Cooperator Balances
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-foreground">
                Member Savings, Share Capital &amp; Loan Exposure
              </h2>
            </div>
            <Users className="h-4 w-4 text-primary" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={memberEquityChartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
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
                  dataKey="Savings"
                  fill="#047857"
                  radius={[4, 4, 0, 0]}
                />
                <Bar dataKey="Shares" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Loans" fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Society Action Desk
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-foreground">
                Pending Tasks for This Cooperative
              </h2>
            </div>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-border bg-card-subtle/40 p-3.5">
              <div>
                <p className="font-semibold text-foreground">
                  Credit Committee Loan Approvals
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {pendingCommitteeLoans.length} application(s) awaiting quorum majority vote
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/coopatrix/sacco/loans">Review</Link>
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-card-subtle/40 p-3.5">
              <div>
                <p className="font-semibold text-foreground">
                  Outstanding Statutory Levy Invoice
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {societyPendingLevies.length > 0
                    ? `${formatCurrency(societyPendingLevyTotal, activeCountry.currencySymbol, 0)} open for this society`
                    : 'All statutory levies settled'}
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/coophub/coopay">CooPay</Link>
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-card-subtle/40 p-3.5">
              <div>
                <p className="font-semibold text-foreground">
                  Year-End Dividends &amp; AGM E-Voting
                </p>
                <p className="text-[11px] text-muted-foreground">
                  25% Statutory Reserve + 5% Edu Fund &amp; live member ballots
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/coopatrix/general-services/agm">
                  <Vote className="me-1 h-3.5 w-3.5" />
                  AGM
                </Link>
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-card-subtle/40 p-3.5">
              <div>
                <p className="font-semibold text-foreground">
                  Monthly Staff Payroll &amp; Financial Statements
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Run secretariat payroll or file annual return to CooPHuB
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/coopatrix/hr-payroll">
                  <Coins className="me-1 h-3.5 w-3.5" />
                  Payroll
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Cooperative Savings & Ledger Transactions */}
      <section
        aria-label="Recent Society Ledger Transactions"
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              Recent Member Savings &amp; Share Transactions (
              {savingsTransactions.length})
            </h2>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/coopatrix/sacco">Open Full Teller Ledger →</Link>
          </Button>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Recent Cooperative Transactions"
          className="overflow-x-auto"
        >
          <table className="w-full border-collapse text-start text-xs">
            <thead>
              <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                <th className="py-2.5 px-3 text-start">Reference</th>
                <th className="py-2.5 px-3 text-start">Cooperator</th>
                <th className="py-2.5 px-3 text-start">Account &amp; Channel</th>
                <th className="py-2.5 px-3 text-end">Amount</th>
                <th className="py-2.5 px-3 text-end">Running Balance</th>
                <th className="py-2.5 px-3 text-end">Posted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {savingsTransactions.slice(0, 5).map((tx) => (
                <tr key={tx.id} className="hover:bg-card-subtle/50">
                  <th
                    scope="row"
                    className="py-2.5 px-3 text-start font-mono text-primary"
                  >
                    {tx.reference}
                  </th>
                  <td className="py-2.5 px-3 font-medium text-foreground">
                    {tx.memberName}
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground">
                    {tx.accountType} · {tx.channel}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold">
                    {formatCurrency(
                      tx.amountNaira,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                    {formatCurrency(
                      tx.runningBalanceNaira,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-end font-mono text-[11px] text-muted-foreground">
                    {formatDisplayDate(tx.postedAt, 'dd MMM · HH:mm')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
