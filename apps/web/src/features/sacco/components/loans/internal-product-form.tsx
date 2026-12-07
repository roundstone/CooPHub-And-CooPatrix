'use client';

import * as React from 'react';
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
import type { InternalLoanPolicy } from '@/stores/use-kaduna-demo-store';

interface InternalProductFormProps {
  scope?: 'INTERNAL' | 'EXTERNAL';
  editingProductId: string | null;
  prodName: string;
  prodPolicyId: string;
  prodDefaultTenor: string;
  prodDesc: string;
  activeInternalPolicies: InternalLoanPolicy[];
  onNameChange: (val: string) => void;
  onPolicyChange: (val: string) => void;
  onTenorChange: (val: string) => void;
  onDescChange: (val: string) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function InternalProductForm({
  scope = 'INTERNAL',
  editingProductId,
  prodName,
  prodPolicyId,
  prodDefaultTenor,
  prodDesc,
  activeInternalPolicies,
  onNameChange,
  onPolicyChange,
  onTenorChange,
  onDescChange,
  onCancel,
  onSubmit,
}: InternalProductFormProps) {
  const isExternal = scope === 'EXTERNAL';
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-xl border border-dashed border-border bg-card-subtle/40 p-4 text-xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5 space-y-1">
          <Label htmlFor="prod-name" className="text-xs font-semibold">
            {isExternal ? 'External Loan Product Name *' : 'Internal Loan Product Name *'}
          </Label>
          <Input
            id="prod-name"
            value={prodName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={
              isExternal
                ? 'e.g. Dry-Season Intervention Revolving Loan'
                : 'e.g. Internal Member School Fees Loan'
            }
            className="h-9 text-xs"
            required
          />
        </div>
        <div className="sm:col-span-5 space-y-1">
          <Label className="text-xs font-semibold">
            {isExternal ? 'Regulator Loan Interest Policy *' : 'Internal Loan Interest Policy *'}
          </Label>
          <Select value={prodPolicyId} onValueChange={onPolicyChange}>
            <SelectTrigger
              aria-label={isExternal ? 'Product Regulator Loan Policy' : 'Product Internal Loan Policy'}
              className="h-9 text-xs"
            >
              <SelectValue placeholder="Select loan policy" />
            </SelectTrigger>
            <SelectContent>
              {activeInternalPolicies.map((pol) => (
                <SelectItem key={pol.id} value={pol.id}>
                  {pol.name} ({pol.interestRatePercent}% p.a. · {pol.interestMethod})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2 space-y-1">
          <Label htmlFor="prod-tenor" className="text-xs font-semibold">
            Default Tenor (Mos)
          </Label>
          <Input
            id="prod-tenor"
            type="number"
            min={1}
            max={60}
            value={prodDefaultTenor}
            onChange={(e) => onTenorChange(e.target.value)}
            className="h-9 font-mono text-xs"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="prod-desc" className="text-xs font-semibold">
          Product Description
        </Label>
        <Input
          id="prod-desc"
          value={prodDesc}
          onChange={(e) => onDescChange(e.target.value)}
          placeholder="Describe who can access this internal loan product..."
          className="h-9 text-xs"
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {editingProductId
            ? 'Save Product Changes'
            : isExternal
              ? 'Create External Product'
              : 'Create Internal Product'}
        </Button>
      </div>
    </form>
  );
}
