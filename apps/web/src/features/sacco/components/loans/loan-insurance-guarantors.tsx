'use client';

import * as React from 'react';
import { FileCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils/formatters';
import type { KadunaCooperativeMember } from '@/stores/use-kaduna-demo-store';

interface LoanInsuranceAndGuarantorsProps {
  members: KadunaCooperativeMember[];
  principalAmount: number;
  currencySymbol: string;
  insuranceProvider: string;
  insuranceRatePercent: number;
  compulsoryInsuranceLocked: boolean;
  guarantorOne: string;
  guarantorTwo: string;
  onInsuranceProviderChange: (val: string) => void;
  onInsuranceRateChange: (val: number) => void;
  onToggleInsuranceLock: () => void;
  onGuarantorOneChange: (val: string) => void;
  onGuarantorTwoChange: (val: string) => void;
}

export function LoanInsuranceAndGuarantors({
  members,
  principalAmount,
  currencySymbol,
  insuranceProvider,
  insuranceRatePercent,
  compulsoryInsuranceLocked,
  guarantorOne,
  guarantorTwo,
  onInsuranceProviderChange,
  onInsuranceRateChange,
  onToggleInsuranceLock,
  onGuarantorOneChange,
  onGuarantorTwoChange,
}: LoanInsuranceAndGuarantorsProps) {
  return (
    <>
      <div className="sm:col-span-3 grid grid-cols-1 gap-4 rounded-xl border border-border/70 bg-card p-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="loan-ins-provider"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Credit-Life Insurance Underwriter
          </label>
          <Input
            id="loan-ins-provider"
            value={insuranceProvider}
            onChange={(e) => onInsuranceProviderChange(e.target.value)}
            className="h-9 text-xs"
          />
        </div>
        <div>
          <label
            htmlFor="loan-ins-rate"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Insurance Premium (%){' '}
            {compulsoryInsuranceLocked ? '(Regulator Compulsory)' : ''}
          </label>
          <Input
            id="loan-ins-rate"
            type="number"
            step="0.1"
            disabled={compulsoryInsuranceLocked}
            value={insuranceRatePercent}
            onChange={(e) => onInsuranceRateChange(Number(e.target.value))}
            className="h-9 font-mono text-xs"
          />
        </div>
        <div className="flex flex-col justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            Computed Premium:{' '}
            <span className="font-mono text-primary">
              {formatCurrency(
                Math.round(principalAmount * (insuranceRatePercent / 100)),
                currencySymbol,
              )}
            </span>
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onToggleInsuranceLock}
          >
            {compulsoryInsuranceLocked
              ? 'Unlock Compulsory Insurance'
              : 'Lock Compulsory Insurance'}
          </Button>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-foreground">
          1st Cooperator Guarantor *
        </label>
        <Select value={guarantorOne} onValueChange={onGuarantorOneChange}>
          <SelectTrigger aria-label="First Guarantor" className="h-9 bg-card text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {members.map((m) => {
              const label = `${m.fullName} (${m.memberNumber})`;
              return (
                <SelectItem key={m.id} value={label}>
                  {label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-foreground">
          2nd Cooperator Guarantor *
        </label>
        <Select value={guarantorTwo} onValueChange={onGuarantorTwoChange}>
          <SelectTrigger aria-label="Second Guarantor" className="h-9 bg-card text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {members.map((m) => {
              const label = `${m.fullName} (${m.memberNumber})`;
              return (
                <SelectItem key={m.id} value={label}>
                  {label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button type="submit" size="sm" className="h-9 w-full">
          <FileCheck2 className="me-1.5 h-4 w-4" />
          Submit to Credit Committee
        </Button>
      </div>
    </>
  );
}
