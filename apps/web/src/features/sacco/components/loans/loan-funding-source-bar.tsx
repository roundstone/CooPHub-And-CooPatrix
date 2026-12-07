'use client';

import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { LoanFundingSource } from '@/stores/use-kaduna-demo-store';

interface LoanFundingSourceBarProps {
  loanFundingSource: LoanFundingSource;
  onSourceChange: (nextSource: LoanFundingSource) => void;
}

export function LoanFundingSourceBar({
  loanFundingSource,
  onSourceChange,
}: LoanFundingSourceBarProps) {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
      <div>
        <label className="mb-1 block text-xs font-semibold text-foreground">
          Loan Funding Source *
        </label>
        <Select
          value={loanFundingSource}
          onValueChange={(val) => onSourceChange(val as LoanFundingSource)}
        >
          <SelectTrigger aria-label="Loan Funding Source" className="h-9 bg-card text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="INTERNAL">
              Internal Cooperative Fund (No Regulator Consent)
            </SelectItem>
            <SelectItem value="EXTERNAL">
              External / Intervention Fund
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        {loanFundingSource === 'INTERNAL'
          ? 'Showing internal cooperative loan products only. Each product uses its configured Internal Loan Interest Policy—no regulator consent required.'
          : 'Showing external and partner intervention loan products only.'}
      </div>
    </div>
  );
}
