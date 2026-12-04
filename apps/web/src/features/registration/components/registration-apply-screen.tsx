'use client';

/**
 * Screen ID: RG-01 & RG-04 | Cooperative Registration Application & Statutory Document Upload Wizard
 * Interactive 3-Step Registration Filing Wizard:
 * - Step 1: Proposed Name Clearance, Cooperative Category, and LGA & Ward Office Location
 * - Step 2: Founding Members Threshold Check (≥ 10 members), Pre-Registration Meetings (≥ 3), Share Capital & Trustees
 * - Step 3: Statutory Document Attachments (Proposed Bye-Laws, Promoter Meeting Minutes, Feasibility Plan, Bank Deposit Certificate) & Submission
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  Send,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DuplicateWarningBanner,
  PageHeader,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import {
  SEED_AREA_OFFICES,
  SEED_STATES_OR_REGIONS,
  getLevel3UnitsForLevel2,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type CooperativeCategory,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { INITIAL_BANKS_DIRECTORY } from '@/features/shared-admin/mocks/reference-config.mock';
import type { DuplicateMatchCandidate } from '@/types';
import {
  type RegistrationApplicationFormValues,
  registrationApplicationSchema,
} from '../schemas/registration.schema';
import { toast } from 'sonner';

const APPLICATION_STEPS = [
  {
    step: 1,
    title: 'Name & Jurisdiction',
    subtitle: 'Proposed name clearance & LGA/Ward',
  },
  {
    step: 2,
    title: 'Members, Capital & Trustees',
    subtitle: 'Statutory thresholds & executive officers',
  },
  {
    step: 3,
    title: 'Statutory Documents & Filing',
    subtitle: 'Bye-laws, meeting minutes & attestation',
  },
] as const;

export function RegistrationApplyScreen() {
  const router = useRouter();
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives, addOrUpdateEnumeratedCooperative } =
    useKadunaDemoStore();

  const [currentStep, setCurrentStep] = React.useState<1 | 2 | 3>(1);
  const [dismissedDuplicate, setDismissedDuplicate] = React.useState(false);
  const [uploadedFileNames, setUploadedFileNames] = React.useState<{
    byelaws: string;
    minutes: string;
    feasibility: string;
    bankCert: string;
  }>({
    byelaws: 'Signed_Proposed_Cooperative_ByeLaws_2026.pdf',
    minutes: 'Promoter_3_PreRegistration_Meetings_Minutes.pdf',
    feasibility: 'Three_Year_Cooperative_Feasibility_&_Budget.pdf',
    bankCert: 'FirstBank_Share_Capital_Deposit_Confirmation.pdf',
  });

  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);

  const kadunaLgas = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter((n) =>
        activeStateId
          ? n.stateId === activeStateId
          : n.countryId === activeCountry.id,
      ),
    [activeCountry.id, activeStateId],
  );

  const nigerianBanks = React.useMemo(() => {
    const byCountry = INITIAL_BANKS_DIRECTORY.filter(
      (b) => b.countryId === activeCountry.id,
    );
    return byCountry.length > 0 ? byCountry : INITIAL_BANKS_DIRECTORY;
  }, [activeCountry.id]);

  const form = useForm<RegistrationApplicationFormValues>({
    resolver: zodResolver(registrationApplicationSchema),
    defaultValues: {
      proposedName:
        'Gabasawa Modern Irrigation & Grain Marketing Cooperative Society Ltd',
      alternateName:
        'Unguwan Sarki Agro-Allied & Multipurpose Cooperative Society Ltd',
      cooperativeType: 'Agricultural & Produce Cooperative',
      lgaId: 'NG-KD-NORTH',
      wardId: 'WRD-KDN-03',
      registeredAddress:
        'No. 14 Independence Way, Gabasawa / Unguwan Sarki, Kaduna North',
      foundingMaleMembers: 42,
      foundingFemaleMembers: 54,
      preRegistrationMeetingsHeld: 3,
      ordinaryShareParValueNaira: 1000,
      subscribedShareCapitalNaira: 9600000,
      primaryBankName: 'First Bank of Nigeria Limited',
      accountNumber: '2041982301',
      presidentName: 'Alhaji Sanusi Abdulkadir',
      presidentPhone: '+234 803 550 1928',
      presidentNin: '49182736451',
      presidentTenureStart: '2024-07-01',
      presidentTenureEnd: '2027-06-30',
      secretaryName: 'Hajiya Maryam Usman',
      secretaryPhone: '+234 806 312 8841',
      secretaryTenureStart: '2024-07-01',
      secretaryTenureEnd: '2027-06-30',
      treasurerName: 'Mr.Bitrus Danjuma',
      treasurerPhone: '+234 802 664 1190',
      treasurerTenureStart: '2024-07-01',
      treasurerTenureEnd: '2027-06-30',
      byelawsAttached: true,
      promoterMinutesAttached: true,
      feasibilityPlanAttached: true,
      treasuryBankCertificateAttached: true,
    },
  });

  const watchedName = form.watch('proposedName');
  const watchedLgaId = form.watch('lgaId');
  const watchedWardId = form.watch('wardId');
  const watchedMale = Number(form.watch('foundingMaleMembers') || 0);
  const watchedFemale = Number(form.watch('foundingFemaleMembers') || 0);
  const totalFoundingMembers = watchedMale + watchedFemale;
  const minRequiredMembers =
    activeCountry.defaultThresholds.minFoundingMembersPrimary;

  const wardsForSelectedLga = React.useMemo(
    () => getLevel3UnitsForLevel2(watchedLgaId),
    [watchedLgaId],
  );

  React.useEffect(() => {
    if (kadunaLgas.length === 0) return;
    if (!kadunaLgas.some((l) => l.id === watchedLgaId)) {
      const nextLga = kadunaLgas[0];
      form.setValue('lgaId', nextLga.id, { shouldValidate: true });
      const firstLevel3 = getLevel3UnitsForLevel2(nextLga.id)[0];
      if (firstLevel3) {
        form.setValue('wardId', firstLevel3.id, { shouldValidate: true });
      }
    }
  }, [form, kadunaLgas, watchedLgaId]);

  const duplicateCandidates = React.useMemo<DuplicateMatchCandidate[]>(() => {
    if (dismissedDuplicate || !watchedName || watchedName.trim().length < 6) {
      return [];
    }
    const q = watchedName.toLowerCase().trim();
    return cooperatives
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          q.includes(c.name.toLowerCase().slice(0, 14)),
      )
      .map((match) => ({
        recordId: match.id,
        recordNumber: match.registrationNumber,
        primaryName: match.name,
        locationLabel: `${match.lgaName} · ${match.wardName}`,
        statusLabel: match.registrationStage,
        matchedFields: [
          {
            fieldLabel: 'Proposed Cooperative Name',
            incomingValue: watchedName,
            existingValue: match.name,
            similarityPercent: 95,
          },
          {
            fieldLabel: 'LGA & Ward Jurisdiction',
            incomingValue: `${watchedLgaId} / ${watchedWardId}`,
            existingValue: `${match.lgaName} / ${match.wardName}`,
            similarityPercent: 100,
          },
        ],
      }));
  }, [
    cooperatives,
    dismissedDuplicate,
    watchedName,
    watchedLgaId,
    watchedWardId,
  ]);

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setCurrentStep(nextStep);
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const onSubmit = (values: RegistrationApplicationFormValues) => {
    if (totalFoundingMembers < minRequiredMembers) {
      toast.error(
        `A primary cooperative requires at least ${minRequiredMembers} founding members.`,
      );
      return;
    }

    const selectedLga = kadunaLgas.find((l) => l.id === values.lgaId);
    const selectedWard = wardsForSelectedLga.find(
      (w) => w.id === values.wardId,
    );

    const created = addOrUpdateEnumeratedCooperative({
      registrationNumber: '',
      certificateControlNumber: '',
      name: values.proposedName,
      cooperativeType: values.cooperativeType as CooperativeCategory,
      stateId:
        activeStateId ?? selectedLga?.stateId ?? 'NG-KD',
      stateName:
        SEED_STATES_OR_REGIONS.find(
          (s) => s.id === (activeStateId ?? selectedLga?.stateId),
        )?.name ?? activeCountry.name,
      lgaId: values.lgaId,
      lgaName: selectedLga?.name ?? values.lgaId,
      wardId: values.wardId,
      wardName: selectedWard?.name ?? values.wardId,
      physicalAddress: values.registeredAddress,
      gpsLatitude: '10.5419° N',
      gpsLongitude: '7.4472° E',
      foundedYear: 2026,
      maleMembers: values.foundingMaleMembers,
      femaleMembers: values.foundingFemaleMembers,
      youthMembers: Math.round(totalFoundingMembers * 0.35),
      shareCapitalNaira: values.subscribedShareCapitalNaira,
      totalSavingsNaira: Math.round(values.subscribedShareCapitalNaira * 1.4),
      activeLoanPortfolioNaira: 0,
      annualTurnoverNaira: 0,
      primaryBankName: values.primaryBankName,
      accountNumberMasked: values.accountNumber,
      captureChannel: 'Self-Service Portal',
      enumeratedByOfficer: `${values.presidentName} (Applicant Promoter Filing)`,
      enumeratedAt: new Date().toISOString(),
      enumerationStatus: 'Enumerated & Verified',
      registrationStage: 'Submitted — Pending Area Officer Review',
      executiveTenureExpiry: [
        values.presidentTenureEnd,
        values.secretaryTenureEnd,
        values.treasurerTenureEnd,
      ]
        .filter(Boolean)
        .sort()[0],
      trustees: [
        {
          id: `TR-REG-${Date.now()}-1`,
          fullName: values.presidentName,
          role: 'President',
          phone: values.presidentPhone,
          gender: 'Male',
          nationalIdNumber: values.presidentNin,
          tenureStartDate: values.presidentTenureStart,
          tenureEndDate: values.presidentTenureEnd,
        },
        {
          id: `TR-REG-${Date.now()}-2`,
          fullName: values.secretaryName,
          role: 'General Secretary',
          phone: values.secretaryPhone,
          gender: 'Female',
          nationalIdNumber: '58192038471',
          tenureStartDate: values.secretaryTenureStart,
          tenureEndDate: values.secretaryTenureEnd,
        },
        {
          id: `TR-REG-${Date.now()}-3`,
          fullName: values.treasurerName,
          role: 'Treasurer',
          phone: values.treasurerPhone,
          gender: 'Male',
          nationalIdNumber: '61920384756',
          tenureStartDate: values.treasurerTenureStart,
          tenureEndDate: values.treasurerTenureEnd,
        },
      ],
    });

    toast.success(
      `Registration application submitted for ${created.name} (${created.registrationNumber}). Routed to ${created.lgaName} Area Officer.`,
    );
    router.push('/coophub/registration');
  };

  return (
    <RequirePermission anyPermissions={['registration.apply', 'enumeration.entry']}>
    <div className="space-y-6" data-screen-id="RG-04">
      <PageHeader
        screenId="RG-04"
        title="Cooperative Registration Application & Document Filing"
        description="Complete statutory name clearance, founding member threshold verification, and document upload for review by the LGA Cooperative Area Officer and State Director."
        statusLabel={`Step ${currentStep} of 3`}
        statusTone="info"
        actions={
          <Button asChild variant="ghost" size="sm">
            <Link href="/coophub/registration">
              <ArrowLeft className="me-1.5 h-4 w-4" />
              Back to Registration Queue
            </Link>
          </Button>
        }
      />

      {/* Real-time Duplicate Name Detection */}
      <DuplicateWarningBanner
        candidates={duplicateCandidates}
        onConfirmDistinct={() => setDismissedDuplicate(true)}
      />

      {/* Multi-Step Progress Navigation */}
      <nav
        aria-label="Registration application steps"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {APPLICATION_STEPS.map((item) => {
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;
            return (
              <li
                key={item.step}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <button
                  type="button"
                  onClick={() => goToStep(item.step)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-start transition-all ${
                    isCurrent
                      ? 'border-primary bg-primary/8 shadow-2xs'
                      : isCompleted
                        ? 'border-emerald-500/35 bg-emerald-500/6 hover:bg-emerald-500/10'
                        : 'border-border/80 bg-card-subtle/40 hover:bg-card-subtle'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      isCurrent
                        ? 'bg-primary text-primary-foreground'
                        : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.step}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">
                      Step {item.step}: {item.title}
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
        onSubmit={form.handleSubmit(onSubmit)}
        aria-label="Cooperative Registration Application Form"
      >
        {/* STEP 1: Name Clearance & Jurisdiction */}
        {currentStep === 1 && (
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
            <div className="border-b border-border/70 pb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Step 1 of 3 · Name Reservation & Area Office Jurisdiction
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
              >
                Proposed Cooperative Name & Registered Address
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="proposed-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  1st Choice Proposed Cooperative Legal Name *
                </label>
                <Input
                  id="proposed-name"
                  {...form.register('proposedName')}
                  className="h-10 text-xs"
                />
                {form.formState.errors.proposedName && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.proposedName.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="alternate-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  2nd Choice Reserve Name (For Statutory Name Clearance) *
                </label>
                <Input
                  id="alternate-name"
                  {...form.register('alternateName')}
                  className="h-10 text-xs"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Cooperative Sector / Category *
                </label>
                <Select
                  value={form.watch('cooperativeType')}
                  onValueChange={(val) =>
                    form.setValue(
                      'cooperativeType',
                      val as RegistrationApplicationFormValues['cooperativeType'],
                      { shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger
                    aria-label="Cooperative Category"
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Multipurpose Cooperative">
                      Multipurpose Cooperative
                    </SelectItem>
                    <SelectItem value="Agricultural & Produce Cooperative">
                      Agricultural & Produce Cooperative
                    </SelectItem>
                    <SelectItem value="Thrift, Credit & SACCO">
                      Thrift, Credit & SACCO
                    </SelectItem>
                    <SelectItem value="Dairy & Livestock Cooperative">
                      Dairy & Livestock Cooperative
                    </SelectItem>
                    <SelectItem value="Women & Youth Enterprise Cooperative">
                      Women & Youth Enterprise Cooperative
                    </SelectItem>
                    <SelectItem value="Artisans & Crafts Cooperative">
                      Artisans & Crafts Cooperative
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  {activeCountry.addressLabels.level2} *
                </label>
                <Select
                  value={watchedLgaId}
                  onValueChange={(val) => {
                    form.setValue('lgaId', val, { shouldValidate: true });
                    const firstWard = getLevel3UnitsForLevel2(val)[0];
                    if (firstWard) {
                      form.setValue('wardId', firstWard.id, {
                        shouldValidate: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger
                    aria-label={activeCountry.addressLabels.level2}
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {kadunaLgas.map((lga) => (
                      <SelectItem key={lga.id} value={lga.id}>
                        {lga.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  {activeCountry.addressLabels.level3} *
                </label>
                <Select
                  value={watchedWardId}
                  onValueChange={(val) =>
                    form.setValue('wardId', val, { shouldValidate: true })
                  }
                >
                  <SelectTrigger
                    aria-label={activeCountry.addressLabels.level3}
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {wardsForSelectedLga.map((ward) => (
                      <SelectItem key={ward.id} value={ward.id}>
                        {ward.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="registered-address"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Registered Secretariat / Meeting Address *
                </label>
                <Input
                  id="registered-address"
                  {...form.register('registeredAddress')}
                  className="h-10 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-border/70 pt-4">
              <Button
                type="button"
                onClick={() => goToStep(2)}
                enterKeyHint="next"
              >
                Continue to Members & Share Capital
                <ArrowRight className="ms-1.5 h-4 w-4" />
              </Button>
            </div>
          </fieldset>
        )}

        {/* STEP 2: Founding Members, Share Capital & Trustees */}
        {currentStep === 2 && (
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  Step 2 of 3 · Statutory Thresholds & Trustees
                </span>
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
                >
                  Founding Cooperators, Share Capital & Principal Officers
                </h2>
              </div>
              <StatusBadge
                label={`Total Founding Members: ${totalFoundingMembers} (Statutory Minimum: ${minRequiredMembers})`}
                tone={
                  totalFoundingMembers >= minRequiredMembers
                    ? 'success'
                    : 'danger'
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="founding-male"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Founding Male Members *
                </label>
                <Input
                  id="founding-male"
                  type="number"
                  value={form.watch('foundingMaleMembers') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'foundingMaleMembers',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="founding-female"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Founding Female Members *
                </label>
                <Input
                  id="founding-female"
                  type="number"
                  value={form.watch('foundingFemaleMembers') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'foundingFemaleMembers',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="promoter-meetings"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Pre-Registration Promoter Meetings Held *
                </label>
                <Input
                  id="promoter-meetings"
                  type="number"
                  value={form.watch('preRegistrationMeetingsHeld') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'preRegistrationMeetingsHeld',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="share-par-value"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Ordinary Share Par Value ({activeCountry.currencySymbol}) *
                </label>
                <Input
                  id="share-par-value"
                  type="number"
                  value={form.watch('ordinaryShareParValueNaira') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'ordinaryShareParValueNaira',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="subscribed-capital"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Subscribed Share Capital ({activeCountry.currencySymbol}) *
                </label>
                <Input
                  id="subscribed-capital"
                  type="number"
                  value={form.watch('subscribedShareCapitalNaira') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'subscribedShareCapitalNaira',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Primary Settlement Bank *
                </label>
                <Select
                  value={form.watch('primaryBankName')}
                  onValueChange={(val) =>
                    form.setValue('primaryBankName', val, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger
                    aria-label="Primary Settlement Bank"
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {nigerianBanks.map((bank) => (
                      <SelectItem key={bank.id} value={bank.name}>
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="reg-account-number"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  10-Digit NUBAN Account Number *
                </label>
                <Input
                  id="reg-account-number"
                  {...form.register('accountNumber')}
                  maxLength={10}
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-president-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President Full Name *
                </label>
                <Input
                  id="reg-president-name"
                  {...form.register('presidentName')}
                  className="h-10 text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-president-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President Mobile Phone *
                </label>
                <Input
                  id="reg-president-phone"
                  {...form.register('presidentPhone')}
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-president-nin"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President 11-Digit NIN *
                </label>
                <Input
                  id="reg-president-nin"
                  {...form.register('presidentNin')}
                  maxLength={11}
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-secretary-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  General Secretary Full Name *
                </label>
                <Input
                  id="reg-secretary-name"
                  {...form.register('secretaryName')}
                  className="h-10 text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-treasurer-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Treasurer Full Name *
                </label>
                <Input
                  id="reg-treasurer-name"
                  {...form.register('treasurerName')}
                  className="h-10 text-xs"
                />
              </div>
            </div>

            <div className="border-t border-border/70 pt-4">
              <p className="mb-3 text-xs font-semibold text-foreground">
                Executive Tenure Period (Office Entry &amp; Exit Dates)
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    President Tenure
                  </p>
                  <div>
                    <label
                      htmlFor="reg-president-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Came In (Start Date) *
                    </label>
                    <DatePicker
                      id="reg-president-tenure-start"
                      value={form.watch('presidentTenureStart')}
                      onChange={(iso) =>
                        form.setValue('presidentTenureStart', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-president-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Goes Out (End Date) *
                    </label>
                    <DatePicker
                      id="reg-president-tenure-end"
                      value={form.watch('presidentTenureEnd')}
                      onChange={(iso) =>
                        form.setValue('presidentTenureEnd', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    General Secretary Tenure
                  </p>
                  <div>
                    <label
                      htmlFor="reg-secretary-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Came In (Start Date) *
                    </label>
                    <DatePicker
                      id="reg-secretary-tenure-start"
                      value={form.watch('secretaryTenureStart')}
                      onChange={(iso) =>
                        form.setValue('secretaryTenureStart', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-secretary-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Goes Out (End Date) *
                    </label>
                    <DatePicker
                      id="reg-secretary-tenure-end"
                      value={form.watch('secretaryTenureEnd')}
                      onChange={(iso) =>
                        form.setValue('secretaryTenureEnd', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Treasurer Tenure
                  </p>
                  <div>
                    <label
                      htmlFor="reg-treasurer-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Came In (Start Date) *
                    </label>
                    <DatePicker
                      id="reg-treasurer-tenure-start"
                      value={form.watch('treasurerTenureStart')}
                      onChange={(iso) =>
                        form.setValue('treasurerTenureStart', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reg-treasurer-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Goes Out (End Date) *
                    </label>
                    <DatePicker
                      id="reg-treasurer-tenure-end"
                      value={form.watch('treasurerTenureEnd')}
                      onChange={(iso) =>
                        form.setValue('treasurerTenureEnd', iso, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/70 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(1)}
                enterKeyHint="previous"
              >
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Previous: Name & Jurisdiction
              </Button>
              <Button
                type="button"
                onClick={() => goToStep(3)}
                enterKeyHint="next"
              >
                Continue to Statutory Documents
                <ArrowRight className="ms-1.5 h-4 w-4" />
              </Button>
            </div>
          </fieldset>
        )}

        {/* STEP 3: Statutory Documents & Final Submission */}
        {currentStep === 3 && (
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
            <div className="border-b border-border/70 pb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Step 3 of 3 · Statutory Attachments & Promoter Attestation
              </span>
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
              >
                Upload Statutory Registration Documents & Submit to Area Officer
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  key: 'byelaws' as const,
                  title: '1. Proposed Cooperative Society Bye-Laws (Signed PDF)',
                  desc: 'Two copies signed by at least 10 founding promoters',
                },
                {
                  key: 'minutes' as const,
                  title: '2. Minutes of 3 Pre-Registration Promoter Meetings',
                  desc: 'Including attendance sheets and election of provisional officers',
                },
                {
                  key: 'feasibility' as const,
                  title: '3. Economic Feasibility Study & 3-Year Budget',
                  desc: 'Projected income, surplus appropriation, and operational plan',
                },
                {
                  key: 'bankCert' as const,
                  title: '4. Bank Share Capital Deposit Confirmation',
                  desc: `Evidence of ${formatCurrency(form.watch('subscribedShareCapitalNaira'), activeCountry.currencySymbol, 0)} deposited in ${form.watch('primaryBankName')}`,
                },
              ].map((doc) => (
                <label
                  key={doc.key}
                  className="flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card-subtle/40 p-4 transition-colors hover:border-primary/50 hover:bg-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          {doc.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {doc.desc}
                        </p>
                      </div>
                    </div>
                    <StatusBadge label="Attached" tone="success" />
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-lg border border-border/70 bg-card px-3 py-2 text-xs">
                    <span className="truncate font-mono text-[11px] text-primary">
                      {uploadedFileNames[doc.key]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                      <UploadCloud className="h-3.5 w-3.5" />
                      Replace
                    </span>
                  </div>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadedFileNames((prev) => ({
                          ...prev,
                          [doc.key]: file.name,
                        }));
                        toast.success(`Attached ${file.name}`);
                      }
                    }}
                  />
                </label>
              ))}
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-xs">
              <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Automated Statutory Routing Summary
              </div>
              <p className="mt-1 text-muted-foreground leading-relaxed">
                Upon submission, this application for{' '}
                <strong className="text-foreground">
                  {form.watch('proposedName')}
                </strong>{' '}
                will be queued immediately at the{' '}
                <strong className="text-foreground">
                  {
                    kadunaLgas.find((l) => l.id === watchedLgaId)
                      ?.areaOfficeName ?? 'Kaduna Area Cooperative Office'
                  }
                </strong>{' '}
                for Area Officer endorsement and State Director approval.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(2)}
                enterKeyHint="previous"
              >
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Previous: Members & Capital
              </Button>
              <Button type="submit">
                <Send className="me-1.5 h-4 w-4" />
                Submit Application for Regulatory Review
              </Button>
            </div>
          </fieldset>
        )}
      </form>
    </div>
    </RequirePermission>
  );
}
