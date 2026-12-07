'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  CooperativeGrantRecord,
  KadunaCooperativeMember,
} from '@/stores/use-kaduna-demo-store';
import { GrantDetailCard } from './grant-detail-card';

interface GrantsTrackingPanelProps {
  grants: CooperativeGrantRecord[];
  members: KadunaCooperativeMember[];
  currencySymbol: string;
  canManage: boolean;
  onCollectGrant: (grantId: string) => void;
  onRecordMilestoneUsage: (grantId: string, milestoneId: string) => void;
  onDistributeToMember: (
    grantId: string,
    payload: { memberId: string; amountNaira: number; purpose: string },
  ) => void;
}

export function GrantsTrackingPanel({
  grants,
  members,
  currencySymbol,
  canManage,
  onCollectGrant,
  onRecordMilestoneUsage,
  onDistributeToMember,
}: GrantsTrackingPanelProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [selectedGrantId, setSelectedGrantId] = React.useState<string>(
    grants[0]?.id ?? '',
  );

  const filteredGrants = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return grants.filter((g) => {
      if (statusFilter !== 'ALL' && g.status !== statusFilter) return false;
      if (!q) return true;
      return (
        g.grantNumber.toLowerCase().includes(q) ||
        g.programControlNumber.toLowerCase().includes(q) ||
        g.programTitle.toLowerCase().includes(q) ||
        g.recipientName.toLowerCase().includes(q)
      );
    });
  }, [grants, searchQuery, statusFilter]);

  const selectedGrant =
    grants.find((g) => g.id === selectedGrantId) ?? filteredGrants[0] ?? null;

  const totalGranted = grants.reduce((s, g) => s + g.amountNaira, 0);
  const totalUtilized = grants.reduce((s, g) => s + g.utilizedAmountNaira, 0);
  const totalRemaining = grants.reduce(
    (s, g) => s + g.remainingBalanceNaira,
    0,
  );
  const pendingCollectionCount = grants.filter(
    (g) => g.status === 'Approved — Pending Collection',
  ).length;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700 dark:text-emerald-400">
          CooPay Grants Received · Non-Repayable Use of Funds &amp; Milestones
        </span>
        <h2 className="mt-0.5 text-base font-bold text-foreground">
          Grants Received &amp; Utilization Tracking ({grants.length})
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          View direct non-repayable grants disbursed from CooPHuB CooPay by
          control number, confirm receipt of released funds, and report
          milestone utilization. Grants never generate a repayment schedule.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">Total Grants</span>
          <p className="mt-1 font-mono text-lg font-bold text-foreground">
            {formatCurrency(totalGranted, currencySymbol, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">
            Utilized on Milestones
          </span>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(totalUtilized, currencySymbol, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">
            Unspent Grant Balance
          </span>
          <p className="mt-1 font-mono text-lg font-bold text-foreground">
            {formatCurrency(totalRemaining, currencySymbol, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <span className="text-xs text-muted-foreground">
            Pending Receipt
          </span>
          <p className="mt-1 font-mono text-lg font-bold text-amber-700 dark:text-amber-400">
            {pendingCollectionCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search control number (FND-...), grant ref, or program..."
                className="h-8 ps-8 text-xs"
              />
            </div>
            <div className="sm:col-span-5">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger aria-label="Filter Grants by Status" className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Grant Statuses</SelectItem>
                  <SelectItem value="Approved — Pending Collection">
                    Pending Receipt
                  </SelectItem>
                  <SelectItem value="Collected & Active">
                    Collected &amp; Active
                  </SelectItem>
                  <SelectItem value="Milestones Completed">
                    Milestones Completed
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="divide-y divide-border rounded-xl border border-border/80">
            {filteredGrants.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGrantId(g.id)}
                className={`flex w-full items-start justify-between gap-3 p-3.5 text-start text-xs transition-colors cursor-pointer ${
                  selectedGrant?.id === g.id
                    ? 'bg-primary/10'
                    : 'hover:bg-card-subtle/60'
                }`}
              >
                <div>
                  <span className="font-mono font-bold text-primary">
                    {g.programControlNumber} · {g.grantNumber}
                  </span>
                  <p className="font-semibold text-foreground">{g.recipientName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {g.programTitle} · {g.recipientType}
                  </p>
                </div>
                <div className="text-end space-y-1">
                  <p className="font-mono font-bold text-foreground">
                    {formatCurrency(g.amountNaira, currencySymbol, 0)}
                  </p>
                  <StatusBadge
                    label={g.status}
                    tone={
                      g.status === 'Milestones Completed'
                        ? 'success'
                        : g.status === 'Collected & Active'
                          ? 'info'
                          : 'warning'
                    }
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedGrant && (
          <GrantDetailCard
            grant={selectedGrant}
            members={members}
            currencySymbol={currencySymbol}
            canManage={canManage}
            onCollectGrant={onCollectGrant}
            onRecordMilestoneUsage={onRecordMilestoneUsage}
            onDistributeToMember={onDistributeToMember}
          />
        )}
      </div>
    </div>
  );
}
