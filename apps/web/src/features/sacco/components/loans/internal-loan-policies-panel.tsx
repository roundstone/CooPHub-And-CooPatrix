'use client';

import * as React from 'react';
import { Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared';
import type { InternalLoanPolicy } from '@/stores/use-kaduna-demo-store';
import { InternalPolicyForm } from './internal-policy-form';

interface InternalLoanPoliciesPanelProps {
  scope?: 'INTERNAL' | 'EXTERNAL';
  internalLoanPolicies: InternalLoanPolicy[];
  canManagePolicies: boolean;
  onAddPolicy: (payload: Omit<InternalLoanPolicy, 'id'>) => InternalLoanPolicy;
  onUpdatePolicy: (
    id: string,
    patch: Partial<Omit<InternalLoanPolicy, 'id'>>,
  ) => void;
}

export function InternalLoanPoliciesPanel({
  scope = 'INTERNAL',
  internalLoanPolicies,
  canManagePolicies,
  onAddPolicy,
  onUpdatePolicy,
}: InternalLoanPoliciesPanelProps) {
  const isExternal = scope === 'EXTERNAL';
  const [policyFormOpen, setPolicyFormOpen] = React.useState(false);
  const [editingPolicyId, setEditingPolicyId] = React.useState<string | null>(
    null,
  );
  const [polName, setPolName] = React.useState('');
  const [polRate, setPolRate] = React.useState('10');
  const [polMethod, setPolMethod] =
    React.useState<InternalLoanPolicy['interestMethod']>('Reducing Balance');
  const [polMaxTenor, setPolMaxTenor] = React.useState('12');
  const [polMultiplier, setPolMultiplier] = React.useState('2');
  const [polDesc, setPolDesc] = React.useState('');

  const openAddPolicyForm = () => {
    setEditingPolicyId(null);
    setPolName('');
    setPolRate('10');
    setPolMethod('Reducing Balance');
    setPolMaxTenor('12');
    setPolMultiplier('2');
    setPolDesc('');
    setPolicyFormOpen(true);
  };

  const openEditPolicyForm = (pol: InternalLoanPolicy) => {
    setEditingPolicyId(pol.id);
    setPolName(pol.name);
    setPolRate(String(pol.interestRatePercent));
    setPolMethod(pol.interestMethod);
    setPolMaxTenor(String(pol.maxTenorMonths));
    setPolMultiplier(String(pol.savingsMultiplier));
    setPolDesc(pol.description);
    setPolicyFormOpen(true);
  };

  const handleSaveInternalPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!polName.trim()) {
      toast.error('Enter an Internal Loan Policy name.');
      return;
    }
    const payload = {
      name: polName.trim(),
      interestRatePercent: Math.max(0, Number(polRate) || 0),
      interestMethod: polMethod,
      maxTenorMonths: Math.max(1, Number(polMaxTenor) || 12),
      savingsMultiplier: Math.max(1, Number(polMultiplier) || 2),
      isActive: true,
      description:
        polDesc.trim() ||
        'Cooperative internal loan policy (no regulator consent required).',
    };
    if (editingPolicyId) {
      onUpdatePolicy(editingPolicyId, payload);
      toast.success(`Updated internal loan policy "${payload.name}".`);
    } else {
      const created = onAddPolicy(payload);
      toast.success(`Created internal loan policy "${created.name}".`);
    }
    setPolicyFormOpen(false);
  };

  return (
    <section
      aria-label={
        isExternal
          ? 'Regulator External Loan Interest Policies'
          : 'Cooperative Internal Loan Interest Policies'
      }
      className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            {isExternal
              ? 'CooPHuB Regulator Policy Governance'
              : 'Cooperative Treasury Governance · No Regulator Consent Needed'}
          </span>
          <h2 className="mt-0.5 text-base font-bold text-foreground">
            {isExternal
              ? `Regulator Loan Interest Policies (${internalLoanPolicies.length})`
              : `Internal Loan Interest Policies (${internalLoanPolicies.length})`}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isExternal
              ? 'Configure regulator interest rates, calculation methods, and tenor limits for external and intervention loan products.'
              : "Configure the cooperative's own interest rates, calculation methods, and tenor limits for loans issued from internal cooperative funds."}
          </p>
        </div>
        {canManagePolicies && (
          <Button type="button" size="sm" onClick={openAddPolicyForm}>
            <Plus className="me-1.5 h-3.5 w-3.5" />
            {isExternal ? 'Add Regulator Loan Policy' : 'Add Internal Loan Policy'}
          </Button>
        )}
      </div>

      {policyFormOpen && canManagePolicies && (
        <InternalPolicyForm
          scope={scope}
          editingPolicyId={editingPolicyId}
          polName={polName}
          polRate={polRate}
          polMethod={polMethod}
          polMaxTenor={polMaxTenor}
          polMultiplier={polMultiplier}
          polDesc={polDesc}
          onNameChange={setPolName}
          onRateChange={setPolRate}
          onMethodChange={setPolMethod}
          onMaxTenorChange={setPolMaxTenor}
          onMultiplierChange={setPolMultiplier}
          onDescChange={setPolDesc}
          onCancel={() => setPolicyFormOpen(false)}
          onSubmit={handleSaveInternalPolicy}
        />
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {internalLoanPolicies.map((pol) => (
          <div
            key={pol.id}
            className="flex flex-col justify-between rounded-xl border border-border bg-card-subtle/30 p-4 text-xs space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-foreground">{pol.name}</span>
                <StatusBadge
                  label={pol.isActive ? 'Active' : 'Inactive'}
                  tone={pol.isActive ? 'success' : 'locked'}
                />
              </div>
              <p className="text-muted-foreground">{pol.description}</p>
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border/70 bg-card p-2.5 font-mono text-[11px]">
                <div>
                  <span className="text-muted-foreground">Rate:</span>{' '}
                  <strong className="text-primary">
                    {pol.interestRatePercent}% p.a.
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Method:</span>{' '}
                  <strong>{pol.interestMethod}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Tenor:</span>{' '}
                  <strong>{pol.maxTenorMonths} mos</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Limit:</span>{' '}
                  <strong>{pol.savingsMultiplier}× Savings</strong>
                </div>
              </div>
            </div>

            {canManagePolicies && (
              <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() =>
                    onUpdatePolicy(pol.id, { isActive: !pol.isActive })
                  }
                >
                  {pol.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => openEditPolicyForm(pol)}
                >
                  <Pencil className="me-1 h-3 w-3" />
                  Edit
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
