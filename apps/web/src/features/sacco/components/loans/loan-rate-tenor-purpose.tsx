'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import type { LoanProductConfig } from '@/stores/use-kaduna-demo-store';

interface LoanRateTenorPurposeProps {
  annualRate: number;
  tenorMonths: number;
  purpose: string;
  selectedProduct?: LoanProductConfig;
  onRateChange: (val: number) => void;
  onTenorChange: (val: number) => void;
  onPurposeChange: (val: string) => void;
}

export function LoanRateTenorPurpose({
  annualRate,
  tenorMonths,
  purpose,
  selectedProduct,
  onRateChange,
  onTenorChange,
  onPurposeChange,
}: LoanRateTenorPurposeProps) {
  return (
    <>
      <div>
        <label
          htmlFor="loan-rate"
          className="mb-1 block text-xs font-semibold text-foreground"
        >
          Annual Interest Rate (% p.a.) *
        </label>
        <Input
          id="loan-rate"
          type="number"
          min={0}
          max={100}
          step="0.5"
          value={annualRate}
          onChange={(e) => onRateChange(Number(e.target.value))}
          className="h-9 bg-card font-mono text-xs"
          required
        />
        {selectedProduct && (
          <p className="mt-1 text-[10px] text-muted-foreground">
            Base: {selectedProduct.defaultRate}% p.a. (
            {selectedProduct.internalPolicyName
              ? `${selectedProduct.fundingSource === 'INTERNAL' ? 'Internal Policy' : 'Regulator Policy'}: ${selectedProduct.internalPolicyName}`
              : 'External product policy'}
            )
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="loan-tenor"
          className="mb-1 block text-xs font-semibold text-foreground"
        >
          Repayment Tenor (Months) *
        </label>
        <Input
          id="loan-tenor"
          type="number"
          min={1}
          max={selectedProduct?.maxTenorMonths ?? 60}
          value={tenorMonths}
          onChange={(e) => onTenorChange(Number(e.target.value))}
          className="h-9 bg-card font-mono text-xs"
          required
        />
        {selectedProduct && (
          <p className="mt-1 text-[10px] text-muted-foreground">
            Default: {selectedProduct.defaultTenor} mos · Max:{' '}
            {selectedProduct.maxTenorMonths} mos
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="loan-purpose"
          className="mb-1 block text-xs font-semibold text-foreground"
        >
          Loan Purpose *
        </label>
        <Input
          id="loan-purpose"
          value={purpose}
          onChange={(e) => onPurposeChange(e.target.value)}
          className="h-9 bg-card text-xs"
          required
        />
      </div>
    </>
  );
}
