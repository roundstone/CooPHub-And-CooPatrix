'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  FileText,
  Globe2,
  Landmark,
  MapPin,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Webhook,
} from 'lucide-react';
import { PageHeader, StatusBadge } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { DEMO_ROLE_PERSONAS, useAuthStore } from '@/stores/use-auth-store';
import {
  SEED_AREA_OFFICES,
  SEED_COUNTRIES,
  SEED_LEVEL3_UNITS,
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';

const ADMIN_LAUNCHERS = [
  {
    title: 'Countries & Currencies',
    description:
      'Configure launch countries, currency symbols, and 3-level administrative labels.',
    href: '/admin/countries',
    icon: Globe2,
  },
  {
    title: '3-Level Geographies',
    description:
      'Manage States/Regions, LGAs/Districts, and Wards/Councils per country.',
    href: '/admin/geographies',
    icon: MapPin,
  },
  {
    title: 'Users & Branch Admins',
    description:
      'Provision regulator, cooperative, and member accounts with maker-checker approval.',
    href: '/admin/users',
    icon: Users,
  },
  {
    title: 'Roles & Permissions',
    description:
      'Review role-based access boundaries across System Admin, CooPHuB, and Coopatrix.',
    href: '/admin/roles',
    icon: ShieldCheck,
  },
  {
    title: 'Configurable Thresholds & Fees',
    description:
      'Set statutory thresholds, turnaround SLAs, and CooPay fee/levy categories.',
    href: '/admin/configurable-values',
    icon: SlidersHorizontal,
  },
  {
    title: 'Settlement Banks Directory',
    description:
      'Maintain approved commercial, microfinance, and cooperative settlement banks.',
    href: '/admin/banks',
    icon: Landmark,
  },
  {
    title: 'Immutable Audit Trail',
    description:
      'Inspect system-wide security, configuration, and field-level diff logs.',
    href: '/admin/audit-trail',
    icon: FileText,
  },
  {
    title: 'Third-Party Sandboxes',
    description:
      'Manage external observer API keys, sandbox endpoints, and webhook telemetry.',
    href: '/third-party',
    icon: Webhook,
  },
];

/** Dedicated Platform & System Administration Dashboard for SUPER_ADMIN. */
export function SystemAdminDashboard() {
  const { user } = useAuthStore();
  const { activeCountry } = useContextScopeStore();
  const { statutoryFeeCategories } = useKadunaDemoStore();

  const statesCount = React.useMemo(
    () =>
      SEED_STATES_OR_REGIONS.filter((s) => s.countryId === activeCountry.id)
        .length,
    [activeCountry.id],
  );
  const level2Count = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter((l) => l.countryId === activeCountry.id).length,
    [activeCountry.id],
  );
  const level3Count = React.useMemo(() => {
    const level2Ids = new Set(
      SEED_AREA_OFFICES.filter((l) => l.countryId === activeCountry.id).map(
        (l) => l.id,
      ),
    );
    return SEED_LEVEL3_UNITS.filter((u) => level2Ids.has(u.level2Id)).length;
  }, [activeCountry.id]);

  const roleCount = Object.keys(DEMO_ROLE_PERSONAS).length;
  const activeFeeCategoriesCount = statutoryFeeCategories.filter(
    (c) => c.isActive,
  ).length;

  return (
    <div className="space-y-6" data-screen-id="SH-04-ADMIN">
      <PageHeader
        screenId="SH-04"
        title="Platform & System Administration Overview"
        description={`Authenticated as ${user.fullName} · ${user.roleLabel} · Active Hub: ${activeCountry.name} (${activeCountry.currencyCode})`}
        statusLabel="System Admin"
        statusTone="info"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/audit-trail">View Audit Trail</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/admin/countries">Manage Countries</Link>
            </Button>
          </div>
        }
      />

      {/* Platform Governance KPI Strip */}
      <section
        aria-label="System Administration Key Metrics"
        className="rounded-2xl border border-border bg-card shadow-2xs overflow-hidden"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          <Link
            href="/admin/countries"
            className="group p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Configured Countries</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-foreground">
              {SEED_COUNTRIES.length}
            </p>
            <div className="mt-2">
              <StatusBadge
                label={`Active: ${activeCountry.name}`}
                tone="success"
              />
            </div>
          </Link>

          <Link
            href="/admin/geographies"
            className="group p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>3-Level Geography Nodes ({activeCountry.isoCode})</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-foreground">
              {statesCount + level2Count + level3Count}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {statesCount} {activeCountry.addressLabels.level1}s · {level2Count}{' '}
              {activeCountry.addressLabels.level2}s · {level3Count}{' '}
              {activeCountry.addressLabels.level3}s
            </p>
          </Link>

          <Link
            href="/admin/roles"
            className="group p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Defined Access Roles</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-foreground">
              {roleCount}
            </p>
            <div className="mt-2">
              <StatusBadge label="Strict Portal Isolation" tone="info" />
            </div>
          </Link>

          <Link
            href="/admin/configurable-values"
            className="group p-6 transition-colors hover:bg-card-subtle/60"
          >
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Statutory Fee / Levy Categories</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-foreground">
              {activeFeeCategoriesCount}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Active categories synced to CooPay
            </p>
          </Link>
        </div>
      </section>

      {/* Active Country Configuration Summary */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Active Country Baseline
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              {activeCountry.name} ({activeCountry.currencyCode} ·{' '}
              {activeCountry.currencySymbol})
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/configurable-values">
              Configure Thresholds &amp; Fees
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-4">
            <span className="text-muted-foreground">
              Administrative Hierarchy Labels
            </span>
            <p className="mt-1 font-semibold text-foreground">
              {activeCountry.addressLabels.level1} &rsaquo;{' '}
              {activeCountry.addressLabels.level2} &rsaquo;{' '}
              {activeCountry.addressLabels.level3}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-4">
            <span className="text-muted-foreground">
              Primary Founding Member Minimum
            </span>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-foreground">
              {activeCountry.defaultThresholds.minFoundingMembersPrimary} Members
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-4">
            <span className="text-muted-foreground">
              Annual Account Review SLA
            </span>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-foreground">
              {activeCountry.defaultThresholds.annualAccountTurnaroundDays} Days
            </p>
          </div>
        </div>
      </section>

      {/* Administration Launchers Grid */}
      <section
        aria-label="System Administration Modules"
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Administration &amp; Setup
            </span>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-foreground">
              System Configuration &amp; Governance Directory
            </h2>
          </div>
          <Building2 className="h-4 w-4 text-muted-foreground" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_LAUNCHERS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card-subtle/40 p-4 transition-all hover:border-primary/50 hover:bg-card hover:shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
