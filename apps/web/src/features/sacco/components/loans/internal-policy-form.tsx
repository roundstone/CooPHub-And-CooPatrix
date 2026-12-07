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

interface InternalPolicyFormProps {
  scope?: 'INTERNAL' | 'EXTERNAL';
  editingPolicyId: string | null;
  polName: string;
  polRate: string;
  polMethod: InternalLoanPolicy['interestMethod'];
  polMaxTenor: string;
  polMultiplier: string;
  polDesc: string;
  onNameChange: (val: string) => void;
  onRateChange: (val: string) => void;
  onMethodChange: (val: InternalLoanPolicy['interestMethod']) => void;
  onMaxTenorChange: (val: string) => void;
  onMultiplierChange: (val: string) => void;
  onDescChange: (val: string) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function InternalPolicyForm({
  scope = 'INTERNAL',
  editingPolicyId,
  polName,
  polRate,
  polMethod,
  polMaxTenor,
  polMultiplier,
  polDesc,
  onNameChange,
  onRateChange,
  onMethodChange,
  onMaxTenorChange,
  onMultiplierChange,
  onDescChange,
  onCancel,
  onSubmit,
}: InternalPolicyFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-xl border border-dashed border-border bg-card-subtle/40 p-4 text-xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5 space-y-1">
          <Label htmlFor="pol-name" className="text-xs font-semibold">
            Policy Name *
          </Label>
          <Input
            id="pol-name"
            value={polName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Dry-Season Member Revolving Policy"
            className="h-9 text-xs"
            required
          />
        </div>
        <div className="sm:col-span-2 space-y-1">
          <Label htmlFor="pol-rate" className="text-xs font-semibold">
            Rate (% p.a.) *
          </Label>
          <Input
            id="pol-rate"
            type="number"
            min={0}
            max={100}
            step="0.5"
            value={polRate}
            onChange={(e) => onRateChange(e.target.value)}
            className="h-9 font-mono text-xs"
            required
          />
        </div>
        <div className="sm:col-span-3 space-y-1">
          <Label className="text-xs font-semibold">Interest Method</Label>
          <Select
            value={polMethod}
            onValueChange={(v) =>
              onMethodChange(v as InternalLoanPolicy['interestMethod'])
            }
          >
            <SelectTrigger aria-label="Policy interest method" className="h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Reducing Balance">Reducing Balance</SelectItem>
              <SelectItem value="Flat">Flat</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2 space-y-1">
          <Label htmlFor="pol-tenor" className="text-xs font-semibold">
            Max Tenor (Mos)
          </Label>
          <Input
            id="pol-tenor"
            type="number"
            min={1}
            max={60}
            value={polMaxTenor}
            onChange={(e) => onMaxTenorChange(e.target.value)}
            className="h-9 font-mono text-xs"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-3 space-y-1">
          <Label htmlFor="pol-mult" className="text-xs font-semibold">
            Savings Multiplier (×)
          </Label>
          <Input
            id="pol-mult"
            type="number"
            min={1}
            max={10}
            value={polMultiplier}
            onChange={(e) => onMultiplierChange(e.target.value)}
            className="h-9 font-mono text-xs"
          />
        </div>
        <div className="sm:col-span-9 space-y-1">
          <Label htmlFor="pol-desc" className="text-xs font-semibold">
            Policy Terms &amp; Notes
          </Label>
          <Input
            id="pol-desc"
            value={polDesc}
            onChange={(e) => onDescChange(e.target.value)}
            placeholder="Describe eligibility or internal treasury terms..."
            className="h-9 text-xs"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {editingPolicyId
            ? 'Save Policy Changes'
            : scope === 'EXTERNAL'
              ? 'Create Regulator Policy'
              : 'Create Internal Policy'}
        </Button>
      </div>
    </form>
  );
}
