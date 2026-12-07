'use client';

import * as React from 'react';
import { Send, Users } from 'lucide-react';
import { toast } from 'sonner';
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
import { StatusBadge } from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import type {
  CooperativeGrantRecord,
  KadunaCooperativeMember,
} from '@/stores/use-kaduna-demo-store';

interface GrantMemberDistributionProps {
  grant: CooperativeGrantRecord;
  members: KadunaCooperativeMember[];
  currencySymbol: string;
  canManage: boolean;
  onDistributeToMember: (
    grantId: string,
    payload: { memberId: string; amountNaira: number; purpose: string },
  ) => void;
}

export function GrantMemberDistribution({
  grant,
  members,
  currencySymbol,
  canManage,
  onDistributeToMember,
}: GrantMemberDistributionProps) {
  const [formOpen, setFormOpen] = React.useState(false);
  const [memberId, setMemberId] = React.useState(members[0]?.id ?? '');
  const [amount, setAmount] = React.useState(() =>
    Math.min(250000, Math.max(0, grant.remainingBalanceNaira)),
  );
  const [purpose, setPurpose] = React.useState(
    'Member non-repayable input & equipment grant allocation',
  );

  const canDistribute =
    canManage &&
    grant.recipientType === 'Cooperative' &&
    grant.status === 'Collected & Active' &&
    grant.remainingBalanceNaira > 0;

  const distributions = grant.memberDistributions ?? [];

  const handleDistribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId) {
      toast.error('Select a member beneficiary.');
      return;
    }
    if (amount <= 0 || amount > grant.remainingBalanceNaira) {
      toast.error(
        `Enter an amount up to the remaining grant balance (${formatCurrency(grant.remainingBalanceNaira, currencySymbol, 0)}).`,
      );
      return;
    }
    onDistributeToMember(grant.id, {
      memberId,
      amountNaira: Number(amount),
      purpose,
    });
    const m = members.find((item) => item.id === memberId);
    toast.success(
      `Distributed ${formatCurrency(Number(amount), currencySymbol, 0)} non-repayable grant to ${m?.fullName ?? 'member'}.`,
    );
    setFormOpen(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Users className="h-3.5 w-3.5 text-primary" />
          Member Grant Distributions ({distributions.length})
        </h4>
        {canDistribute && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 px-2.5 text-[11px]"
            onClick={() => {
              setAmount(Math.min(250000, grant.remainingBalanceNaira));
              setFormOpen((prev) => !prev);
            }}
          >
            <Send className="me-1 h-3 w-3" />
            {formOpen ? 'Close Distribution Form' : 'Distribute to Member'}
          </Button>
        )}
      </div>

      {formOpen && canDistribute && (
        <form
          onSubmit={handleDistribute}
          className="space-y-3 rounded-xl border border-dashed border-border bg-card-subtle/40 p-3.5 text-xs"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="sm:col-span-5 space-y-1">
              <Label className="text-[11px] font-semibold">
                Member Beneficiary *
              </Label>
              <Select value={memberId} onValueChange={setMemberId}>
                <SelectTrigger aria-label="Grant Distribution Member" className="h-8 bg-card text-xs">
                  <SelectValue placeholder="Select member" />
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
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="dist-amount" className="text-[11px] font-semibold">
                Amount ({currencySymbol}) *
              </Label>
              <Input
                id="dist-amount"
                type="number"
                min={1000}
                max={grant.remainingBalanceNaira}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="h-8 bg-card font-mono text-xs"
                required
              />
            </div>
            <div className="sm:col-span-4 space-y-1">
              <Label htmlFor="dist-purpose" className="text-[11px] font-semibold">
                Purpose *
              </Label>
              <Input
                id="dist-purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="h-8 bg-card text-xs"
                required
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" className="h-7 text-[11px]">
              Disburse Non-Repayable Grant
            </Button>
          </div>
        </form>
      )}

      {distributions.length > 0 && (
        <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
          {distributions.map((dist) => (
            <div
              key={dist.id}
              className="flex items-center justify-between gap-3 p-3"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {dist.memberName} ({dist.memberNumber})
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {dist.purpose} ·{' '}
                  {formatDisplayDate(dist.disbursedAt, 'dd MMM yyyy')}
                </p>
              </div>
              <div className="text-end space-y-1">
                <p className="font-mono font-bold text-foreground">
                  {formatCurrency(dist.amountNaira, currencySymbol, 0)}
                </p>
                <StatusBadge label="Non-Repayable" tone="success" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
