'use client';

import * as React from 'react';
import { CheckCircle2, ShieldAlert, UserCheck, XCircle } from 'lucide-react';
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
import type { KadunaCooperativeMember } from '@/stores/use-kaduna-demo-store';

export type MemberLifecycleStatus =
  | 'Active'
  | 'Suspension Pending Approval'
  | 'Suspended'
  | 'Expelled (Past Member)'
  | 'Deceased — Nominee Takeover'
  | 'Deceased — Estate Settled';

export interface SuspensionCaseRecord {
  memberId: string;
  reasonCategory: string;
  durationDays: number;
  notes: string;
  initiatedBy: string;
  initiatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

interface MemberSuspensionPanelProps {
  members: KadunaCooperativeMember[];
  selectedMember: KadunaCooperativeMember;
  memberStatuses: Record<string, MemberLifecycleStatus>;
  onSelectMemberId: (id: string) => void;
  onStatusChange: (
    memberId: string,
    nextStatus: MemberLifecycleStatus,
  ) => void;
}

const SUSPENSION_REASONS = [
  'Loan Repayment Default / Arrears',
  'Bylaw Breach / Misconduct',
  'Repeated AGM & Meeting Absence',
  'Pending Disciplinary Investigation',
];

export function MemberSuspensionPanel({
  members,
  selectedMember,
  memberStatuses,
  onSelectMemberId,
  onStatusChange,
}: MemberSuspensionPanelProps) {
  const [reasonCategory, setReasonCategory] = React.useState(
    SUSPENSION_REASONS[0],
  );
  const [durationDays, setDurationDays] = React.useState('30');
  const [notes, setNotes] = React.useState(
    'Show-cause notice issued; awaiting Board/President checker sign-off.',
  );
  const [cases, setCases] = React.useState<
    Record<string, SuspensionCaseRecord>
  >({});

  const currentStatus = memberStatuses[selectedMember.id] ?? 'Active';
  const activeCase = cases[selectedMember.id];

  const handleInitiateSuspension = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      toast.error('Enter suspension reason notes or board minutes reference.');
      return;
    }
    setCases((prev) => ({
      ...prev,
      [selectedMember.id]: {
        memberId: selectedMember.id,
        reasonCategory,
        durationDays: Math.max(1, Number(durationDays) || 30),
        notes: notes.trim(),
        initiatedBy: 'Cooperative Secretary',
        initiatedAt: new Date().toISOString(),
      },
    }));
    onStatusChange(selectedMember.id, 'Suspension Pending Approval');
    toast.info(
      `Suspension initiated for ${selectedMember.fullName} — awaiting Board/President approval.`,
    );
  };

  const handleApproveSuspension = () => {
    setCases((prev) => ({
      ...prev,
      [selectedMember.id]: {
        ...(prev[selectedMember.id] ?? {
          memberId: selectedMember.id,
          reasonCategory,
          durationDays: Math.max(1, Number(durationDays) || 30),
          notes: notes.trim(),
          initiatedBy: 'Cooperative Secretary',
          initiatedAt: new Date().toISOString(),
        }),
        approvedBy: 'Cooperative President / Board',
        approvedAt: new Date().toISOString(),
      },
    }));
    onStatusChange(selectedMember.id, 'Suspended');
    toast.warning(
      `Approved suspension for ${selectedMember.fullName} (${selectedMember.memberNumber}).`,
    );
  };

  const handleRejectOrReinstate = (actionLabel: 'rejected' | 'reinstated') => {
    onStatusChange(selectedMember.id, 'Active');
    toast.success(
      actionLabel === 'rejected'
        ? `Suspension request rejected; ${selectedMember.fullName} remains Active.`
        : `Reinstated ${selectedMember.fullName} to Active standing.`,
    );
  };

  const pendingApprovals = Object.values(cases).filter(
    (c) => memberStatuses[c.memberId] === 'Suspension Pending Approval',
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-foreground">
            Board Suspension, Approval &amp; Expulsion Control
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Two-step disciplinary flow: Initiate Suspension (Pending Approval) →
            Board/President Approval → Reinstate or Expel.
          </p>
        </div>
        <StatusBadge
          label={currentStatus}
          tone={
            currentStatus === 'Active'
              ? 'success'
              : currentStatus === 'Expelled (Past Member)'
                ? 'danger'
                : 'warning'
          }
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs font-semibold">Select Member</Label>
        <Select value={selectedMember.id} onValueChange={onSelectMemberId}>
          <SelectTrigger aria-label="Suspension target member" className="h-9 text-xs">
            <SelectValue />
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

      {currentStatus === 'Active' && (
        <form onSubmit={handleInitiateSuspension} className="space-y-3 rounded-xl border border-border/80 bg-card-subtle/40 p-3.5 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-1">
              <Label className="text-[11px] font-semibold">
                Disciplinary Reason *
              </Label>
              <Select value={reasonCategory} onValueChange={setReasonCategory}>
                <SelectTrigger aria-label="Suspension reason" className="h-8 bg-card text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUSPENSION_REASONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="susp-days" className="text-[11px] font-semibold">
                Duration (Days)
              </Label>
              <Input
                id="susp-days"
                type="number"
                min={1}
                max={365}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="h-8 bg-card font-mono text-xs"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="susp-notes" className="text-[11px] font-semibold">
              Show-Cause &amp; Board Minutes Note *
            </Label>
            <Input
              id="susp-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-8 bg-card text-xs"
              required
            />
          </div>
          <Button type="submit" size="sm" variant="outline">
            <ShieldAlert className="me-1.5 h-3.5 w-3.5" />
            Initiate Suspension (Pending Approval)
          </Button>
        </form>
      )}

      {currentStatus === 'Suspension Pending Approval' && (
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/8 p-4 text-xs">
          <p className="font-semibold text-amber-800 dark:text-amber-300">
            Awaiting Board / President Checker Approval
          </p>
          {activeCase && (
            <p className="text-muted-foreground">
              Reason: <strong className="text-foreground">{activeCase.reasonCategory}</strong> ·{' '}
              {activeCase.durationDays} days — {activeCase.notes}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={handleApproveSuspension}>
              <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
              Approve Suspension
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleRejectOrReinstate('rejected')}
            >
              <XCircle className="me-1.5 h-3.5 w-3.5" />
              Reject Request
            </Button>
          </div>
        </div>
      )}

      {currentStatus === 'Suspended' && (
        <div className="space-y-3 rounded-xl border border-border/80 bg-card-subtle/40 p-4 text-xs">
          {activeCase && (
            <p className="text-muted-foreground">
              Suspended for <strong className="text-foreground">{activeCase.durationDays} days</strong> ({activeCase.reasonCategory}). Approved by {activeCase.approvedBy ?? 'Board'}.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => handleRejectOrReinstate('reinstated')}
            >
              <UserCheck className="me-1.5 h-3.5 w-3.5" />
              Reinstate Active
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => {
                onStatusChange(selectedMember.id, 'Expelled (Past Member)');
                toast.error(
                  `${selectedMember.fullName} expelled and archived as Past Member.`,
                );
              }}
            >
              Expel (Archive Past Member)
            </Button>
          </div>
        </div>
      )}

      {pendingApprovals.length > 0 && (
        <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
          Suspensions awaiting approval: {pendingApprovals.length}
        </p>
      )}
    </div>
  );
}
