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
import type {
  KadunaCooperativeMember,
  LoanFundingSource,
} from '@/stores/use-kaduna-demo-store';

interface LoanInsuranceAndGuarantorsProps {
  members: KadunaCooperativeMember[];
  principalAmount: number;
  loanFundingSource: LoanFundingSource;
  currencySymbol: string;
  includeCompositeInsurance: boolean;
  insuranceProvider: string;
  insuranceRatePercent: number;
  compulsoryInsuranceLocked: boolean;
  adminFeeMarkupPercent: number;
  guarantorOne: string;
  guarantorTwo: string;
  onToggleIncludeInsurance: () => void;
  onInsuranceProviderChange: (val: string) => void;
  onInsuranceRateChange: (val: number) => void;
  onToggleInsuranceLock: () => void;
  onAdminFeeMarkupChange: (val: number) => void;
  onGuarantorOneChange: (val: string) => void;
  onGuarantorTwoChange: (val: string) => void;
}

export function LoanInsuranceAndGuarantors({
  members,
  principalAmount,
  loanFundingSource,
  currencySymbol,
  includeCompositeInsurance,
  insuranceProvider,
  insuranceRatePercent,
  compulsoryInsuranceLocked,
  adminFeeMarkupPercent,
  guarantorOne,
  guarantorTwo,
  onToggleIncludeInsurance,
  onInsuranceProviderChange,
  onInsuranceRateChange,
  onToggleInsuranceLock,
  onAdminFeeMarkupChange,
  onGuarantorOneChange,
  onGuarantorTwoChange,
}: LoanInsuranceAndGuarantorsProps) {
  const insurancePremium = includeCompositeInsurance
    ? Math.round(principalAmount * (insuranceRatePercent / 100))
    : 0;
  const adminFeeAmount = Math.round(
    principalAmount * (adminFeeMarkupPercent / 100),
  );
  const netDisbursement = Math.max(
    0,
    principalAmount - insurancePremium - adminFeeAmount,
  );

  return (
    <>
      <div className="sm:col-span-3 space-y-3 rounded-xl border border-border/70 bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
            <input
              type="checkbox"
              checked={includeCompositeInsurance}
              onChange={onToggleIncludeInsurance}
              className="h-4 w-4 accent-primary"
            />
            Include Composite Credit-Life Insurance (Deducted Before Disbursement)
          </label>
          {includeCompositeInsurance && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-[11px]"
              onClick={onToggleInsuranceLock}
            >
              {compulsoryInsuranceLocked
                ? 'Unlock Compulsory Insurance %'
                : 'Lock Compulsory Insurance %'}
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label
              htmlFor="loan-ins-provider"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Credit-Life Underwriter
            </label>
            <Input
              id="loan-ins-provider"
              value={insuranceProvider}
              disabled={!includeCompositeInsurance}
              onChange={(e) => onInsuranceProviderChange(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="loan-ins-rate"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Insurance (%){' '}
              {includeCompositeInsurance && compulsoryInsuranceLocked
                ? '(Locked)'
                : ''}
            </label>
            <Input
              id="loan-ins-rate"
              type="number"
              min={0}
              max={10}
              step="0.1"
              disabled={!includeCompositeInsurance || compulsoryInsuranceLocked}
              value={includeCompositeInsurance ? insuranceRatePercent : 0}
              onChange={(e) => onInsuranceRateChange(Number(e.target.value))}
              className="h-9 font-mono text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="loan-admin-fee"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Admin Fee Markup (%)
            </label>
            <Input
              id="loan-admin-fee"
              type="number"
              min={0}
              max={5}
              step="0.5"
              value={adminFeeMarkupPercent}
              onChange={(e) => onAdminFeeMarkupChange(Number(e.target.value))}
              className="h-9 font-mono text-xs"
            />
            <p className="mt-1 text-[10px] text-muted-foreground">
              {loanFundingSource === 'EXTERNAL'
                ? '1%–2% cooperative pass-on fee'
                : 'Optional internal admin fee'}
            </p>
          </div>
          <div className="rounded-lg border border-border/70 bg-card-subtle/40 p-2.5 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Insurance:</span>
              <span className="font-mono font-semibold">
                {formatCurrency(insurancePremium, currencySymbol, 0)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Admin Fee:</span>
              <span className="font-mono font-semibold">
                {formatCurrency(adminFeeAmount, currencySymbol, 0)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border/60 pt-1 font-bold text-primary">
              <span>Net Payout:</span>
              <span className="font-mono">
                {formatCurrency(netDisbursement, currencySymbol, 0)}
              </span>
            </div>
          </div>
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
