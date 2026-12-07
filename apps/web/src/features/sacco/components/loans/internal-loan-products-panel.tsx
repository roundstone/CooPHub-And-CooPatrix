'use client';

import * as React from 'react';
import { Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared';
import type {
  InternalLoanPolicy,
  LoanProductConfig,
} from '@/stores/use-kaduna-demo-store';
import { InternalProductForm } from './internal-product-form';

interface InternalLoanProductsPanelProps {
  scope?: 'INTERNAL' | 'EXTERNAL';
  internalLoanProducts: LoanProductConfig[];
  activeInternalPolicies: InternalLoanPolicy[];
  internalLoanPolicies: InternalLoanPolicy[];
  canManagePolicies: boolean;
  onAddProduct: (payload: Omit<LoanProductConfig, 'id'>) => LoanProductConfig;
  onUpdateProduct: (
    id: string,
    patch: Partial<Omit<LoanProductConfig, 'id'>>,
  ) => void;
}

export function InternalLoanProductsPanel({
  scope = 'INTERNAL',
  internalLoanProducts,
  activeInternalPolicies,
  internalLoanPolicies,
  canManagePolicies,
  onAddProduct,
  onUpdateProduct,
}: InternalLoanProductsPanelProps) {
  const isExternal = scope === 'EXTERNAL';
  const scopeLabel = isExternal ? 'External' : 'Internal';
  const [productFormOpen, setProductFormOpen] = React.useState(false);
  const [editingProductId, setEditingProductId] = React.useState<string | null>(
    null,
  );
  const [prodName, setProdName] = React.useState('');
  const [prodPolicyId, setProdPolicyId] = React.useState<string>(
    internalLoanPolicies[0]?.id ?? '',
  );
  const [prodDefaultTenor, setProdDefaultTenor] = React.useState('6');
  const [prodDesc, setProdDesc] = React.useState('');

  const openAddProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdPolicyId(
      activeInternalPolicies[0]?.id ?? internalLoanPolicies[0]?.id ?? '',
    );
    setProdDefaultTenor('6');
    setProdDesc('');
    setProductFormOpen(true);
  };

  const openEditProductForm = (prod: LoanProductConfig) => {
    setEditingProductId(prod.id);
    setProdName(prod.name);
    setProdPolicyId(
      prod.internalPolicyId ??
        activeInternalPolicies[0]?.id ??
        internalLoanPolicies[0]?.id ??
        '',
    );
    setProdDefaultTenor(String(prod.defaultTenor));
    setProdDesc(prod.description ?? '');
    setProductFormOpen(true);
  };

  const handleSaveInternalProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) {
      toast.error('Enter an Internal Loan Product name.');
      return;
    }
    const linkedPolicy = internalLoanPolicies.find((p) => p.id === prodPolicyId);
    if (!linkedPolicy) {
      toast.error('Select an Internal Loan Interest Policy for this product.');
      return;
    }
    const maxTenor = linkedPolicy.maxTenorMonths;
    const defaultTenor = Math.min(
      Math.max(1, Number(prodDefaultTenor) || 6),
      maxTenor,
    );
    const payload: Omit<LoanProductConfig, 'id'> = {
      name: prodName.trim(),
      fundingSource: scope,
      internalPolicyId: linkedPolicy.id,
      internalPolicyName: linkedPolicy.name,
      defaultRate: linkedPolicy.interestRatePercent,
      defaultTenor,
      maxTenorMonths: maxTenor,
      isActive: true,
      description:
        prodDesc.trim() ||
        `${scopeLabel} loan product governed by ${linkedPolicy.name}.`,
    };
    if (editingProductId) {
      onUpdateProduct(editingProductId, payload);
      toast.success(`Updated internal loan product "${payload.name}".`);
    } else {
      const created = onAddProduct(payload);
      toast.success(`Created internal loan product "${created.name}".`);
    }
    setProductFormOpen(false);
  };

  return (
    <section
      aria-label={
        isExternal
          ? 'Regulator External Loan Products'
          : 'Internal Cooperative Loan Products'
      }
      className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            {isExternal
              ? 'CooPHuB Regulator Intervention Products'
              : 'Cooperative Internal Products · No Regulator Consent Needed'}
          </span>
          <h2 className="mt-0.5 text-base font-bold text-foreground">
            {isExternal
              ? `External / Intervention Loan Products (${internalLoanProducts.length})`
              : `Internal Loan Products (${internalLoanProducts.length})`}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isExternal
              ? 'Create regulator-governed external loan products and attach a Regulator Loan Interest Policy to each product.'
              : 'Create internal cooperative loan products and attach an Internal Loan Interest Policy to each product.'}
          </p>
        </div>
        {canManagePolicies && (
          <Button type="button" size="sm" onClick={openAddProductForm}>
            <Plus className="me-1.5 h-3.5 w-3.5" />
            {isExternal ? 'Add External Loan Product' : 'Add Internal Loan Product'}
          </Button>
        )}
      </div>

      {productFormOpen && canManagePolicies && (
        <InternalProductForm
          scope={scope}
          editingProductId={editingProductId}
          prodName={prodName}
          prodPolicyId={prodPolicyId}
          prodDefaultTenor={prodDefaultTenor}
          prodDesc={prodDesc}
          activeInternalPolicies={activeInternalPolicies}
          onNameChange={setProdName}
          onPolicyChange={setProdPolicyId}
          onTenorChange={setProdDefaultTenor}
          onDescChange={setProdDesc}
          onCancel={() => setProductFormOpen(false)}
          onSubmit={handleSaveInternalProduct}
        />
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {internalLoanProducts.map((prod) => (
          <div
            key={prod.id}
            className="flex flex-col justify-between rounded-xl border border-border bg-card-subtle/30 p-4 text-xs space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-foreground">{prod.name}</span>
                <StatusBadge
                  label={prod.isActive ? 'Active' : 'Inactive'}
                  tone={prod.isActive ? 'success' : 'locked'}
                />
              </div>
              {prod.description && (
                <p className="text-muted-foreground">{prod.description}</p>
              )}
              <div className="rounded-lg border border-border/70 bg-card p-2.5 space-y-1 text-[11px]">
                <div>
                  <span className="text-muted-foreground">Linked Policy:</span>{' '}
                  <strong className="text-foreground">
                    {prod.internalPolicyName ?? 'Custom'}
                  </strong>
                </div>
                <div className="flex items-center justify-between font-mono">
                  <span>
                    Rate:{' '}
                    <strong className="text-primary">
                      {prod.defaultRate}% p.a.
                    </strong>
                  </span>
                  <span>
                    Tenor:{' '}
                    <strong>
                      {prod.defaultTenor} / {prod.maxTenorMonths} mos
                    </strong>
                  </span>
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
                    onUpdateProduct(prod.id, { isActive: !prod.isActive })
                  }
                >
                  {prod.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => openEditProductForm(prod)}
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
