'use client';

import * as React from 'react';
import { Award, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { type ConsultancyEngagement } from './sector-types';
export { ExtendedSectorPanel } from './extended-sector-panel';

interface ConsultancyPanelProps {
  engagements: ConsultancyEngagement[];
  currencySymbol: string;
  onAddEngagement: (eng: ConsultancyEngagement) => void;
  onAdvanceEngagement: (
    id: string,
    nextStatus: ConsultancyEngagement['status'],
  ) => void;
}

const NEXT_CONSULTANCY_STEP: Partial<
  Record<
    ConsultancyEngagement['status'],
    { next: ConsultancyEngagement['status']; label: string }
  >
> = {
  'Service Requested': {
    next: 'Proposal Submitted',
    label: 'Submit Proposal',
  },
  'Proposal Submitted': {
    next: 'Tender Awarded',
    label: 'Award Consultancy Tender',
  },
  'Tender Awarded': {
    next: 'Completed & Settled',
    label: 'Complete & Settle Fee',
  },
};

export function ConsultancyPanel({
  engagements,
  currencySymbol,
  onAddEngagement,
  onAdvanceEngagement,
}: ConsultancyPanelProps) {
  const [title, setTitle] = React.useState('');
  const [clientName, setClientName] = React.useState('');
  const [consultant, setConsultant] = React.useState(
    'Dr. Musa Danjuma (Member Consultant)',
  );
  const [fee, setFee] = React.useState('1500000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !clientName.trim()) {
      toast.error('Enter engagement title and client name.');
      return;
    }
    onAddEngagement({
      id: `CON-${Date.now()}`,
      title: title.trim(),
      clientName: clientName.trim(),
      assignedMemberConsultant: consultant.trim(),
      feeNaira: Math.max(10000, Number(fee) || 10000),
      status: 'Service Requested',
    });
    setTitle('');
    setClientName('');
    toast.success('Logged consultancy service request.');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-3 lg:col-span-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-foreground">
            Log Consultancy Service Request
          </h2>
        </div>
        <div className="space-y-2.5 text-xs">
          <div>
            <Label htmlFor="con-title" className="text-[11px] font-semibold">
              Engagement Title *
            </Label>
            <Input
              id="con-title"
              placeholder="e.g., Cooperative Irrigation Audit"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="con-client" className="text-[11px] font-semibold">
              Client Organization *
            </Label>
            <Input
              id="con-client"
              placeholder="e.g., Zaria Agro Union"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="con-lead" className="text-[11px] font-semibold">
              Assigned Member Consultant
            </Label>
            <Input
              id="con-lead"
              value={consultant}
              onChange={(e) => setConsultant(e.target.value)}
              className="mt-1 h-8 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="con-fee" className="text-[11px] font-semibold">
              Consultancy Fee ({currencySymbol})
            </Label>
            <Input
              id="con-fee"
              type="number"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              className="mt-1 h-8 font-mono text-xs"
            />
          </div>
        </div>
        <Button type="submit" size="sm" className="w-full">
          Log Service Request
        </Button>
      </form>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 lg:col-span-8">
        <h2 className="text-sm font-bold text-foreground">
          Consultancy Services, Proposals, Tender Awards &amp; Fee Settlement
        </h2>
        <div className="space-y-3">
          {engagements.map((eng) => {
            const step = NEXT_CONSULTANCY_STEP[eng.status];
            return (
              <div
                key={eng.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">{eng.title}</span>
                    <StatusBadge
                      label={eng.status}
                      tone={
                        eng.status === 'Completed & Settled' ||
                        eng.status === 'Tender Awarded'
                          ? 'success'
                          : 'info'
                      }
                    />
                  </div>
                  <p className="text-muted-foreground">
                    Client: {eng.clientName} · Consultant:{' '}
                    {eng.assignedMemberConsultant} · Fee:{' '}
                    {formatCurrency(eng.feeNaira, currencySymbol)}
                  </p>
                </div>
                {step && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      onAdvanceEngagement(eng.id, step.next);
                      toast.success(`${eng.title}: ${step.next}.`);
                    }}
                  >
                    <Award className="me-1.5 h-3.5 w-3.5" />
                    {step.label}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
