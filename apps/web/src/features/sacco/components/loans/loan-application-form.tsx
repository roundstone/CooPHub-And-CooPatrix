'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import type {
  InternalLoanPolicy,
  KadunaCooperativeMember,
  KadunaLoanRecord,
  LoanFundingSource,
  LoanProductConfig,
} from '@/stores/use-kaduna-demo-store';
import { LoanFundingSourceBar } from './loan-funding-source-bar';
import { LoanRateTenorPurpose } from './loan-rate-tenor-purpose';
import { LoanInsuranceAndGuarantors } from './loan-insurance-guarantors';

interface LoanApplicationFormProps {
  members: KadunaCooperativeMember[];
  loanProducts: LoanProductConfig[];
  internalLoanPolicies: InternalLoanPolicy[];
  externalLoanPolicies?: InternalLoanPolicy[];
  maxLoanToSavingsMultiplier: number;
  currencySymbol: string;
  onApplyForLoan: (payload: {
    memberId: string;
    productName: string;
    purpose: string;
    principalAmountNaira: number;
    annualInterestRatePercent: number;
    tenorMonths: number;
    guarantorOneName: string;
    guarantorTwoName: string;
    loanFundingSource?: LoanFundingSource;
    internalPolicyId?: string;
    internalPolicyName?: string;
    includeCompositeInsurance?: boolean;
    insuranceProvider?: string;
    insuranceRatePercent?: number;
    adminFeeMarkupPercent?: number;
  }) => KadunaLoanRecord;
  onSubmitted: (createdLoanId: string) => void;
}

export function LoanApplicationForm({
  members,
  loanProducts,
  internalLoanPolicies,
  externalLoanPolicies = [],
  maxLoanToSavingsMultiplier,
  currencySymbol,
  onApplyForLoan,
  onSubmitted,
}: LoanApplicationFormProps) {
  const [loanFundingSource, setLoanFundingSource] =
    React.useState<LoanFundingSource>('INTERNAL');
  const productsForSource = React.useMemo(
    () => loanProducts.filter((p) => p.isActive && p.fundingSource === loanFundingSource),
    [loanProducts, loanFundingSource],
  );
  const [selectedProductId, setSelectedProductId] = React.useState<string>(
    () => loanProducts.find((p) => p.isActive && p.fundingSource === 'INTERNAL')?.id ?? loanProducts[0]?.id ?? '',
  );
  const selectedProduct = React.useMemo(
    () => productsForSource.find((p) => p.id === selectedProductId) ?? productsForSource[0],
    [productsForSource, selectedProductId],
  );

  const [applicantMemberId, setApplicantMemberId] = React.useState<string>(
    members[3]?.id ?? members[0]?.id ?? '',
  );
  const [principalAmount, setPrincipalAmount] = React.useState<number>(400000);
  const [annualRate, setAnnualRate] = React.useState<number>(
    () => selectedProduct?.defaultRate ?? 10,
  );
  const [tenorMonths, setTenorMonths] = React.useState<number>(
    () => selectedProduct?.defaultTenor ?? 6,
  );
  const [purpose, setPurpose] = React.useState<string>(
    'Purchase of ginger drying trays and organic fertilizer bags for dry-season harvest',
  );
  const [guarantorOne, setGuarantorOne] = React.useState<string>(
    members[0] ? `${members[0].fullName} (${members[0].memberNumber})` : '',
  );
  const [guarantorTwo, setGuarantorTwo] = React.useState<string>(
    members[2] ? `${members[2].fullName} (${members[2].memberNumber})` : '',
  );
  const [includeCompositeInsurance, setIncludeCompositeInsurance] =
    React.useState(true);
  const [insuranceProvider, setInsuranceProvider] = React.useState(
    'Leadway Assurance Cooperative Credit-Life',
  );
  const [insuranceRatePercent, setInsuranceRatePercent] = React.useState(1.2);
  const [compulsoryInsuranceLocked, setCompulsoryInsuranceLocked] =
    React.useState(true);
  const [adminFeeMarkupPercent, setAdminFeeMarkupPercent] = React.useState(0);

  const selectedApplicant = members.find((m) => m.id === applicantMemberId);
  const maxEligibleAmount =
    (selectedApplicant?.regularSavingsBalanceNaira ?? 0) *
    maxLoanToSavingsMultiplier;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (principalAmount <= 0) {
      toast.error('Enter a valid loan principal amount.');
      return;
    }
    const policyPool =
      loanFundingSource === 'INTERNAL'
        ? internalLoanPolicies
        : externalLoanPolicies;
    const appliedPolicy = selectedProduct?.internalPolicyId
      ? policyPool.find((p) => p.id === selectedProduct.internalPolicyId)
      : undefined;

    const created = onApplyForLoan({
      memberId: applicantMemberId,
      productName: selectedProduct?.name ?? 'Internal Cooperative Member Loan',
      purpose,
      principalAmountNaira: Number(principalAmount),
      annualInterestRatePercent: Number(annualRate),
      tenorMonths: Number(tenorMonths),
      guarantorOneName: guarantorOne,
      guarantorTwoName: guarantorTwo,
      loanFundingSource,
      internalPolicyId: appliedPolicy?.id ?? selectedProduct?.internalPolicyId,
      internalPolicyName:
        appliedPolicy?.name ?? selectedProduct?.internalPolicyName,
      includeCompositeInsurance,
      insuranceProvider,
      insuranceRatePercent,
      adminFeeMarkupPercent,
    });

    toast.success(
      `${loanFundingSource === 'INTERNAL' ? 'Internal' : 'External'} loan application ${created.loanNumber} (${formatCurrency(created.principalAmountNaira, currencySymbol, 0)}) submitted to Credit Committee.`,
    );
    onSubmitted(created.id);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="New Member Loan Application Form"
      className="rounded-2xl border border-primary/30 bg-primary/5 p-6 shadow-2xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            SACCO Loans Intake Desk
          </span>
          <h2 className="text-base font-bold text-foreground">
            Submit Cooperator Loan Application &amp; Guarantor Backing
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={
              loanFundingSource === 'INTERNAL'
                ? 'Internal Fund · No Regulator Consent'
                : 'External / Intervention Fund'
            }
            tone={loanFundingSource === 'INTERNAL' ? 'success' : 'info'}
          />
          <StatusBadge
            label={`Max Eligible (${maxLoanToSavingsMultiplier}× Savings): ${formatCurrency(maxEligibleAmount, currencySymbol, 0)}`}
            tone={principalAmount <= maxEligibleAmount ? 'success' : 'warning'}
          />
        </div>
      </div>

      <LoanFundingSourceBar
        loanFundingSource={loanFundingSource}
        onSourceChange={(nextSource) => {
          setLoanFundingSource(nextSource);
          setAdminFeeMarkupPercent(nextSource === 'EXTERNAL' ? 1 : 0);
          const firstProd = loanProducts.find(
            (p) => p.isActive && p.fundingSource === nextSource,
          );
          if (firstProd) {
            setSelectedProductId(firstProd.id);
            setAnnualRate(firstProd.defaultRate);
            setTenorMonths(firstProd.defaultTenor);
          }
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground">
            Applicant Cooperator *
          </label>
          <Select value={applicantMemberId} onValueChange={setApplicantMemberId}>
            <SelectTrigger aria-label="Applicant Cooperator" className="h-9 bg-card text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {members.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.fullName} ({m.memberNumber})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-foreground">
            Loan Product *
          </label>
          <Select
            value={selectedProduct?.id ?? ''}
            onValueChange={(val) => {
              setSelectedProductId(val);
              const found = productsForSource.find((p) => p.id === val);
              if (found) {
                setAnnualRate(found.defaultRate);
                setTenorMonths(found.defaultTenor);
              }
            }}
          >
            <SelectTrigger aria-label="Loan Product" className="h-9 bg-card text-xs">
              <SelectValue placeholder="Select loan product" />
            </SelectTrigger>
            <SelectContent>
              {productsForSource.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name} ({p.defaultRate}% p.a.
                  {p.internalPolicyName ? ` · ${p.internalPolicyName}` : ''})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label htmlFor="loan-principal" className="mb-1 block text-xs font-semibold text-foreground">
            Principal Requested ({currencySymbol}) *
          </label>
          <Input
            id="loan-principal"
            type="number"
            min={25000}
            value={principalAmount}
            onChange={(e) => setPrincipalAmount(Number(e.target.value))}
            className="h-9 bg-card font-mono text-xs"
            required
          />
        </div>

        <LoanRateTenorPurpose
          annualRate={annualRate}
          tenorMonths={tenorMonths}
          purpose={purpose}
          selectedProduct={selectedProduct}
          onRateChange={setAnnualRate}
          onTenorChange={setTenorMonths}
          onPurposeChange={setPurpose}
        />

        <LoanInsuranceAndGuarantors
          members={members}
          principalAmount={principalAmount}
          loanFundingSource={loanFundingSource}
          currencySymbol={currencySymbol}
          includeCompositeInsurance={includeCompositeInsurance}
          insuranceProvider={insuranceProvider}
          insuranceRatePercent={insuranceRatePercent}
          compulsoryInsuranceLocked={compulsoryInsuranceLocked}
          adminFeeMarkupPercent={adminFeeMarkupPercent}
          guarantorOne={guarantorOne}
          guarantorTwo={guarantorTwo}
          onToggleIncludeInsurance={() => setIncludeCompositeInsurance((p) => !p)}
          onInsuranceProviderChange={setInsuranceProvider}
          onInsuranceRateChange={setInsuranceRatePercent}
          onToggleInsuranceLock={() => setCompulsoryInsuranceLocked((p) => !p)}
          onAdminFeeMarkupChange={setAdminFeeMarkupPercent}
          onGuarantorOneChange={setGuarantorOne}
          onGuarantorTwoChange={setGuarantorTwo}
        />
      </div>
    </form>
  );
}
