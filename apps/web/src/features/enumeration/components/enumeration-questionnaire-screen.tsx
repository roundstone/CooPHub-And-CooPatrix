'use client';

/**
 * Screen ID: EN-04 | Area Officer Field Enumeration Questionnaire Capture
 * Kaduna 5 December 2026 Regulator Demo Feature #2 (Screen 2 of 3):
 * - Captures Kaduna LGA, Ward, Physical Address, and Live GPS Coordinates Fix
 * - Male, Female & Youth member breakdown with automatic total computation
 * - Share capital, mobilized savings, active loan portfolio, and primary settlement bank in Naira (₦)
 * - Real-time Duplicate Warning Banner when cooperative name matches an existing Kaduna society
 * - One-click "Fill Demo Cooperative (Zazzau Sunrise)" and "Fill New Kaduna Cooperative" helpers for live presentation speed
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  CheckCircle2,
  LocateFixed,
  MapPin,
  RotateCcw,
  Save,
  Users,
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
  type EnumerationQuestionnaireFormValues,
  enumerationQuestionnaireSchema,
} from '../schemas/enumeration.schema';
import { toast } from 'sonner';

const GPS_PRESETS_BY_LGA: Record<
  string,
  { lat: string; lng: string; landmark: string }
> = {
  'NG-KD-NORTH': {
    lat: '10.5264° N',
    lng: '7.4388° E',
    landmark: 'Plot 18 Tafawa Balewa Way, Unguwan Rimi GRA, Kaduna North',
  },
  'NG-KD-SOUTH': {
    lat: '10.4718° N',
    lng: '7.4310° E',
    landmark: 'No. 12 Chalawa Crescent, Barnawa Phase II, Kaduna South',
  },
  'NG-KD-CHIKUN': {
    lat: '10.4385° N',
    lng: '7.4562° E',
    landmark: '44 Kachia Road, Sabon Tasha, Chikun LGA',
  },
  'NG-KD-ZARIA': {
    lat: '11.0855° N',
    lng: '7.7199° E',
    landmark: '15 Kofar Doka Hospital Road, Tudun Wada, Zaria',
  },
  'NG-KD-SABON': {
    lat: '11.1582° N',
    lng: '7.6481° E',
    landmark: 'Km 3 Sokoto Road, Opposite IAR Gate, Samaru',
  },
  'NG-KD-IGABI': {
    lat: '10.6412° N',
    lng: '7.4694° E',
    landmark: 'Km 14 Kaduna-Zaria Expressway, Rigachikun Hub',
  },
  'NG-KD-JEMAA': {
    lat: '9.5836° N',
    lng: '8.2926° E',
    landmark: 'No. 9 Emir Road, Near Kafanchan Main Market, Jema’a',
  },
};

export function EnumerationQuestionnaireScreen() {
  const router = useRouter();
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives, addOrUpdateEnumeratedCooperative } =
    useKadunaDemoStore();

  const [dismissedDuplicate, setDismissedDuplicate] = React.useState(false);
  const [gpsStatus, setGpsStatus] = React.useState<string>(
    'Locked · 9 Satellites (±2.8m)',
  );

  const activeState = React.useMemo(
    () => SEED_STATES_OR_REGIONS.find((s) => s.id === activeStateId),
    [activeStateId],
  );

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

  const form = useForm<EnumerationQuestionnaireFormValues>({
    resolver: zodResolver(enumerationQuestionnaireSchema),
    defaultValues: {
      name: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
      cooperativeType: 'Multipurpose Cooperative',
      lgaId: 'NG-KD-NORTH',
      wardId: 'WRD-KDN-01',
      physicalAddress:
        'Plot 18 Tafawa Balewa Way, Unguwan Rimi GRA, Kaduna North',
      gpsLatitude: '10.5264° N',
      gpsLongitude: '7.4388° E',
      foundedYear: 2021,
      maleMembers: 84,
      femaleMembers: 112,
      youthMembers: 68,
      shareCapitalNaira: 19600000,
      totalSavingsNaira: 48750000,
      activeLoanPortfolioNaira: 31400000,
      annualTurnoverNaira: 84200000,
      primaryBankName: 'First Bank of Nigeria',
      accountNumberMasked: '2034891204',
      presidentName: 'Alhaji Kabiru Bello',
      presidentPhone: '+234 803 412 8890',
      presidentNin: '48192039481',
      presidentTenureStart: '2024-07-01',
      presidentTenureEnd: '2027-06-30',
      secretaryName: 'Hajiya Amina Musa',
      secretaryPhone: '+234 806 551 2309',
      secretaryTenureStart: '2024-07-01',
      secretaryTenureEnd: '2027-06-30',
      treasurerName: 'Mr. Yohanna Auta',
      treasurerPhone: '+234 802 778 4512',
      treasurerTenureStart: '2024-07-01',
      treasurerTenureEnd: '2027-06-30',
    },
  });

  const watchedLgaId = form.watch('lgaId');
  const watchedWardId = form.watch('wardId');
  const watchedName = form.watch('name');
  const watchedMale = Number(form.watch('maleMembers') || 0);
  const watchedFemale = Number(form.watch('femaleMembers') || 0);
  const computedTotalMembers = watchedMale + watchedFemale;
  const watchedShareCapital = Number(form.watch('shareCapitalNaira') || 0);
  const watchedSavings = Number(form.watch('totalSavingsNaira') || 0);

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

  // Real-time duplicate check against existing Kaduna cooperatives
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
            fieldLabel: 'Cooperative Legal Name',
            incomingValue: watchedName,
            existingValue: match.name,
            similarityPercent: 96,
          },
          {
            fieldLabel: 'Kaduna LGA & Ward',
            incomingValue: `${watchedLgaId} / ${watchedWardId}`,
            existingValue: `${match.lgaName} / ${match.wardName}`,
            similarityPercent: 100,
          },
          {
            fieldLabel: 'President',
            incomingValue: form.getValues('presidentName'),
            existingValue: match.trustees[0]?.fullName ?? 'Alhaji Kabiru Bello',
            similarityPercent: 95,
          },
        ],
      }));
  }, [
    cooperatives,
    dismissedDuplicate,
    watchedName,
    watchedLgaId,
    watchedWardId,
    form,
  ]);

  const handleAcquireGpsFix = () => {
    const preset =
      GPS_PRESETS_BY_LGA[watchedLgaId] ?? GPS_PRESETS_BY_LGA['NG-KD-NORTH'];
    form.setValue('gpsLatitude', preset.lat, { shouldValidate: true });
    form.setValue('gpsLongitude', preset.lng, { shouldValidate: true });
    setGpsStatus('Live Fix Acquired · 11 Satellites (±2.1m)');
    toast.success(
      `GPS coordinates locked for ${preset.lat}, ${preset.lng} in Kaduna State.`,
    );
  };

  const handlePrefillFreshKadunaSociety = () => {
    setDismissedDuplicate(true);
    form.reset({
      name: 'Kawo Modern Irrigated Rice & Sorghum Farmers Cooperative Ltd',
      cooperativeType: 'Agricultural & Produce Cooperative',
      lgaId: 'NG-KD-NORTH',
      wardId: 'WRD-KDN-02',
      physicalAddress: 'No. 27 Zaria Road, Near Kawo Flyover Market, Kaduna North',
      gpsLatitude: '10.5812° N',
      gpsLongitude: '7.4491° E',
      foundedYear: 2024,
      maleMembers: 64,
      femaleMembers: 78,
      youthMembers: 52,
      shareCapitalNaira: 14200000,
      totalSavingsNaira: 29500000,
      activeLoanPortfolioNaira: 18400000,
      annualTurnoverNaira: 51000000,
      primaryBankName: 'Jaiz Bank',
      accountNumberMasked: '0006712398',
      presidentName: 'Alhaji Nasiru Abdullahi',
      presidentPhone: '+234 803 519 4420',
      presidentNin: '51829304712',
      secretaryName: 'Hajiya Zainab Umar',
      secretaryPhone: '+234 806 210 9934',
      treasurerName: 'Mallam Bashir Lawal',
      treasurerPhone: '+234 802 881 5509',
    });
    toast.info('Ready for new field enumeration intake.');
  };

  const onSubmit = (values: EnumerationQuestionnaireFormValues) => {
    const selectedLga = kadunaLgas.find((l) => l.id === values.lgaId);
    const selectedWard = wardsForSelectedLga.find(
      (w) => w.id === values.wardId,
    );

    const isGolden = values.name
      .toLowerCase()
      .includes('zazzau sunrise multipurpose');

    const saved = addOrUpdateEnumeratedCooperative({
      id: isGolden ? 'COOP-NG-KD-2026-0001' : undefined,
      registrationNumber: isGolden ? 'KD-COOP-2026-00142' : '',
      certificateControlNumber: isGolden ? 'CERT-NG-KD-2026-00142' : '',
      name: values.name,
      cooperativeType: values.cooperativeType as CooperativeCategory,
      stateId: activeState?.id ?? selectedLga?.stateId ?? 'NG-KD',
      stateName:
        activeState?.name ??
        SEED_STATES_OR_REGIONS.find((s) => s.id === selectedLga?.stateId)
          ?.name ??
        activeCountry.name,
      lgaId: values.lgaId,
      lgaName: selectedLga?.name ?? values.lgaId,
      wardId: values.wardId,
      wardName: selectedWard?.name ?? values.wardId,
      physicalAddress: values.physicalAddress,
      gpsLatitude: values.gpsLatitude,
      gpsLongitude: values.gpsLongitude,
      foundedYear: values.foundedYear,
      maleMembers: values.maleMembers,
      femaleMembers: values.femaleMembers,
      youthMembers: values.youthMembers,
      shareCapitalNaira: values.shareCapitalNaira,
      totalSavingsNaira: values.totalSavingsNaira,
      activeLoanPortfolioNaira: values.activeLoanPortfolioNaira,
      annualTurnoverNaira: values.annualTurnoverNaira,
      primaryBankName: values.primaryBankName,
      accountNumberMasked: values.accountNumberMasked,
      captureChannel: 'Area Officer Field Tablet',
      enumeratedByOfficer: 'Mallam Musa Abdullahi (Kaduna Area Officer)',
      enumeratedAt: new Date().toISOString(),
      enumerationStatus: 'Enumerated & Verified',
      registrationStage: isGolden
        ? 'Approved & Certificate Issued'
        : 'Submitted — Pending Area Officer Review',
      isGoldenThread: isGolden,
      executiveTenureExpiry: [
        values.presidentTenureEnd,
        values.secretaryTenureEnd,
        values.treasurerTenureEnd,
      ]
        .filter(Boolean)
        .sort()[0],
      trustees: [
        {
          id: `TR-${Date.now()}-1`,
          fullName: values.presidentName,
          role: 'President',
          phone: values.presidentPhone,
          gender: 'Male',
          nationalIdNumber: values.presidentNin,
          tenureStartDate: values.presidentTenureStart,
          tenureEndDate: values.presidentTenureEnd,
        },
        {
          id: `TR-${Date.now()}-2`,
          fullName: values.secretaryName,
          role: 'General Secretary',
          phone: values.secretaryPhone,
          gender: 'Female',
          nationalIdNumber: '59201847261',
          tenureStartDate: values.secretaryTenureStart,
          tenureEndDate: values.secretaryTenureEnd,
        },
        {
          id: `TR-${Date.now()}-3`,
          fullName: values.treasurerName,
          role: 'Treasurer',
          phone: values.treasurerPhone,
          gender: 'Male',
          nationalIdNumber: '62019483715',
          tenureStartDate: values.treasurerTenureStart,
          tenureEndDate: values.treasurerTenureEnd,
        },
      ],
    });

    toast.success(
      `${saved.name} (${saved.enumerationCode}) saved to ${saved.stateName} Enumeration Register.`,
    );
    router.push('/coophub/enumeration');
  };

  return (
    <RequirePermission permission="enumeration.entry">
    <div className="space-y-6" data-screen-id="EN-04">
      <PageHeader
        screenId="EN-04"
        title="Area Officer Field Enumeration Questionnaire"
        description="Capture cooperative society identity, Kaduna LGA & Ward location, live GPS coordinates, member gender composition, and financial baseline."
        statusLabel="Field Enumeration"
        statusTone="info"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrefillFreshKadunaSociety}
            >
              <RotateCcw className="me-1.5 h-3.5 w-3.5" />
              New Blank Intake
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/coophub/enumeration">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Register
              </Link>
            </Button>
          </div>
        }
      />

      {/* Real-Time Duplicate Detection Banner */}
      <DuplicateWarningBanner
        candidates={duplicateCandidates}
        onConfirmDistinct={() => setDismissedDuplicate(true)}
      />

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        aria-label="Field Enumeration Questionnaire Form"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left 8 Columns: Structured Field Questionnaire Sections */}
        <div className="space-y-6 lg:col-span-8">
          {/* Section 1: Cooperative Identity & Kaduna LGA/Ward Geolocation */}
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
            <legend className="px-1 text-sm font-bold text-foreground">
              1. Cooperative Identity & Kaduna Geographic Location
            </legend>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="coop-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Cooperative Society Legal Name *
                </label>
                <Input
                  id="coop-name"
                  {...form.register('name')}
                  placeholder="e.g. Zazzau Sunrise Multipurpose Cooperative Society Ltd"
                  className="h-10 text-xs"
                />
                {form.formState.errors.name && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Cooperative Sector / Type *
                </label>
                <Select
                  value={form.watch('cooperativeType')}
                  onValueChange={(val) =>
                    form.setValue(
                      'cooperativeType',
                      val as EnumerationQuestionnaireFormValues['cooperativeType'],
                      { shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger
                    aria-label="Cooperative Sector Type"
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
                <label
                  htmlFor="founded-year"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Year Established *
                </label>
                <Input
                  id="founded-year"
                  type="number"
                  disableGrouping
                  {...form.register('foundedYear')}
                  className="h-10 font-mono text-xs"
                />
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
                    const preset = GPS_PRESETS_BY_LGA[val];
                    if (preset) {
                      form.setValue('gpsLatitude', preset.lat);
                      form.setValue('gpsLongitude', preset.lng);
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

              <div className="sm:col-span-2">
                <label
                  htmlFor="physical-address"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Physical Street / Meeting Venue Landmark *
                </label>
                <Input
                  id="physical-address"
                  {...form.register('physicalAddress')}
                  className="h-10 text-xs"
                />
              </div>

              {/* GPS Coordinate Capture Bar */}
              <div className="sm:col-span-2 rounded-xl border border-primary/25 bg-primary/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">
                      Field GPS Geolocation Coordinates
                    </span>
                    <StatusBadge label={gpsStatus} tone="success" />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAcquireGpsFix}
                    className="h-8 text-xs"
                  >
                    <LocateFixed className="me-1.5 h-3.5 w-3.5 text-primary" />
                    Acquire Live GPS Fix
                  </Button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="gps-lat"
                      className="mb-1 block text-[11px] font-medium text-muted-foreground"
                    >
                      Latitude (WGS84)
                    </label>
                    <Input
                      id="gps-lat"
                      {...form.register('gpsLatitude')}
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gps-lng"
                      className="mb-1 block text-[11px] font-medium text-muted-foreground"
                    >
                      Longitude (WGS84)
                    </label>
                    <Input
                      id="gps-lng"
                      {...form.register('gpsLongitude')}
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </fieldset>

          {/* Section 2: Member Demographics & Naira Financial Baseline */}
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
            <legend className="px-1 text-sm font-bold text-foreground">
              2. Member Demographics & Financial Baseline ({activeCountry.currencySymbol})
            </legend>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="male-members"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Male Cooperators *
                </label>
                <Input
                  id="male-members"
                  type="number"
                  value={form.watch('maleMembers') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'maleMembers',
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
                  htmlFor="female-members"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Female Cooperators *
                </label>
                <Input
                  id="female-members"
                  type="number"
                  value={form.watch('femaleMembers') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'femaleMembers',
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
                  htmlFor="youth-members"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Youth Members (Under 35)
                </label>
                <Input
                  id="youth-members"
                  type="number"
                  value={form.watch('youthMembers') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'youthMembers',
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
                  htmlFor="share-capital"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Paid-Up Share Capital ({activeCountry.currencySymbol}) *
                </label>
                <Input
                  id="share-capital"
                  type="number"
                  value={form.watch('shareCapitalNaira') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'shareCapitalNaira',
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
                  htmlFor="total-savings"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Total Member Savings ({activeCountry.currencySymbol}) *
                </label>
                <Input
                  id="total-savings"
                  type="number"
                  value={form.watch('totalSavingsNaira') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'totalSavingsNaira',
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
                  htmlFor="loan-portfolio"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Active Loan Portfolio ({activeCountry.currencySymbol})
                </label>
                <Input
                  id="loan-portfolio"
                  type="number"
                  value={form.watch('activeLoanPortfolioNaira') ?? ''}
                  onChange={(e) =>
                    form.setValue(
                      'activeLoanPortfolioNaira',
                      e.target.value === ''
                        ? ('' as unknown as number)
                        : Number(e.target.value),
                      { shouldValidate: true, shouldDirty: true },
                    )
                  }
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-2">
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
                  htmlFor="account-number"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  10-Digit NUBAN Account No *
                </label>
                <Input
                  id="account-number"
                  {...form.register('accountNumberMasked')}
                  maxLength={10}
                  className="h-10 font-mono text-xs"
                />
              </div>
            </div>
          </fieldset>

          {/* Section 3: Principal Executive Officers / Trustees */}
          <fieldset className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
            <legend className="px-1 text-sm font-bold text-foreground">
              3. Principal Executive Officers (President, Secretary & Treasurer)
            </legend>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="president-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President Full Name *
                </label>
                <Input
                  id="president-name"
                  {...form.register('presidentName')}
                  className="h-10 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="president-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President Phone *
                </label>
                <Input
                  id="president-phone"
                  {...form.register('presidentPhone')}
                  className="h-10 font-mono text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="president-nin"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  President 11-Digit NIN *
                </label>
                <Input
                  id="president-nin"
                  {...form.register('presidentNin')}
                  maxLength={11}
                  className="h-10 font-mono text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="secretary-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  General Secretary Name *
                </label>
                <Input
                  id="secretary-name"
                  {...form.register('secretaryName')}
                  className="h-10 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="secretary-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  General Secretary Phone *
                </label>
                <Input
                  id="secretary-phone"
                  {...form.register('secretaryPhone')}
                  className="h-10 font-mono text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="treasurer-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Treasurer Full Name *
                </label>
                <Input
                  id="treasurer-name"
                  {...form.register('treasurerName')}
                  className="h-10 text-xs"
                />
              </div>
            </div>

            <div className="mt-5 border-t border-border/70 pt-4">
              <p className="mb-3 text-xs font-semibold text-foreground">
                Executive Tenure Period (Office Entry &amp; Exit Dates)
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    President Tenure
                  </p>
                  <div>
                    <label
                      htmlFor="president-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure Start Date (Came In) *
                    </label>
                    <DatePicker
                      id="president-tenure-start"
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
                      htmlFor="president-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure End Date (Goes Out) *
                    </label>
                    <DatePicker
                      id="president-tenure-end"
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
                      htmlFor="secretary-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure Start Date (Came In) *
                    </label>
                    <DatePicker
                      id="secretary-tenure-start"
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
                      htmlFor="secretary-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure End Date (Goes Out) *
                    </label>
                    <DatePicker
                      id="secretary-tenure-end"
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
                      htmlFor="treasurer-tenure-start"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure Start Date (Came In) *
                    </label>
                    <DatePicker
                      id="treasurer-tenure-start"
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
                      htmlFor="treasurer-tenure-end"
                      className="mb-1 block text-[11px] font-medium text-foreground"
                    >
                      Tenure End Date (Goes Out) *
                    </label>
                    <DatePicker
                      id="treasurer-tenure-end"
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
          </fieldset>
        </div>

        {/* Right 4 Columns: Live Field Verification Summary & Submission Card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Live Field Summary
              </span>
              <h2 className="mt-0.5 text-base font-bold text-foreground">
                {watchedName || 'Unnamed Cooperative Society'}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {
                  kadunaLgas.find((l) => l.id === watchedLgaId)?.name ??
                  'Kaduna North LGA'
                }{' '}
                ·{' '}
                {
                  wardsForSelectedLga.find((w) => w.id === watchedWardId)
                    ?.name ?? 'Unguwan Rimi Ward'
                }
              </p>
            </div>

            <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/40 text-xs">
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-muted-foreground">
                  Auto-Computed Membership
                </span>
                <span className="font-mono text-sm font-bold text-foreground">
                  {computedTotalMembers} ({watchedMale}M / {watchedFemale}F)
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-muted-foreground">
                  Paid-Up Share Capital
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(
                    watchedShareCapital,
                    activeCountry.currencySymbol,
                    0,
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-muted-foreground">
                  Mobilized Member Savings
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(
                    watchedSavings,
                    activeCountry.currencySymbol,
                    0,
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-muted-foreground">GPS Fix</span>
                <span className="font-mono text-[11px] font-semibold text-primary">
                  {form.watch('gpsLatitude')}, {form.watch('gpsLongitude')}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
                <Users className="h-4 w-4" />
                Area Officer Digital Attestation
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Enumerated in the field by{' '}
                <strong className="text-foreground">
                  Mallam Musa Abdullahi
                </strong>{' '}
                (Kaduna State Ministry of Agriculture & Cooperative Directorate).
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <Button type="submit" className="w-full">
                <Save className="me-1.5 h-4 w-4" />
                Save & Verify Enumeration Record
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  form.handleSubmit((vals) => {
                    onSubmit(vals);
                    router.push('/coophub/registration');
                  })();
                }}
              >
                <CheckCircle2 className="me-1.5 h-4 w-4 text-primary" />
                Save & Continue to Registration →
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
    </RequirePermission>
  );
}
