'use client';

/**
 * Screen ID: CS-01, CS-03 & CS-05 | Cooperative Setup, Bouquet of Preference Modules & Share Classes
 * Interactive 3-Step Multi-Stage Setup Wizard:
 * - Step 1: Cooperative Classification & Financial Year-End Calendar
 * - Step 2: Bouquet of Preference Operational Modules
 * - Step 3: Share Classes, Member Financial Thresholds & Save Configuration
 * Enforces `<RequirePermission permission="coopatrix.setup.manage">`.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Coins,
  Layers,
  Save,
  Settings2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PageHeader,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  type CooperativeCategory,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import type { CooperativeTypeCode } from '@/types';
import { toast } from 'sonner';

const BOUQUET_MODULES = [
  {
    id: 'Membership & KYC Registry',
    description:
      'Member registration, NIN/BVN verification, next-of-kin, entrance fees, and 360° member dossier.',
    mandatory: true,
  },
  {
    id: 'Share Capital & Entrance Fees',
    description:
      'Ordinary and preference share ledger, par value enforcement, minimum share thresholds, and share certificates.',
    mandatory: true,
  },
  {
    id: 'Compulsory & Target Savings (SACCO)',
    description:
      'Counter cash, bank transfer, and payroll check-off deposits, regular compulsory thrift, and goal-based Target Savings.',
    mandatory: false,
  },
  {
    id: 'Credit Committee & Loan Portfolio',
    description:
      'Member loan applications, guarantor backing, Credit Committee appraisal, disbursement, and amortization schedules.',
    mandatory: false,
  },
  {
    id: 'Year-End Surplus & Dividend Engine',
    description:
      'Automated 25% statutory reserve appropriation, AGM dividend rate calculation, and member payout allocation.',
    mandatory: false,
  },
  {
    id: 'Staff HR & Monthly Payroll',
    description:
      'Cooperative employees directory, salary structure, pension/PAYE deductions, monthly payroll run, and printable Naira payslips.',
    mandatory: false,
  },
  {
    id: 'Financial Statements & CooPHuB Regulatory Returns',
    description:
      'General ledger trial balance, income & expenditure statement, balance sheet, and one-click transmission to CooPHuB.',
    mandatory: true,
  },
  {
    id: 'AGM Notice & Electronic Voting',
    description:
      'Digital AGM notice broadcasting, quorum tracking, member resolution voting, and live tally charts.',
    mandatory: false,
  },
  {
    id: 'Agro-Produce Aggregation & Input Warehouse',
    description:
      'Dry-season farm input distribution, warehouse receipting, and collective produce off-take settlement.',
    mandatory: false,
  },
  {
    id: 'Consumer Mart & POS Operations',
    description:
      'Member commodity store, point-of-sale checkout, and credit purchase deduction against member savings.',
    mandatory: false,
  },
];

const SETUP_WIZARD_STEPS = [
  {
    step: 1 as const,
    title: 'Classification & Fiscal Year',
    subtitle: 'Society sector type and closing month',
  },
  {
    step: 2 as const,
    title: 'Bouquet of Preference',
    subtitle: 'Enable operational ERP modules',
  },
  {
    step: 3 as const,
    title: 'Share Classes & Thresholds',
    subtitle: 'Par values, fees, and save setup',
  },
];

function mapCategoryToTypeCode(
  cat: CooperativeCategory,
): CooperativeTypeCode {
  switch (cat) {
    case 'Thrift, Credit & SACCO':
      return 'SAVINGS_AND_CREDIT';
    case 'Agricultural & Produce Cooperative':
      return 'AGRICULTURAL';
    case 'Dairy & Livestock Cooperative':
      return 'DAIRY';
    case 'Artisans & Crafts Cooperative':
      return 'ARTS_CRAFTS_NATURAL_RESOURCES';
    default:
      return 'MULTIPURPOSE';
  }
}

export function CoopatrixSetupScreen() {
  const {
    activeCountry,
    activeCooperativeName,
    setActiveCooperativeType,
  } = useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    coopatrixSetup,
    updateCoopatrixSetup,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [currentStep, setCurrentStep] = React.useState<1 | 2 | 3>(1);
  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);

  const [cooperativeType, setCooperativeType] =
    React.useState<CooperativeCategory>(coopatrixSetup.cooperativeType);
  const [enabledModules, setEnabledModules] = React.useState<string[]>(
    coopatrixSetup.enabledModules,
  );
  const [ordinaryParValue, setOrdinaryParValue] = React.useState<number>(
    coopatrixSetup.ordinaryShareParValueNaira,
  );
  const [minimumShares, setMinimumShares] = React.useState<number>(
    coopatrixSetup.minimumOrdinaryShares,
  );
  const [preferenceParValue, setPreferenceParValue] = React.useState<number>(
    coopatrixSetup.preferenceShareParValueNaira,
  );
  const [entranceFee, setEntranceFee] = React.useState<number>(
    coopatrixSetup.entranceFeeNaira,
  );
  const [monthlySavings, setMonthlySavings] = React.useState<number>(
    coopatrixSetup.monthlyCompulsorySavingsNaira,
  );
  const [loanMultiplier, setLoanMultiplier] = React.useState<number>(
    coopatrixSetup.maxLoanToSavingsMultiplier,
  );
  const [fiscalMonth, setFiscalMonth] = React.useState<string>(
    coopatrixSetup.fiscalYearEndMonth,
  );

  const minimumShareCapitalPerMember = ordinaryParValue * minimumShares;
  const totalOnboardingCommitment =
    minimumShareCapitalPerMember + entranceFee;

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setCurrentStep(nextStep);
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const toggleModule = (moduleId: string, mandatory: boolean) => {
    if (mandatory) {
      toast.info(`${moduleId} is a core statutory module and remains active.`);
      return;
    }
    setEnabledModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((item) => item !== moduleId)
        : [...prev, moduleId],
    );
  };

  const handleSaveSetup = (e: React.FormEvent) => {
    e.preventDefault();
    updateCoopatrixSetup({
      cooperativeType,
      enabledModules,
      ordinaryShareParValueNaira: Number(ordinaryParValue),
      minimumOrdinaryShares: Number(minimumShares),
      preferenceShareParValueNaira: Number(preferenceParValue),
      entranceFeeNaira: Number(entranceFee),
      monthlyCompulsorySavingsNaira: Number(monthlySavings),
      maxLoanToSavingsMultiplier: Number(loanMultiplier),
      fiscalYearEndMonth: fiscalMonth,
    });
    setActiveCooperativeType(mapCategoryToTypeCode(cooperativeType));
    toast.success(
      `Saved Coopatrix ERP configuration and Share Classes for ${activeCoop?.name ?? activeCooperativeName}.`,
    );
  };

  return (
    <RequirePermission permission="coopatrix.setup.manage">
      <div className="space-y-6" data-screen-id="CS-03">
        <PageHeader
          screenId="CS-03"
          title="Cooperative ERP Setup, Bouquet Modules & Share Classes"
          description="Configure your cooperative society type, enable operational modules in your Bouquet of Preference, and define statutory share par values, minimum shareholdings, and entrance fees."
          statusLabel={`Step ${currentStep} of 3 · ${enabledModules.length} Modules`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/setup/branches">
                  Branches &amp; Maker-Checker
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/membership">
                  <Users className="me-1.5 h-4 w-4 text-primary" />
                  Proceed to Membership Registry →
                </Link>
              </Button>
            </div>
          }
        />

        {/* Cooperative Identity Banner */}
        <section
          aria-label="Active Cooperative Identity"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-foreground">
                    {activeCoop?.name ?? activeCooperativeName}
                  </h2>
                  <StatusBadge
                    label={`Cert: ${activeCoop?.certificateControlNumber ?? 'CERT-NG-KD-2026-00142'}`}
                    tone="success"
                  />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Jurisdiction: {activeCoop?.stateName} · {activeCoop?.lgaName} ·{' '}
                  {activeCoop?.wardName} · Reg No:{' '}
                  <span className="font-mono font-semibold text-foreground">
                    {activeCoop?.registrationNumber}
                  </span>
                </p>
              </div>
            </div>

            <div className="text-start sm:text-end text-xs text-muted-foreground">
              <p>
                Last Configured:{' '}
                <span className="font-mono font-medium text-foreground">
                  {formatDisplayDate(
                    coopatrixSetup.lastConfiguredAt,
                    'dd MMM yyyy · HH:mm',
                  )}
                </span>
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Linked to CooPHuB Regulator Registry
              </p>
            </div>
          </div>
        </section>

        {/* 3-Step Interactive Progress Stepper */}
        <nav
          aria-label="Cooperative Setup Wizard Steps"
          className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
        >
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SETUP_WIZARD_STEPS.map((item) => {
              const isActive = currentStep === item.step;
              const isDone = currentStep > item.step;
              return (
                <li key={item.step}>
                  <button
                    type="button"
                    onClick={() => goToStep(item.step)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-start transition-all ${
                      isActive
                        ? 'border-primary bg-primary/[0.06] shadow-2xs'
                        : isDone
                          ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500/60'
                          : 'border-border bg-card-subtle/40 hover:border-primary/40'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" /> : item.step}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-foreground">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <form
          onSubmit={handleSaveSetup}
          aria-label="Coopatrix Cooperative Setup Form"
          className="space-y-6"
        >
          {/* STEP 1: Cooperative Classification & Fiscal Year */}
          {currentStep === 1 && (
            <section
              aria-labelledby="setup-step-1-heading"
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                    Step 1 of 3 · Cooperative Classification
                  </span>
                  <h3
                    id="setup-step-1-heading"
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
                  >
                    Select Primary Cooperative Sector &amp; Financial Year-End
                  </h3>
                </div>
                <Building2 className="h-5 w-5 text-primary" />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Primary Cooperative Classification *
                  </label>
                  <Select
                    value={cooperativeType}
                    onValueChange={(val) =>
                      setCooperativeType(val as CooperativeCategory)
                    }
                  >
                    <SelectTrigger
                      aria-label="Primary Cooperative Classification"
                      className="h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Multipurpose Cooperative">
                        Multipurpose Cooperative (Bouquet of Preference)
                      </SelectItem>
                      <SelectItem value="Thrift, Credit & SACCO">
                        Thrift, Credit &amp; SACCO
                      </SelectItem>
                      <SelectItem value="Agricultural & Produce Cooperative">
                        Agricultural &amp; Produce Cooperative
                      </SelectItem>
                      <SelectItem value="Dairy & Livestock Cooperative">
                        Dairy &amp; Livestock Cooperative
                      </SelectItem>
                      <SelectItem value="Women & Youth Enterprise Cooperative">
                        Women &amp; Youth Enterprise Cooperative
                      </SelectItem>
                      <SelectItem value="Artisans & Crafts Cooperative">
                        Artisans &amp; Crafts Cooperative
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Multipurpose societies can combine modules across multiple sectors in Step 2.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Financial Year-End Closing Month *
                  </label>
                  <Select
                    value={fiscalMonth}
                    onValueChange={(val) => setFiscalMonth(val)}
                  >
                    <SelectTrigger
                      aria-label="Financial Year-End Month"
                      className="h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="October">
                        31 October (Harvest Fiscal Year)
                      </SelectItem>
                      <SelectItem value="December">
                        31 December (Calendar Fiscal Year)
                      </SelectItem>
                      <SelectItem value="March">
                        31 March (Public Service Fiscal Year)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Determines Annual Return deadlines on CooPHuB and Year-End Dividend schedules.
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-border/70 pt-4">
                <Button type="button" onClick={() => goToStep(2)}>
                  Next: Bouquet of Preference Modules
                  <ArrowRight className="ms-1.5 h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {/* STEP 2: Bouquet of Preference Operational Modules */}
          {currentStep === 2 && (
            <section
              aria-labelledby="setup-step-2-heading"
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                    Step 2 of 3 · Bouquet of Preference
                  </span>
                  <h3
                    id="setup-step-2-heading"
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
                  >
                    Enable Operational Modules ({enabledModules.length} of{' '}
                    {BOUQUET_MODULES.length} Active)
                  </h3>
                </div>
                <Layers className="h-5 w-5 text-primary" />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BOUQUET_MODULES.map((mod) => {
                  const isEnabled = enabledModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => toggleModule(mod.id, mod.mandatory)}
                      className={`flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-start transition-all ${
                        isEnabled
                          ? 'border-primary bg-primary/6 shadow-2xs'
                          : 'border-border/80 bg-card-subtle/30 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-foreground">
                          {mod.id}
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs ${
                            isEnabled
                              ? 'bg-primary text-primary-foreground'
                              : 'border border-border bg-card text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
                        {mod.description}
                      </p>
                      {mod.mandatory && (
                        <span className="mt-2 inline-block text-[10px] font-semibold text-primary">
                          Core Statutory Module
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => goToStep(1)}
                >
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Previous: Classification
                </Button>
                <Button type="button" onClick={() => goToStep(3)}>
                  Next: Share Classes &amp; Thresholds
                  <ArrowRight className="ms-1.5 h-4 w-4" />
                </Button>
              </div>
            </section>
          )}

          {/* STEP 3: Share Classes, Financial Thresholds & Save */}
          {currentStep === 3 && (
            <section
              aria-labelledby="setup-step-3-heading"
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                    Step 3 of 3 · Share Capital &amp; Onboarding Rules
                  </span>
                  <h3
                    id="setup-step-3-heading"
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
                  >
                    Share Classes, Member Financial Thresholds &amp; Confirm
                  </h3>
                </div>
                <Coins className="h-5 w-5 text-primary" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor="ordinary-par-value"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Ordinary Share Par Value ({activeCountry.currencySymbol}) *
                  </label>
                  <Input
                    id="ordinary-par-value"
                    type="number"
                    value={ordinaryParValue}
                    onChange={(e) =>
                      setOrdinaryParValue(Number(e.target.value))
                    }
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="minimum-shares"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Minimum Ordinary Shares / Member *
                  </label>
                  <Input
                    id="minimum-shares"
                    type="number"
                    value={minimumShares}
                    onChange={(e) => setMinimumShares(Number(e.target.value))}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preference-par-value"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Preference Share Par Value ({activeCountry.currencySymbol})
                  </label>
                  <Input
                    id="preference-par-value"
                    type="number"
                    value={preferenceParValue}
                    onChange={(e) =>
                      setPreferenceParValue(Number(e.target.value))
                    }
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="entrance-fee"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Non-Refundable Entrance Fee ({activeCountry.currencySymbol}) *
                  </label>
                  <Input
                    id="entrance-fee"
                    type="number"
                    value={entranceFee}
                    onChange={(e) => setEntranceFee(Number(e.target.value))}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="monthly-savings"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Min Monthly Compulsory Savings ({activeCountry.currencySymbol})
                  </label>
                  <Input
                    id="monthly-savings"
                    type="number"
                    value={monthlySavings}
                    onChange={(e) => setMonthlySavings(Number(e.target.value))}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="loan-multiplier"
                    className="mb-1.5 block text-xs font-semibold text-foreground"
                  >
                    Max Loan-to-Savings Multiplier (×)
                  </label>
                  <Input
                    id="loan-multiplier"
                    type="number"
                    value={loanMultiplier}
                    onChange={(e) => setLoanMultiplier(Number(e.target.value))}
                    className="h-10 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Computed New Member Onboarding Requirement Card */}
              <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <Settings2 className="h-4 w-4 text-primary" />
                  Configuration Summary &amp; Computed Onboarding Requirement
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Classification: <strong className="text-foreground">{cooperativeType}</strong> · Fiscal Year-End:{' '}
                  <strong className="text-foreground">{fiscalMonth}</strong> · Active Modules:{' '}
                  <strong className="text-foreground">{enabledModules.length}</strong>
                </p>
                <div className="divide-y divide-border/70">
                  <div className="flex justify-between py-1.5">
                    <span className="text-muted-foreground">
                      Min Share Capital ({minimumShares} shares ×{' '}
                      {formatCurrency(
                        ordinaryParValue,
                        activeCountry.currencySymbol,
                        0,
                      )}
                      )
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {formatCurrency(
                        minimumShareCapitalPerMember,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-muted-foreground">
                      Statutory Entrance &amp; Passbook Fee
                    </span>
                    <span className="font-mono font-semibold text-foreground">
                      {formatCurrency(
                        entranceFee,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="font-semibold text-foreground">
                      Total Initial Payment Required to Join
                    </span>
                    <span className="font-mono text-sm font-bold text-primary">
                      {formatCurrency(
                        totalOnboardingCommitment,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => goToStep(2)}
                >
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Previous: Bouquet Modules
                </Button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button asChild variant="outline">
                    <Link href="/coopatrix/membership">
                      <CheckCircle2 className="me-1.5 h-4 w-4 text-primary" />
                      Onboard Members →
                    </Link>
                  </Button>
                  <Button type="submit">
                    <Save className="me-1.5 h-4 w-4" />
                    Save Cooperative Setup &amp; Share Classes
                  </Button>
                </div>
              </div>
            </section>
          )}
        </form>
      </div>
    </RequirePermission>
  );
}
