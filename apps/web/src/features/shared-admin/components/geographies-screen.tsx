'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Building2, ChevronRight, MapPin, Plus, ShieldCheck } from 'lucide-react';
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
import { usePermissions } from '@/lib/permissions/use-permissions';
import { pluralizeAddressLabel } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import type { RegulatorOrgUnit, RegulatorOrgUnitType } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AdminSectionNav } from './admin-section-nav';
import {
  areaOfficeAssignmentSchema,
  type AreaOfficeAssignmentValues,
} from '../schemas/reference-config.schema';
import {
  useAddWardMutation,
  useAssignAreaOfficeMutation,
  useGeographyHierarchy,
} from '../hooks/use-reference-config';
import { NIGERIA_38_REGISTRATION_UNITS_LIST } from '../mocks/reference-config.mock';

const INITIAL_REGULATOR_ORG_UNITS: RegulatorOrgUnit[] = [
  {
    id: 'ORG-NG-NW',
    countryId: 'NG',
    type: 'REGIONAL_BUREAU',
    code: 'RB-NW',
    name: 'North-West Regional Cooperative Bureau',
    headquartersLocation: 'Kaduna Federal Secretariat Complex',
    coordinatorName: 'Alhaji Bello Turaki (Regional Bureau Director)',
    coveredLgaIds: ['NG-KD-NORTH', 'NG-KD-SOUTH', 'NG-KD-ZARIA', 'NG-KD-SABON', 'NG-KD-CHIKUN', 'NG-KD-IGABI', 'NG-KD-JEMAA'],
    isActive: true,
  },
  {
    id: 'ORG-KD-Z1',
    countryId: 'NG',
    stateId: 'NG-KD',
    parentOrgUnitId: 'ORG-NG-NW',
    type: 'ZONE_OFFICE',
    code: 'ZN-KD-C',
    name: 'Kaduna Central Zone Office',
    headquartersLocation: 'Independence Way, Kaduna',
    coordinatorName: 'Alhaji Nuhu Bamalli (Zonal Coordinator)',
    coveredLgaIds: ['NG-KD-NORTH', 'NG-KD-SOUTH', 'NG-KD-CHIKUN', 'NG-KD-IGABI'],
    isActive: true,
  },
  {
    id: 'ORG-KD-Z2',
    countryId: 'NG',
    stateId: 'NG-KD',
    parentOrgUnitId: 'ORG-NG-NW',
    type: 'ZONE_OFFICE',
    code: 'ZN-KD-N',
    name: 'Kaduna North (Zaria) Zone Office',
    headquartersLocation: 'Tudun Wada, Zaria',
    coordinatorName: 'Dr. Halima Sani (Zonal Coordinator)',
    coveredLgaIds: ['NG-KD-ZARIA', 'NG-KD-SABON'],
    isActive: true,
  },
  {
    id: 'ORG-KD-Z3',
    countryId: 'NG',
    stateId: 'NG-KD',
    parentOrgUnitId: 'ORG-NG-NW',
    type: 'ZONE_OFFICE',
    code: 'ZN-KD-S',
    name: 'Kaduna South (Kafanchan) Zone Office',
    headquartersLocation: 'Kafanchan Secretariat, Jema’a',
    coordinatorName: 'Mr. Luka Bonnet (Zonal Coordinator)',
    coveredLgaIds: ['NG-KD-JEMAA'],
    isActive: true,
  },
  {
    id: 'ORG-NG-SW',
    countryId: 'NG',
    type: 'REGIONAL_BUREAU',
    code: 'RB-SW',
    name: 'South-West Regional Cooperative Bureau',
    headquartersLocation: 'Alausa, Ikeja, Lagos',
    coordinatorName: 'Mrs. Folake Balogun (Regional Coordinator)',
    coveredLgaIds: ['NG-LA-IKEJA', 'NG-LA-ETI', 'NG-LA-IKORODU'],
    isActive: true,
  },
];

/**
 * Screen SH-11: Regions, LGAs, Wards & Area Office / CAO Assignments
 * Spec Ref: Document 1 — Screen SH-11 (Country -> Regional Bureau -> State/Region -> Zone Office -> LGA/County -> Ward drill-down tree,
 * Nigeria's 38 registration units, Area Office, State Dept CAO, and Federation Cooperative Officer assignment)
 */
export function GeographiesScreen() {
  const { hasPermission } = usePermissions();
  const activeCountry = useContextScopeStore((s) => s.activeCountry);
  const activeGlobalStateId = useContextScopeStore((s) => s.activeStateId);

  const geographyQuery = useGeographyHierarchy();
  const assignOfficerMutation = useAssignAreaOfficeMutation();
  const addWardMutation = useAddWardMutation();

  const [selectedStateId, setSelectedStateId] = React.useState<string>(
    activeGlobalStateId ?? 'NG-KD',
  );
  const [selectedLgaId, setSelectedLgaId] = React.useState<string>('NG-KD-NORTH');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [newWardName, setNewWardName] = React.useState('');
  const [showAll38UnitsBanner, setShowAll38UnitsBanner] = React.useState(false);
  const [orgUnits, setOrgUnits] = React.useState<RegulatorOrgUnit[]>(INITIAL_REGULATOR_ORG_UNITS);
  const [newOrgType, setNewOrgType] = React.useState<RegulatorOrgUnitType>('ZONE_OFFICE');
  const [newOrgName, setNewOrgName] = React.useState('');
  const [newOrgHq, setNewOrgHq] = React.useState('');
  const [newOrgCoordinator, setNewOrgCoordinator] = React.useState('');

  const form = useForm<AreaOfficeAssignmentValues>({
    resolver: zodResolver(areaOfficeAssignmentSchema),
    mode: 'onBlur',
    defaultValues: {
      lgaId: 'NG-LA-IKEJA',
      areaOfficeName: 'Ikeja Cooperative Area Office (Alausa Secretariat)',
      areaOfficePhone: '+234 805 333 0202',
      caoOfficerName: 'Mr. Segun Adebayo',
      caoOfficerEmail: 'cao.ikeja@coophub.gov.ng',
      apexOfficerName: 'Ms. Kemi Lawal',
      apexOfficerEmail: 'ikeja@lascofed.coop',
    },
  });

  const bundle = geographyQuery.data;
  const countries = bundle?.countries ?? [];
  const currentCountry =
    countries.find((c) => c.id === activeCountry.id) ?? activeCountry;

  const statesForCountry = React.useMemo(
    () =>
      (bundle?.statesOrRegions ?? []).filter(
        (s) => s.countryId === currentCountry.id,
      ),
    [bundle?.statesOrRegions, currentCountry.id],
  );

  // Sync selected State/Region & LGA whenever the user changes Country or State in the Top Bar
  React.useEffect(() => {
    if (statesForCountry.length === 0) return;
    const nextState =
      (activeGlobalStateId &&
        statesForCountry.find((s) => s.id === activeGlobalStateId)) ||
      statesForCountry[0];
    setSelectedStateId(nextState.id);
    const firstLga = (bundle?.areaOfficesAndLgas ?? []).find(
      (l) => l.stateId === nextState.id,
    );
    if (firstLga) {
      setSelectedLgaId(firstLga.id);
    }
  }, [activeCountry.id, activeGlobalStateId, statesForCountry, bundle?.areaOfficesAndLgas]);

  const activeState =
    statesForCountry.find((s) => s.id === selectedStateId) ?? statesForCountry[0];

  const lgasForState = React.useMemo(
    () =>
      (bundle?.areaOfficesAndLgas ?? []).filter(
        (lga) => lga.stateId === activeState?.id,
      ),
    [bundle?.areaOfficesAndLgas, activeState?.id],
  );

  const activeLga =
    lgasForState.find((l) => l.id === selectedLgaId) ?? lgasForState[0];

  const wardsForLga = React.useMemo(
    () =>
      (bundle?.wards ?? []).filter((w) => w.lgaId === activeLga?.id),
    [bundle?.wards, activeLga?.id],
  );

  const activeLgaId = activeLga?.id;
  const formReset = form.reset;

  React.useEffect(() => {
    if (!activeLga) return;
    formReset({
      lgaId: activeLga.id,
      areaOfficeName: activeLga.areaOfficeName,
      areaOfficePhone: activeLga.areaOfficePhone,
      caoOfficerName: activeLga.caoOfficerName ?? '',
      caoOfficerEmail: activeLga.caoOfficerEmail ?? '',
      apexOfficerName: activeLga.apexOfficerName ?? '',
      apexOfficerEmail: activeLga.apexOfficerEmail ?? '',
    });
  }, [activeLgaId, activeLga, formReset]);

  const onSubmitOfficerAssignment = form.handleSubmit(async (values) => {
    const updated = await assignOfficerMutation.mutateAsync(values);
    toast.success(`Updated Area Office & Officer assignment for ${updated?.name ?? 'LGA'}`, {
      description: `State Dept CAO: ${values.caoOfficerName} • Area Office: ${values.areaOfficeName}`,
    });
  });

  const handleAddWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLga || !newWardName.trim()) return;
    const ward = await addWardMutation.mutateAsync({
      lgaId: activeLga.id,
      wardName: newWardName,
    });
    setNewWardName('');
    toast.success(`Added ${currentCountry.addressLabels.level3}: ${ward.name}`);
  };

  // 5 Mandatory UI States
  if (!hasPermission('admin.geographies.manage')) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <NoAccessState requiredRoleOrPermission="admin.geographies.manage" />
      </div>
    );
  }

  if (geographyQuery.isLoading) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <LoadingSkeletonState rows={6} />
      </div>
    );
  }

  if (geographyQuery.isError) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <ErrorRetryState
          message="Failed to load geographic hierarchy and Area Office assignments."
          onRetry={() => geographyQuery.refetch()}
        />
      </div>
    );
  }

  if (!bundle || statesForCountry.length === 0) {
    return (
      <div className="space-y-4">
        <AdminSectionNav />
        <EmptyState
          title={`No ${currentCountry.addressLabels.level1} units configured`}
          description={`Seed or add ${currentCountry.addressLabels.level1} and ${currentCountry.addressLabels.level2} units for ${currentCountry.name}.`}
        />
      </div>
    );
  }

  const filteredStates = statesForCountry.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.namedMinistry.toLowerCase().includes(q)
    );
  });

  const level1Plural = pluralizeAddressLabel(currentCountry.addressLabels.level1);
  const level2Plural = pluralizeAddressLabel(currentCountry.addressLabels.level2);
  const level3Plural = pluralizeAddressLabel(currentCountry.addressLabels.level3);

  return (
    <div className="space-y-6">
      <AdminSectionNav />

      <PageHeader
        screenId="SH-11"
        title={`${level1Plural}, ${level2Plural}, ${level3Plural} & Area Offices`}
        description={`Drill down through ${currentCountry.name}'s administrative tree (${currentCountry.addressLabels.level1} › ${currentCountry.addressLabels.level2} › ${currentCountry.addressLabels.level3}) and assign each ${currentCountry.addressLabels.level2}'s Area Office, State Dept CAO, and Federation Cooperative Officer.`}
        actions={
          currentCountry.id === 'NG' ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAll38UnitsBanner((prev) => !prev)}
            >
              <Building2 className="h-3.5 w-3.5" />
              {showAll38UnitsBanner
                ? 'Hide 38 Registration Units Roster'
                : 'Inspect All 38 Nigerian Registration Units'}
            </Button>
          ) : undefined
        }
      />

      {/* Nigeria 38 Registration Units Roster Drawer */}
      {showAll38UnitsBanner && currentCountry.id === 'NG' && (
        <Card className="border-primary/25 bg-primary/[0.02]">
          <CardHeader className="pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              National & State Registration Structure
            </p>
            <CardTitle className="text-base">
              All 38 Cooperative Registration Units in Nigeria (36 States + FCT Abuja + Federal Dept of Cooperatives)
            </CardTitle>
            <CardDescription>
              Unit #38 (Federal Department of Cooperatives, Abuja) registers multi-state and national apex cooperatives.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {NIGERIA_38_REGISTRATION_UNITS_LIST.map((unitName, index) => {
                const isUnit38 = index === 37;
                return (
                  <div
                    key={unitName}
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs ${
                      isUnit38
                        ? 'col-span-2 border-primary/40 bg-primary/10 font-semibold text-primary'
                        : 'border-border bg-card text-foreground'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold text-muted-foreground">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{unitName}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search bar wrapped in semantic <search> */}
      <search aria-label="Search geographic units">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-md">
            <Label htmlFor="geography-search-input" className="sr-only">
              Search {currentCountry.addressLabels.level1} or supervising Ministry
            </Label>
            <Input
              id="geography-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${currentCountry.addressLabels.level1}, code, or supervising Ministry...`}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Active Drill-Down Path:</span>
            <Badge variant="outline" className="font-mono">
              {currentCountry.name} › {activeState?.name ?? '—'} › {activeLga?.name ?? '—'}
            </Badge>
          </div>
        </div>
      </search>

      {filteredStates.length === 0 ? (
        <NoResultsState
          searchQuery={searchTerm}
          onResetFilters={() => setSearchTerm('')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Column 1 (4 cols): Level 1 Units (States / Counties / Regions + Unit #38) */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Level 1 Jurisdiction
              </p>
              <CardTitle className="text-base">
                {level1Plural} & Ministries
              </CardTitle>
              <CardDescription>
                Select a {currentCountry.addressLabels.level1} to inspect its{' '}
                {currentCountry.addressLabels.level2} Area Offices.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {filteredStates.map((stateUnit) => {
                const isSelected = activeState?.id === stateUnit.id;
                return (
                  <button
                    key={stateUnit.id}
                    type="button"
                    onClick={() => {
                      setSelectedStateId(stateUnit.id);
                      const firstLga = (bundle.areaOfficesAndLgas ?? []).find(
                        (l) => l.stateId === stateUnit.id,
                      );
                      if (firstLga) setSelectedLgaId(firstLga.id);
                    }}
                    className={`w-full rounded-lg border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/[0.06] shadow-xs'
                        : 'border-border bg-card hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 min-w-8 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[11px] font-bold">
                          {stateUnit.code}
                        </span>
                        <span className="text-xs font-bold text-foreground">
                          {stateUnit.name}
                        </span>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </div>

                    {stateUnit.isFederalMultiStateUnit && (
                      <div className="mt-2">
                        <Badge variant="info" className="text-[10px]">
                          Unit #38 • Federal Multi-State Jurisdiction
                        </Badge>
                      </div>
                    )}

                    <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                      {stateUnit.namedMinistry}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                      <span>Director: {stateUnit.directorName ?? 'Unassigned'}</span>
                      <span className="font-mono tabular-nums">
                        {stateUnit.directorPhone}
                      </span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Column 2 (4 cols): Level 2 Units (LGAs / Sub-Counties & Area Offices) */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Level 2 Jurisdiction & Area Offices
              </p>
              <CardTitle className="text-base">
                {activeState?.name} — {level2Plural}
              </CardTitle>
              <CardDescription>
                Each {currentCountry.addressLabels.level2} maps to an Area Office, a State Dept CAO, and an Apex Cooperative Officer.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {lgasForState.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                  No {currentCountry.addressLabels.level2} Area Offices seeded for{' '}
                  {activeState?.name}.
                </p>
              ) : (
                lgasForState.map((lga) => {
                  const isSelected = activeLga?.id === lga.id;
                  return (
                    <button
                      key={lga.id}
                      type="button"
                      onClick={() => setSelectedLgaId(lga.id)}
                      className={`w-full rounded-lg border p-3.5 text-left transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/[0.06] shadow-xs'
                          : 'border-border bg-card hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-foreground">
                          {lga.name}
                        </span>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {lga.code}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs font-medium text-primary">
                        {lga.areaOfficeName}
                      </p>
                      <div className="mt-2.5 space-y-1 border-t border-border/60 pt-2 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">State Dept CAO:</span>
                          <span className="font-semibold text-foreground">
                            {lga.caoOfficerName ?? 'Unassigned'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">
                            Federation / Apex Officer:
                          </span>
                          <span className="font-medium text-foreground">
                            {lga.apexOfficerName ?? 'Optional / Not set'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}

              {/* Level 3 Wards list under the selected LGA */}
              {activeLga && (
                <div className="mt-4 rounded-lg border border-border bg-muted/20 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Level 3: {level3Plural} in {activeLga.name}
                    </p>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {wardsForLga.length}
                    </Badge>
                  </div>

                  <ul className="mt-2.5 space-y-1.5">
                    {wardsForLga.map((ward) => (
                      <li
                        key={ward.id}
                        className="flex items-center gap-2 rounded border border-border bg-card px-2.5 py-1.5 text-xs"
                      >
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span className="font-medium">{ward.name}</span>
                      </li>
                    ))}
                  </ul>

                  <form onSubmit={handleAddWard} className="mt-3 flex gap-2">
                    <Label htmlFor="new-ward-name" className="sr-only">
                      Add {currentCountry.addressLabels.level3}
                    </Label>
                    <Input
                      id="new-ward-name"
                      value={newWardName}
                      onChange={(e) => setNewWardName(e.target.value)}
                      placeholder={`New ${currentCountry.addressLabels.level3} name...`}
                      className="h-8 text-xs"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      variant="outline"
                      disabled={addWardMutation.isPending}
                      className="h-8 shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add {currentCountry.addressLabels.level3}
                    </Button>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Column 3 (4 cols): Area Office, State Dept CAO & Federation Cooperative Officer Assignment Form */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Officer & Area Office Assignment
              </p>
              <CardTitle id="cao-assignment-heading" className="text-base">
                {activeLga ? activeLga.name : currentCountry.addressLabels.level2} — Regulatory Desk
              </CardTitle>
              <CardDescription>
                Assign the Area Office contact, the State Department Cooperative Area Officer (CAO) for first-stage registration reviews, and the Federation/Apex LGA Officer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                aria-labelledby="cao-assignment-heading"
                onSubmit={onSubmitOfficerAssignment}
                noValidate
                className="space-y-4"
              >
                <input type="hidden" {...form.register('lgaId')} />

                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    1. Cooperative Area Office Details
                  </legend>

                  <div>
                    <Label htmlFor="areaOfficeName">Area Office Official Title *</Label>
                    <Input
                      id="areaOfficeName"
                      {...form.register('areaOfficeName')}
                      aria-invalid={!!form.formState.errors.areaOfficeName}
                      className="mt-1"
                    />
                    {form.formState.errors.areaOfficeName && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.areaOfficeName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="areaOfficePhone">Area Office Helpdesk Phone *</Label>
                    <Input
                      id="areaOfficePhone"
                      type="tel"
                      {...form.register('areaOfficePhone')}
                      aria-invalid={!!form.formState.errors.areaOfficePhone}
                      className="mt-1 font-mono"
                    />
                    {form.formState.errors.areaOfficePhone && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.areaOfficePhone.message}
                      </p>
                    )}
                  </div>
                </fieldset>

                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    <span>2. State Department CAO (Stage-1 Reviewer)</span>
                  </legend>

                  <div>
                    <Label htmlFor="caoOfficerName">
                      Cooperative Area Officer (CAO) Full Name *
                    </Label>
                    <Input
                      id="caoOfficerName"
                      {...form.register('caoOfficerName')}
                      aria-invalid={!!form.formState.errors.caoOfficerName}
                      className="mt-1"
                    />
                    {form.formState.errors.caoOfficerName && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.caoOfficerName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="caoOfficerEmail">CAO Official Email *</Label>
                    <Input
                      id="caoOfficerEmail"
                      type="email"
                      {...form.register('caoOfficerEmail')}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-invalid={!!form.formState.errors.caoOfficerEmail}
                      className="mt-1 font-mono text-xs"
                    />
                    {form.formState.errors.caoOfficerEmail && (
                      <p className="mt-1 text-xs text-destructive">
                        {form.formState.errors.caoOfficerEmail.message}
                      </p>
                    )}
                  </div>
                </fieldset>

                <fieldset className="space-y-3 rounded-lg border border-border p-3.5">
                  <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    3. Federation / Apex {currentCountry.addressLabels.level2} Officer
                  </legend>

                  <div>
                    <Label htmlFor="apexOfficerName">
                      Federation Cooperative Officer Name (Optional)
                    </Label>
                    <Input
                      id="apexOfficerName"
                      {...form.register('apexOfficerName')}
                      placeholder="e.g. Ms. Kemi Lawal (LASCOFED)"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="apexOfficerEmail">
                      Federation Officer Email (Optional)
                    </Label>
                    <Input
                      id="apexOfficerEmail"
                      type="email"
                      {...form.register('apexOfficerEmail')}
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="officer@apexfederation.coop"
                      className="mt-1 font-mono text-xs"
                    />
                  </div>
                </fieldset>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={assignOfficerMutation.isPending}
                >
                  {assignOfficerMutation.isPending
                    ? 'Saving Assignment...'
                    : 'Save Area Office & Officer Assignment'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Regulator Line Organisational Units: Regional Bureaus & Zone Offices */}
      <Card>
        <CardHeader className="pb-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Supervisory Organisational Units
          </p>
          <CardTitle className="text-base">
            Regional Bureaus &amp; Zone Offices ({currentCountry.name})
          </CardTitle>
          <CardDescription>
            Regional Bureaus and Zone Offices are geographical organisational units that scope supervisory roles (such as Zonal Coordinators and Regional Directors) across clusters of {level2Plural}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {orgUnits
              .filter(
                (u) =>
                  u.countryId === currentCountry.id &&
                  (!u.stateId || u.stateId === activeState?.id),
              )
              .map((unit) => (
                <div
                  key={unit.id}
                  className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        unit.type === 'REGIONAL_BUREAU' ? 'default' : 'secondary'
                      }
                    >
                      {unit.type === 'REGIONAL_BUREAU'
                        ? 'Regional Bureau'
                        : unit.type === 'ZONE_OFFICE'
                          ? 'Zone Office'
                          : 'Area Office'}
                    </Badge>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {unit.code}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {unit.name}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {unit.headquartersLocation}
                  </p>
                  {unit.coordinatorName && (
                    <p className="text-xs text-foreground/85 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
                      {unit.coordinatorName}
                    </p>
                  )}
                  <p className="font-mono text-[11px] text-muted-foreground pt-1">
                    Covers {unit.coveredLgaIds.length} {level2Plural}
                  </p>
                </div>
              ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newOrgName.trim() || !newOrgHq.trim()) return;
              const prefix =
                newOrgType === 'REGIONAL_BUREAU' ? 'RB' : 'ZN';
              const created: RegulatorOrgUnit = {
                id: `ORG-${Date.now()}`,
                countryId: currentCountry.id,
                stateId:
                  newOrgType === 'REGIONAL_BUREAU'
                    ? undefined
                    : activeState?.id,
                type: newOrgType,
                code: `${prefix}-${Math.floor(100 + Math.random() * 900)}`,
                name: newOrgName.trim(),
                headquartersLocation: newOrgHq.trim(),
                coordinatorName: newOrgCoordinator.trim() || undefined,
                coveredLgaIds: activeLga ? [activeLga.id] : [],
                isActive: true,
              };
              setOrgUnits((prev) => [...prev, created]);
              setNewOrgName('');
              setNewOrgHq('');
              setNewOrgCoordinator('');
              toast.success(`Created ${created.name}`, {
                description: `Registered as an active ${
                  newOrgType === 'REGIONAL_BUREAU'
                    ? 'Regional Bureau'
                    : 'Zone Office'
                } under ${currentCountry.name}.`,
              });
            }}
            className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-border p-3.5 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="new-org-type">Unit Type</Label>
              <Select
                value={newOrgType}
                onValueChange={(v) => setNewOrgType(v as RegulatorOrgUnitType)}
              >
                <SelectTrigger id="new-org-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REGIONAL_BUREAU">Regional Bureau</SelectItem>
                  <SelectItem value="ZONE_OFFICE">Zone Office</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="new-org-name">Organisational Unit Name</Label>
              <Input
                id="new-org-name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="e.g. Birnin Gwari Zone Office"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="new-org-hq">Office Location</Label>
              <Input
                id="new-org-hq"
                value={newOrgHq}
                onChange={(e) => setNewOrgHq(e.target.value)}
                placeholder="Town / Secretariat"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <Label htmlFor="new-org-coord">Coordinator (Optional)</Label>
              <Input
                id="new-org-coord"
                value={newOrgCoordinator}
                onChange={(e) => setNewOrgCoordinator(e.target.value)}
                placeholder="Officer Name"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm" className="w-full">
                <Plus className="h-3.5 w-3.5" />
                Add Unit
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
