'use client';

import * as React from 'react';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared';
import type {
  KadunaLoanRecord,
  LoanCommitteeVote,
} from '@/stores/use-kaduna-demo-store';

interface LoanCommitteeControlsProps {
  loan: KadunaLoanRecord;
  canApproveCommittee: boolean;
  onCastCommitteeVote: (
    loanId: string,
    vote: Omit<LoanCommitteeVote, 'votedAt'>,
  ) => { outcome: string };
}

export function LoanCommitteeControls({
  loan,
  canApproveCommittee,
  onCastCommitteeVote,
}: LoanCommitteeControlsProps) {
  const [committeeVoterName, setCommitteeVoterName] = React.useState(
    'Deacon Samuel Obi (Committee Chair)',
  );
  const [committeeVoteComment, setCommitteeVoteComment] = React.useState(
    'Savings coverage, repayment capacity & guarantor pledges verified.',
  );

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Step 1: Credit Committee Quorum Majority Voting (2 of 3 Required)
          </p>
          <p className="text-[11px] text-muted-foreground">
            Standard development &amp; credit loans require independent committee
            votes before disbursement.
          </p>
        </div>
        <StatusBadge
          label={`${(loan.committeeVotes ?? []).filter((v) => v.decision === 'Approve').length} / ${loan.requiredQuorumCount ?? 3} Votes`}
          tone="info"
        />
      </div>

      {(loan.committeeVotes ?? []).length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-border bg-card p-2.5 text-[11px]">
          {(loan.committeeVotes ?? []).map((v) => (
            <div
              key={`${v.voterName}-${v.votedAt}`}
              className="flex items-center justify-between gap-2"
            >
              <span className="font-medium text-foreground">{v.voterName}</span>
              <StatusBadge
                label={v.decision}
                tone={
                  v.decision === 'Approve'
                    ? 'success'
                    : v.decision === 'Reject'
                      ? 'danger'
                      : 'warning'
                }
              />
            </div>
          ))}
        </div>
      )}

      {canApproveCommittee ? (
        <div className="space-y-2.5">
          <Select value={committeeVoterName} onValueChange={setCommitteeVoterName}>
            <SelectTrigger aria-label="Select Credit Committee Member" className="h-8 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Deacon Samuel Obi (Committee Chair)">
                Deacon Samuel Obi (Committee Chair)
              </SelectItem>
              <SelectItem value="Hajiya Fatima Bello (Committee Member)">
                Hajiya Fatima Bello (Committee Member)
              </SelectItem>
              <SelectItem value="Mr. Daniel Kazah (Committee Member)">
                Mr. Daniel Kazah (Committee Member)
              </SelectItem>
            </SelectContent>
          </Select>
          <Input
            value={committeeVoteComment}
            onChange={(e) => setCommitteeVoteComment(e.target.value)}
            placeholder="Mandatory committee appraisal remark..."
            className="h-8 bg-card text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                const res = onCastCommitteeVote(loan.id, {
                  voterName: committeeVoterName,
                  voterRole: 'Credit Committee Member',
                  decision: 'Approve',
                  comment: committeeVoteComment,
                });
                if (res.outcome === 'Approved') {
                  toast.success(
                    `Quorum majority reached! ${loan.loanNumber} approved by Credit Committee.`,
                  );
                } else {
                  toast.info(
                    `Recorded Approve vote from ${committeeVoterName}. Select a second committee member to complete quorum.`,
                  );
                }
              }}
            >
              <ShieldCheck className="me-1 h-3.5 w-3.5" />
              Vote Approve
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onCastCommitteeVote(loan.id, {
                  voterName: committeeVoterName,
                  voterRole: 'Credit Committee Member',
                  decision: 'Return',
                  comment: committeeVoteComment,
                });
                toast.warning(
                  `Vote recorded to return ${loan.loanNumber} for updated figures.`,
                );
              }}
            >
              Return
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => {
                onCastCommitteeVote(loan.id, {
                  voterName: committeeVoterName,
                  voterRole: 'Credit Committee Member',
                  decision: 'Reject',
                  comment: committeeVoteComment,
                });
                toast.error(`Recorded Reject vote from ${committeeVoterName}.`);
              }}
            >
              Reject
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Awaiting Credit Committee quorum vote.
        </p>
      )}
    </div>
  );
}
