'use client';

import * as React from 'react';
import { CheckCircle2, Gift } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  CooperativeGrantRecord,
  KadunaCooperativeMember,
} from '@/stores/use-kaduna-demo-store';
import { GrantMemberDistribution } from './grant-member-distribution';

interface GrantDetailCardProps {
  grant: CooperativeGrantRecord;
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

export function GrantDetailCard({
  grant,
  members,
  currencySymbol,
  canManage,
  onCollectGrant,
  onRecordMilestoneUsage,
  onDistributeToMember,
}: GrantDetailCardProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-primary">
              {grant.grantNumber}
            </span>
            <StatusBadge
              label="Non-Repayable Grant · No Repayment Required"
              tone="success"
            />
          </div>
          <h3 className="mt-1 text-sm font-bold text-foreground">
            {grant.recipientName}
          </h3>
          <p className="text-xs text-muted-foreground">
            {grant.programTitle} ({grant.programControlNumber})
          </p>
        </div>
        {grant.status === 'Approved — Pending Collection' && canManage && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onCollectGrant(grant.id);
              toast.success(
                `Collected grant ${grant.grantNumber} (${formatCurrency(grant.amountNaira, currencySymbol, 0)}). Track utilization or distribute to members below.`,
              );
            }}
          >
            <Gift className="me-1.5 h-3.5 w-3.5" />
            Collect Grant Funds
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-2.5">
          <span className="text-[11px] text-muted-foreground">Grant Total</span>
          <p className="mt-0.5 font-mono font-bold text-foreground">
            {formatCurrency(grant.amountNaira, currencySymbol, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-2.5">
          <span className="text-[11px] text-muted-foreground">
            Utilized / Distributed
          </span>
          <p className="mt-0.5 font-mono font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(grant.utilizedAmountNaira, currencySymbol, 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-2.5">
          <span className="text-[11px] text-muted-foreground">
            Remaining Balance
          </span>
          <p className="mt-0.5 font-mono font-bold text-foreground">
            {formatCurrency(grant.remainingBalanceNaira, currencySymbol, 0)}
          </p>
        </div>
      </div>

      {grant.recipientType === 'Cooperative' && (
        <GrantMemberDistribution
          grant={grant}
          members={members}
          currencySymbol={currencySymbol}
          canManage={canManage}
          onDistributeToMember={onDistributeToMember}
        />
      )}

      <div className="space-y-2">
        <h4 className="text-xs font-bold text-foreground">
          Grant Milestone &amp; Utilization Tracker
        </h4>
        <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
          {grant.milestones.map((ms) => (
            <div key={ms.id} className="flex items-center justify-between gap-3 p-3">
              <div>
                <p className="font-medium text-foreground">{ms.label}</p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Allocation: {formatCurrency(ms.amountNaira, currencySymbol, 0)}
                  {ms.evidenceRef ? ` · Ref: ${ms.evidenceRef}` : ''}
                </p>
              </div>
              {ms.status === 'Completed' ? (
                <StatusBadge label="Utilized" tone="success" />
              ) : grant.status === 'Collected & Active' && canManage ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => {
                    onRecordMilestoneUsage(grant.id, ms.id);
                    toast.success(`Recorded grant utilization for "${ms.label}".`);
                  }}
                >
                  <CheckCircle2 className="me-1 h-3 w-3" />
                  Record Utilization
                </Button>
              ) : (
                <StatusBadge label="Pending Collection" tone="warning" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
