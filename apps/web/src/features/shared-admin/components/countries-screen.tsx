'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CheckCircle2, Globe2, Plus, Scale } from 'lucide-react';
import {
  EmptyState,
  ErrorRetryState,
  LoadingSkeletonState,
  NoAccessState,
  NoResultsState,
  PageHeader,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { AdminSectionNav } from './admin-section-nav';
import {
  countryFormSchema,
  type CountryFormValues,
} from '../schemas/reference-config.schema';
import {
  useCountriesCatalog,
  useSaveCountryMutation,
} from '../hooks/use-reference-config';
import { ICA_AFRICA_34_MEMBER_NAMES } from '../mocks/reference-config.mock';
import type { CountryRecord } from '../types/reference-config.types';

/**
 * Screen SH-10: Countries, Address Labels & Measurement Systems
 * Spec Ref: Document 1 — Screen SH-10 (34 ICA Africa member countries, currency, countable/uncountable units, address labels)
 */
export function CountriesScreen() {
  const { hasPermission } = usePermissions();
  const activeCountry = useContextScopeStore((s) => s.activeCountry);
  const setActiveCountry = useContextScopeStore((s) => s.setActiveCountry);

  const countriesQuery = useCountriesCatalog();
  const saveCountryMutation = useSaveCountryMutation();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [regionFilter, setRegionFilter] = React.useState<string>('ALL');
  const [selectedCountry, setSelectedCountry] = React.useState<CountryRecord | null>(null);
  const [showIcaRosterModal, setShowIcaRosterModal] = React.useState(false);

  const form = useForm<CountryFormValues>({
    resolver: zodResolver(countryFormSchema),
    mode: 'onBlur',
    defaultValues: {
      isoCode: 'NG',
      name: 'Nigeria',
      regionBloc: 'West Africa (ECOWAS)',
      currencyCode: 'NGN',
      currencySymbol: '₦',
      level1Label: 'State',
      level2Label: 'LGA',
      level3Label: 'Ward',
      nonLiquidWeightUnitsCsv: 'Kg, Pounds, Metric Tonnes',
      liquidVolumeUnitsCsv: 'Litre, Millilitre',
      lengthAndSpaceUnitsCsv: 'Inches, Feet, Metres, Hectares',
      platformUrl: 'https://coop.bluflamingo.online',
    },
  });

  const countries = countriesQuery.data ?? [];
  const formReset = form.reset;

  const populateFormFromCountry = React.useCallback(
    (record: CountryRecord) => {
      setSelectedCountry(record);
      formReset({
        isoCode: record.isoCode,
        name: record.name,
        regionBloc: record.regionBloc,
        currencyCode: record.currencyCode,
        currencySymbol: record.currencySymbol,
        level1Label: record.addressLabels.level1,
        level2Label: record.addressLabels.level2,
        level3Label: record.addressLabels.level3,
        nonLiquidWeightUnitsCsv:
          record.measurementUnits.nonLiquidWeightUnits.join(', '),
        liquidVolumeUnitsCsv:
          record.measurementUnits.liquidVolumeUnits.join(', '),
        lengthAndSpaceUnitsCsv:
          record.measurementUnits.lengthAndSpaceUnits.join(', '),
        platformUrl: record.introQuestionnaireText.platformUrl,
      });
    },
    [formReset],
  );

  // Automatically sync selected country & editor form whenever the global Top Bar activeCountry changes
  React.useEffect(() => {
    if (countries.length === 0) return;
    const matched =
      countries.find((c) => c.id === activeCountry.id) ?? countries[0];
    populateFormFromCountry(matched);
  }, [countries, activeCountry.id, populateFormFromCountry]);

  const handleSelectCountryForEdit = (record: CountryRecord) => {
    populateFormFromCountry(record);
  };

  const handlePrepareNewCountry = (prefillName?: string) => {
    setSelectedCountry(null);
    const codeGuess = prefillName
      ? prefillName.slice(0, 2).toUpperCase()
      : '';
    form.reset({
      isoCode: codeGuess,
      name: prefillName ?? '',
      regionBloc: 'West Africa (ECOWAS)',
      currencyCode: 'USD',
      currencySymbol: '$',
      level1Label: 'Region',
      level2Label: 'District',
      level3Label: 'Ward',
      nonLiquidWeightUnitsCsv: 'Kg, Pounds',
      liquidVolumeUnitsCsv: 'Litre, Millilitre',
      lengthAndSpaceUnitsCsv: 'Inches, Feet',
      platformUrl: 'https://coophub.africa',
    });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    const saved = await saveCountryMutation.mutateAsync(values);
    setSelectedCountry(saved);
    toast.success(`Saved national profile for ${saved.name} (${saved.isoCode})`, {
      description: `Address hierarchy: ${saved.addressLabels.level1} › ${saved.addressLabels.level2} › ${saved.addressLabels.level3} • Currency: ${saved.currencySymbol} (${saved.currencyCode}).`,
    });
  });

  // 5 Mandatory UI States
  if (!hasPermission('admin.countries.manage')) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <NoAccessState requiredRoleOrPermission="admin.countries.manage" />
      </div>
    );
  }

  if (countriesQuery.isLoading) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <LoadingSkeletonState rows={6} />
      </div>
    );
  }

  if (countriesQuery.isError) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <ErrorRetryState
          message="Unable to load ICA Africa country jurisdictions."
          onRetry={() => countriesQuery.refetch()}
        />
      </div>
    );
  }

  if (countries.length === 0) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <EmptyState
          title="No countries configured"
          description="Onboard one of the 34 ICA Africa member countries to initialize national currency, measurement units, and address hierarchy labels."
          actionLabel="Add First Country"
          onAction={() => handlePrepareNewCountry('Nigeria')}
        />
      </div>
    );
  }

  const filteredCountries = countries.filter((country) => {
    const matchesRegion =
      regionFilter === 'ALL' || country.regionBloc === regionFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      country.name.toLowerCase().includes(q) ||
      country.isoCode.toLowerCase().includes(q) ||
      country.currencyCode.toLowerCase().includes(q);
    return matchesRegion && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <AdminSectionNav />

      <PageHeader
        screenId="SH-10"
        title="Countries, Currencies & Measurement Systems"
        description="Configure the 34 ICA Africa member countries, custom 3-tier address labels (State/County/Region › LGA/Sub-County › Ward), national currency symbols, countable/uncountable measurement units, and dynamic country KYC rules."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowIcaRosterModal((prev) => !prev)}
            >
              <Globe2 className="h-3.5 w-3.5" />
              {showIcaRosterModal ? 'Hide 34 ICA Africa Roster' : 'View 34 ICA Africa Roster'}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handlePrepareNewCountry()}
            >
              <Plus className="h-3.5 w-3.5" />
              Onboard Country
            </Button>
          </div>
        }
      />

      {/* Unified 4-Column Hairline Bento KPI Strip */}
      <section
        aria-label="Country reference metrics"
        className="grid grid-cols-1 divide-y divide-border rounded-xl border border-border bg-card shadow-xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            ICA Africa Member Scope
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
            34
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {countries.length} active national instances configured
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Active Session Country
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight text-foreground">
            {activeCountry.name} ({activeCountry.isoCode})
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-primary">
            Currency: {activeCountry.currencySymbol} ({activeCountry.currencyCode})
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Dynamic Address Hierarchy
          </p>
          <p className="mt-2 text-sm font-bold text-foreground">
            {activeCountry.addressLabels.level1} › {activeCountry.addressLabels.level2} ›{' '}
            {activeCountry.addressLabels.level3}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Auto-propagates across all 238 screens
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Uncountable Unit Standards
          </p>
          <p className="mt-2 font-mono text-xs font-semibold text-foreground">
            Kg • Pounds • Litre • Millilitre • Inches • Feet
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Weight, liquid volume & length/space
          </p>
        </div>
      </section>

      {/* Expandable 34 ICA Africa Member Countries Roster */}
      {showIcaRosterModal && (
        <Card className="border-primary/25 bg-primary/[0.02]">
          <CardHeader className="pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              International Cooperative Alliance — Africa Region
            </p>
            <CardTitle className="text-base">
              All 34 ICA Africa Member Countries Supported by CooPHuB & Coopatrix
            </CardTitle>
            <CardDescription>
              Click any unconfigured member state below to prefill the Country Onboarding Workbench.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {ICA_AFRICA_34_MEMBER_NAMES.map((memberName) => {
                const isConfigured = countries.some(
                  (c) => c.name.toLowerCase() === memberName.toLowerCase(),
                );
                return (
                  <button
                    key={memberName}
                    type="button"
                    onClick={() => {
                      const found = countries.find(
                        (c) => c.name.toLowerCase() === memberName.toLowerCase(),
                      );
                      if (found) {
                        handleSelectCountryForEdit(found);
                      } else {
                        handlePrepareNewCountry(memberName);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isConfigured
                        ? 'border-primary/30 bg-primary/10 text-primary hover:bg-primary/15'
                        : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                    }`}
                  >
                    {isConfigured && <CheckCircle2 className="h-3 w-3" />}
                    <span>{memberName}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 7 Columns: Searchable Responsive Countries Table */}
        <div className="space-y-4 xl:col-span-7">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    National Profiles Directory
                  </p>
                  <CardTitle className="text-base">
                    Configured ICA Africa Jurisdictions
                  </CardTitle>
                </div>
                <Badge variant="outline" className="w-fit font-mono text-xs">
                  {filteredCountries.length} of {countries.length} shown
                </Badge>
              </div>

              {/* Semantic <search> region per modern-web-guidance `forms` */}
              <search aria-label="Filter countries directory" className="pt-2">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <Label htmlFor="country-search-input" className="sr-only">
                      Search by country, ISO code, or currency
                    </Label>
                    <Input
                      id="country-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search country, ISO code (NG, KE, GH), or currency..."
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <Label htmlFor="country-bloc-filter" className="sr-only">
                      Filter by regional economic bloc
                    </Label>
                    <Select
                      value={regionFilter}
                      onValueChange={(value) => setRegionFilter(value)}
                    >
                      <SelectTrigger
                        id="country-bloc-filter"
                        aria-label="Filter by regional economic bloc"
                        className="h-9 text-xs font-medium"
                      >
                        <SelectValue placeholder="All Regional Blocs (AU / ICA)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">
                          All Regional Blocs (AU / ICA)
                        </SelectItem>
                        <SelectItem value="West Africa (ECOWAS)">
                          West Africa (ECOWAS)
                        </SelectItem>
                        <SelectItem value="East Africa (EAC)">
                          East Africa (EAC)
                        </SelectItem>
                        <SelectItem value="North Africa">North Africa</SelectItem>
                        <SelectItem value="Southern Africa (SADC)">
                          Southern Africa (SADC)
                        </SelectItem>
                        <SelectItem value="Central Africa (ECCAS)">
                          Central Africa (ECCAS)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </search>
            </CardHeader>

            <CardContent>
              {filteredCountries.length === 0 ? (
                <NoResultsState
                  searchQuery={searchQuery || regionFilter}
                  onResetFilters={() => {
                    setSearchQuery('');
                    setRegionFilter('ALL');
                  }}
                />
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Configured ICA Africa countries table"
                  className="max-w-full overflow-x-auto rounded-lg border border-border"
                >
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-border bg-muted/70 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur-xs">
                      <tr>
                        <th scope="col" className="px-3.5 py-2.5">
                          Country & Bloc
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Currency
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Address Hierarchy Labels
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Uncountable Units
                        </th>
                        <th scope="col" className="px-3.5 py-2.5 text-end">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {filteredCountries.map((country) => {
                        const isSelected = selectedCountry?.id === country.id;
                        const isActiveSession = activeCountry.id === country.id;
                        return (
                          <tr
                            key={country.id}
                            onClick={() => handleSelectCountryForEdit(country)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-primary/[0.06]'
                                : 'hover:bg-muted/40'
                            }`}
                          >
                            <th
                              scope="row"
                              className="px-3.5 py-3 font-medium text-foreground"
                            >
                              <div className="flex items-center gap-2">
                                <span className="inline-flex h-6 w-7 items-center justify-center rounded border border-border bg-muted font-mono text-[11px] font-bold">
                                  {country.isoCode}
                                </span>
                                <div>
                                  <div className="flex items-center gap-1.5 font-semibold">
                                    <span>{country.name}</span>
                                    {isActiveSession && (
                                      <Badge variant="success" className="text-[10px]">
                                        Active Scope
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-muted-foreground">
                                    {country.regionBloc} •{' '}
                                    <span className="font-mono tabular-nums">
                                      {country.registrationUnitsCount}
                                    </span>{' '}
                                    reg. units
                                  </p>
                                </div>
                              </div>
                            </th>
                            <td className="px-3.5 py-3 font-mono tabular-nums">
                              <span className="font-bold text-foreground">
                                {country.currencySymbol}
                              </span>{' '}
                              <span className="text-muted-foreground">
                                ({country.currencyCode})
                              </span>
                            </td>
                            <td className="px-3.5 py-3">
                              <span className="font-medium text-foreground">
                                {country.addressLabels.level1} ›{' '}
                                {country.addressLabels.level2} ›{' '}
                                {country.addressLabels.level3}
                              </span>
                            </td>
                            <td className="px-3.5 py-3 text-[11px] text-muted-foreground">
                              <div>
                                Wt:{' '}
                                <span className="font-mono text-foreground">
                                  {country.measurementUnits.nonLiquidWeightUnits.join(', ')}
                                </span>
                              </div>
                              <div>
                                Vol:{' '}
                                <span className="font-mono text-foreground">
                                  {country.measurementUnits.liquidVolumeUnits.join(', ')}
                                </span>
                              </div>
                              <div>
                                Len:{' '}
                                <span className="font-mono text-foreground">
                                  {country.measurementUnits.lengthAndSpaceUnits.join(', ')}
                                </span>
                              </div>
                            </td>
                            <td className="px-3.5 py-3 text-end">
                              <div className="inline-flex items-center gap-1.5">
                                {!isActiveSession && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveCountry(country.id);
                                      toast.success(
                                        `Switched active jurisdiction to ${country.name} (${country.currencySymbol})`,
                                      );
                                    }}
                                  >
                                    Activate
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectCountryForEdit(country);
                                  }}
                                >
                                  Configure
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dynamic Country-by-Country Membership KYC Requirements Card (Resolved Q-G1) */}
          {selectedCountry && (
            <Card>
              <CardHeader className="pb-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Country-Specific Membership Requirements
                </p>
                <CardTitle className="text-base">
                  {selectedCountry.name} — Statutory Membership KYC Checklist
                </CardTitle>
                <CardDescription>
                  Requirements #1 (Application Form) and #6 (Shares Subscription & Payment) are universal across all countries; additional requirements adapt per country.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {selectedCountry.membershipKycRequirements.map((req) => (
                    <li
                      key={req.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-medium text-foreground">{req.label}</span>
                      <div className="flex items-center gap-1.5">
                        {req.isUniversal ? (
                          <Badge variant="success">Universal (All Countries)</Badge>
                        ) : (
                          <Badge variant="info">{selectedCountry.isoCode} Specific</Badge>
                        )}
                        <Badge variant={req.isCompulsory ? 'warning' : 'outline'}>
                          {req.isCompulsory ? 'Compulsory' : 'Optional'}
                        </Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right 5 Columns: Country, Address Labels & Measurement System Editor Form */}
        <div className="xl:col-span-5">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                {selectedCountry
                  ? `Editing ${selectedCountry.name} (${selectedCountry.isoCode})`
                  : 'New ICA Africa Country Profile'}
              </p>
              <CardTitle id="country-config-form-heading" className="text-base">
                National Profile, Address Labels & Measurement Units
              </CardTitle>
              <CardDescription>
                Changes to address level labels and currency symbols immediately update forms, tables, and certificates for that jurisdiction.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form
                aria-labelledby="country-config-form-heading"
                onSubmit={onSubmit}
                noValidate
                className="space-y-4"
              >
                {/* Fieldset 1: Sovereign Identity & Currency */}
                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    1. Sovereign Identity & Currency
                  </legend>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="isoCode">ISO Code *</Label>
                      <Input
                        id="isoCode"
                        {...form.register('isoCode')}
                        placeholder="NG"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        aria-invalid={!!form.formState.errors.isoCode}
                        className="mt-1 font-mono uppercase"
                      />
                      {form.formState.errors.isoCode && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.isoCode.message}
                        </p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="name">Country Name *</Label>
                      <Input
                        id="name"
                        {...form.register('name')}
                        placeholder="Nigeria"
                        aria-invalid={!!form.formState.errors.name}
                        className="mt-1"
                      />
                      {form.formState.errors.name && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.name.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="currencyCode">Currency Code *</Label>
                      <Input
                        id="currencyCode"
                        {...form.register('currencyCode')}
                        placeholder="NGN"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        aria-invalid={!!form.formState.errors.currencyCode}
                        className="mt-1 font-mono uppercase"
                      />
                      {form.formState.errors.currencyCode && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.currencyCode.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="currencySymbol">Symbol *</Label>
                      <Input
                        id="currencySymbol"
                        {...form.register('currencySymbol')}
                        placeholder="₦"
                        aria-invalid={!!form.formState.errors.currencySymbol}
                        className="mt-1 font-mono"
                      />
                      {form.formState.errors.currencySymbol && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.currencySymbol.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="regionBloc">Regional Bloc *</Label>
                      <Select
                        value={form.watch('regionBloc')}
                        onValueChange={(value) =>
                          form.setValue(
                            'regionBloc',
                            value as CountryFormValues['regionBloc'],
                            { shouldValidate: true },
                          )
                        }
                      >
                        <SelectTrigger
                          id="regionBloc"
                          aria-label="Regional Bloc"
                          className="mt-1 h-9 text-xs font-medium"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="West Africa (ECOWAS)">
                            West Africa (ECOWAS)
                          </SelectItem>
                          <SelectItem value="East Africa (EAC)">
                            East Africa (EAC)
                          </SelectItem>
                          <SelectItem value="North Africa">
                            North Africa
                          </SelectItem>
                          <SelectItem value="Southern Africa (SADC)">
                            Southern Africa (SADC)
                          </SelectItem>
                          <SelectItem value="Central Africa (ECCAS)">
                            Central Africa (ECCAS)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </fieldset>

                {/* Fieldset 2: Custom 3-Level Address Hierarchy Labels */}
                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    2. Custom Address Hierarchy Labels
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="level1Label">Level 1 Label *</Label>
                      <Input
                        id="level1Label"
                        {...form.register('level1Label')}
                        placeholder="State / County"
                        aria-invalid={!!form.formState.errors.level1Label}
                        className="mt-1"
                      />
                      {form.formState.errors.level1Label && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.level1Label.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="level2Label">Level 2 Label *</Label>
                      <Input
                        id="level2Label"
                        {...form.register('level2Label')}
                        placeholder="LGA / Sub-County"
                        aria-invalid={!!form.formState.errors.level2Label}
                        className="mt-1"
                      />
                      {form.formState.errors.level2Label && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.level2Label.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="level3Label">Level 3 Label *</Label>
                      <Input
                        id="level3Label"
                        {...form.register('level3Label')}
                        placeholder="Ward / Commune"
                        aria-invalid={!!form.formState.errors.level3Label}
                        className="mt-1"
                      />
                      {form.formState.errors.level3Label && (
                        <p className="mt-1 text-xs text-destructive">
                          {form.formState.errors.level3Label.message}
                        </p>
                      )}
                    </div>
                  </div>
                </fieldset>

                {/* Fieldset 3: Uncountable Measurement Units (Weight, Liquid Volume, Length/Space) */}
                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Scale className="h-3.5 w-3.5" />
                    <span>3. Measurement Systems (Weight, Liquid & Length)</span>
                  </legend>

                  <div>
                    <Label htmlFor="nonLiquidWeightUnitsCsv">
                      Non-Liquid Weight Units (comma-separated) *
                    </Label>
                    <Input
                      id="nonLiquidWeightUnitsCsv"
                      {...form.register('nonLiquidWeightUnitsCsv')}
                      placeholder="Kg, Pounds, Metric Tonnes"
                      className="mt-1 font-mono text-xs"
                    />
                  </div>

                  <div>
                    <Label htmlFor="liquidVolumeUnitsCsv">
                      Liquid Volume Units (comma-separated) *
                    </Label>
                    <Input
                      id="liquidVolumeUnitsCsv"
                      {...form.register('liquidVolumeUnitsCsv')}
                      placeholder="Litre, Millilitre"
                      className="mt-1 font-mono text-xs"
                    />
                  </div>

                  <div>
                    <Label htmlFor="lengthAndSpaceUnitsCsv">
                      Length & Space Units (comma-separated) *
                    </Label>
                    <Input
                      id="lengthAndSpaceUnitsCsv"
                      {...form.register('lengthAndSpaceUnitsCsv')}
                      placeholder="Inches, Feet, Metres, Hectares"
                      className="mt-1 font-mono text-xs"
                    />
                  </div>

                  <div>
                    <Label htmlFor="platformUrl">National Portal URL *</Label>
                    <Input
                      id="platformUrl"
                      type="url"
                      {...form.register('platformUrl')}
                      placeholder="https://coop.bluflamingo.online"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="mt-1 font-mono text-xs"
                    />
                    {form.formState.errors.platformUrl && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.platformUrl.message}
                      </p>
                    )}
                  </div>
                </fieldset>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handlePrepareNewCountry()}
                  >
                    Reset / New
                  </Button>
                  <Button type="submit" disabled={saveCountryMutation.isPending}>
                    {saveCountryMutation.isPending
                      ? 'Saving Country Profile...'
                      : 'Save Country Configuration'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
