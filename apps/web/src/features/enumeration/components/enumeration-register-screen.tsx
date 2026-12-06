'use client';

/**
 * Screen ID: EN-01 & EN-02 | Enumeration Dashboard & Kaduna Cooperative Register
 * Kaduna 5 December 2026 Regulator Demo Feature #2 (Screen 1 of 3):
 * - Filterable Kaduna Cooperative Register by LGA, Ward, Cooperative Type, and Regulatory Stage
 * - Live GPS coordinates, Member gender breakdown, and Share Capital in Naira (₦)
 * - Direct actions to launch Area Officer Field Questionnaire Capture or Bulk Excel/CSV Import
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  MapPin,
  Plus,
  Search,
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
  NoResultsState,
  PageHeader,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  SEED_AREA_OFFICES,
  SEED_LEVEL3_UNITS,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  type KadunaCooperativeRecord,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';

export function EnumerationRegisterScreen() {
  const { hasPermission } = usePermissions();
  const canCreateEntry = hasPermission('enumeration.entry');
  const canManageFieldBuilder = hasPermission('enumeration.field_builder.manage');
  const {
    activeCountry,
    activeStateId,
    activeLgaId,
    setGeographyScope,
  } = useContextScopeStore();
  const { cooperatives } = useKadunaDemoStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedWardId, setSelectedWardId] = React.useState<string>('ALL');
  const [selectedType, setSelectedType] = React.useState<string>('ALL');
  const [selectedChannel, setSelectedChannel] = React.useState<string>('ALL');
  const [inspectedCoop, setInspectedCoop] =
    React.useState<KadunaCooperativeRecord | null>(cooperatives[0] ?? null);

  const kadunaLgas = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter(
        (n) =>
          n.countryId === activeCountry.id &&
          (!activeStateId || activeStateId === 'ALL' || n.stateId === activeStateId),
      ),
    [activeCountry.id, activeStateId],
  );

  const wardsForLga = React.useMemo(
    () =>
      SEED_LEVEL3_UNITS.filter((n) =>
        !activeLgaId || activeLgaId === 'ALL'
          ? kadunaLgas.some((l) => l.id === n.level2Id)
          : n.level2Id === activeLgaId,
      ),
    [activeLgaId, kadunaLgas],
  );

  const filteredCooperatives = React.useMemo(() => {
    return cooperatives.filter((coop) => {
      if (
        !matchesContextScope(
          coop.stateId,
          activeCountry.id,
          activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
        )
      ) {
        return false;
      }
      if (activeLgaId && activeLgaId !== 'ALL' && coop.lgaId !== activeLgaId) {
        return false;
      }
      if (selectedWardId && selectedWardId !== 'ALL' && coop.wardId !== selectedWardId) {
        return false;
      }
      if (selectedType !== 'ALL' && coop.cooperativeType !== selectedType) {
        return false;
      }
      if (selectedChannel !== 'ALL' && coop.captureChannel !== selectedChannel) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = coop.name.toLowerCase().includes(q);
        const matchCode = coop.enumerationCode.toLowerCase().includes(q);
        const matchReg = coop.registrationNumber.toLowerCase().includes(q);
        const matchWard = coop.wardName.toLowerCase().includes(q);
        const matchLga = coop.lgaName.toLowerCase().includes(q);
        return matchName || matchCode || matchReg || matchWard || matchLga;
      }
      return true;
    });
  }, [
    cooperatives,
    activeCountry.id,
    activeStateId,
    activeLgaId,
    selectedWardId,
    selectedType,
    selectedChannel,
    searchQuery,
  ]);

  React.useEffect(() => {
    if (
      !inspectedCoop ||
      !filteredCooperatives.some((c) => c.id === inspectedCoop.id)
    ) {
      setInspectedCoop(filteredCooperatives[0] ?? null);
    }
  }, [filteredCooperatives, inspectedCoop]);

  const totalMembers = filteredCooperatives.reduce(
    (sum, c) => sum + c.totalMembers,
    0,
  );
  const totalFemaleMembers = filteredCooperatives.reduce(
    (sum, c) => sum + c.femaleMembers,
    0,
  );
  const totalShareCapital = filteredCooperatives.reduce(
    (sum, c) => sum + c.shareCapitalNaira,
    0,
  );
  const totalSavings = filteredCooperatives.reduce(
    (sum, c) => sum + c.totalSavingsNaira,
    0,
  );

  const resetFilters = () => {
    setSearchQuery('');
    setGeographyScope({ stateId: 'NG-KD', lgaId: 'ALL' });
    setSelectedWardId('ALL');
    setSelectedType('ALL');
    setSelectedChannel('ALL');
  };

  return (
    <RequirePermission anyPermissions={['enumeration.view', 'enumeration.entry']}>
    <div className="space-y-6" data-screen-id="EN-01">
      <PageHeader
        screenId="EN-01"
        title="Cooperative Enumeration & Field Census Register"
        description="Kaduna State baseline census of cooperative societies captured by Area Officers via GPS field questionnaires and bulk LGA Excel/CSV imports."
        statusLabel={`${filteredCooperatives.length} Societies in Scope`}
        statusTone="success"
        actions={
          canCreateEntry || canManageFieldBuilder ? (
            <div className="flex flex-wrap items-center gap-2">
              {canManageFieldBuilder && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/coophub/enumeration/field-builder">
                    Field Builder
                  </Link>
                </Button>
              )}
              {canCreateEntry && (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/coophub/enumeration/distribution">
                      Distribute Form
                    </Link>
                  </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/enumeration/workbench">
                  <ShieldCheck className="me-1.5 h-4 w-4 text-primary" />
                  Data Clerk OCR &amp; DB Governance
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/enumeration/import">
                  <FileSpreadsheet className="me-1.5 h-4 w-4 text-primary" />
                  Bulk Excel / CSV Import
                </Link>
              </Button>
                  <Button asChild size="sm">
                    <Link href="/coophub/enumeration/questionnaire">
                      <Plus className="me-1.5 h-4 w-4" />
                      Capture Field Questionnaire
                    </Link>
                  </Button>
                </>
              )}
            </div>
          ) : undefined
        }
      />

      {/* Unified 4-Column Hairline KPI Strip */}
      <section
        aria-label="Enumeration Summary Metrics"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-5">
            <span className="text-xs font-medium text-muted-foreground">
              Enumerated Societies
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {filteredCooperatives.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              100% GPS geotagged across Kaduna LGAs
            </p>
          </div>

          <div className="p-5">
            <span className="text-xs font-medium text-muted-foreground">
              Enumerated Cooperators
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {totalMembers.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Female inclusion:{' '}
              <span className="font-mono font-semibold text-foreground">
                {totalMembers > 0
                  ? Math.round((totalFemaleMembers / totalMembers) * 100)
                  : 0}
                %
              </span>{' '}
              ({totalFemaleMembers.toLocaleString()} women)
            </p>
          </div>

          <div className="p-5">
            <span className="text-xs font-medium text-muted-foreground">
              Paid-Up Share Capital
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {formatCurrency(
                totalShareCapital,
                activeCountry.currencySymbol,
                0,
              )}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Verified against primary settlement banks
            </p>
          </div>

          <div className="p-5">
            <span className="text-xs font-medium text-muted-foreground">
              Mobilized Member Savings
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {formatCurrency(totalSavings, activeCountry.currencySymbol, 0)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ready for Coopatrix SACCO ledger onboarding
            </p>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <search
        aria-label="Filter Kaduna Enumeration Register"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cooperative name, code, LGA or ward..."
              className="h-9 ps-9 text-xs"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              value={activeLgaId ?? 'ALL'}
              onValueChange={(val) => {
                setGeographyScope({
                  stateId: activeStateId === 'ALL' ? 'NG-KD' : activeStateId,
                  lgaId: val,
                });
                setSelectedWardId('ALL');
              }}
            >
              <SelectTrigger
                aria-label="Filter by Local Government Area"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All LGAs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  All {activeCountry.addressLabels.level2}s
                </SelectItem>
                {kadunaLgas.map((lga) => (
                  <SelectItem key={lga.id} value={lga.id}>
                    {lga.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={selectedWardId}
              onValueChange={(val) => setSelectedWardId(val)}
            >
              <SelectTrigger aria-label="Filter by Ward" className="h-9 text-xs">
                <SelectValue placeholder="All Wards" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">
                  All {activeCountry.addressLabels.level3}s
                </SelectItem>
                {wardsForLga.map((ward) => (
                  <SelectItem key={ward.id} value={ward.id}>
                    {ward.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={selectedType}
              onValueChange={(val) => setSelectedType(val)}
            >
              <SelectTrigger
                aria-label="Filter by Cooperative Type"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All Sector Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Cooperative Types</SelectItem>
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
                <SelectItem value="Artisans & Crafts Cooperative">
                  Artisans & Crafts Cooperative
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={selectedChannel}
              onValueChange={(val) => setSelectedChannel(val)}
            >
              <SelectTrigger
                aria-label="Filter by Capture Channel"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All Capture Channels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Capture Channels</SelectItem>
                <SelectItem value="Area Officer Field Tablet">
                  Area Officer Field Tablet
                </SelectItem>
                <SelectItem value="Bulk Excel/CSV Import">
                  Bulk Excel/CSV Import
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </search>

      {/* Main Content: Table + Selected Cooperative Inspector */}
      {filteredCooperatives.length === 0 ? (
        <NoResultsState
          searchQuery={searchQuery || 'Selected LGA / Ward filters'}
          onResetFilters={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 8 Cols: Enumeration Register Table */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Kaduna State Enumerated Cooperatives ({filteredCooperatives.length})
              </h2>
              <span className="text-xs text-muted-foreground">
                Click any row to inspect GPS & trustees
              </span>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Kaduna State Enumerated Cooperatives"
              className="overflow-x-auto"
            >
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 ps-3 pe-2 text-start">
                      Cooperative & Enumeration Ref
                    </th>
                    <th className="px-2.5 py-3 text-start">
                      LGA, Ward & GPS Fix
                    </th>
                    <th className="px-2.5 py-3 text-end">Members (M / F)</th>
                    <th className="px-2.5 py-3 text-end">Share Capital</th>
                    <th className="py-3 ps-2 pe-3 text-start">Channel & Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCooperatives.map((coop) => {
                    const isSelected = inspectedCoop?.id === coop.id;
                    return (
                      <tr
                        key={coop.id}
                        onClick={() => setInspectedCoop(coop)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-primary/10'
                            : 'hover:bg-card-subtle/60'
                        }`}
                      >
                        <th
                          scope="row"
                          className="py-3.5 ps-3 pe-2 text-start font-medium text-foreground"
                        >
                          <div className="flex items-start gap-2">
                            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold">
                                  {coop.name}
                                </span>
                              </div>
                              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                {coop.enumerationCode} · {coop.cooperativeType}
                              </p>
                            </div>
                          </div>
                        </th>
                        <td className="px-2.5 py-3.5">
                          <p className="font-semibold text-foreground">
                            {coop.lgaName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {coop.wardName}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] text-primary">
                            <MapPin className="h-3 w-3" />
                            {coop.gpsLatitude}, {coop.gpsLongitude}
                          </p>
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                          <span className="font-bold text-foreground">
                            {coop.totalMembers}
                          </span>
                          <p className="text-[10px] text-muted-foreground">
                            {coop.maleMembers}M · {coop.femaleMembers}F
                          </p>
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                          <span className="font-semibold text-foreground">
                            {formatCurrency(
                              coop.shareCapitalNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </span>
                          <p className="text-[10px] text-muted-foreground">
                            Savings:{' '}
                            {formatCurrency(
                              coop.totalSavingsNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </p>
                        </td>
                        <td className="py-3.5 ps-2 pe-3">
                          {(() => {
                            const govMeta = deriveCooperativeGovernanceMeta(coop);
                            return (
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  <StatusBadge
                                    label={govMeta.lifecycleStatus}
                                    tone={
                                      govMeta.lifecycleStatus === 'Active'
                                        ? 'success'
                                        : govMeta.lifecycleStatus ===
                                            'Enumerated / Provisional'
                                          ? 'info'
                                          : 'warning'
                                    }
                                  />
                                  <span className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                                    {govMeta.ratingGrade}
                                  </span>
                                </div>
                                <p className="text-[10px] text-muted-foreground">
                                  {govMeta.kycStage} · {coop.captureChannel}
                                </p>
                              </div>
                            );
                          })()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 4 Cols: Field Enumeration Record Dossier Inspector */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-4">
            {inspectedCoop ? (
              <div className="space-y-4">
                <div className="border-b border-border pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      {inspectedCoop.enumerationCode}
                    </span>
                    <StatusBadge
                      label={inspectedCoop.registrationStage}
                      tone={
                        inspectedCoop.registrationStage ===
                        'Approved & Certificate Issued'
                          ? 'success'
                          : 'warning'
                      }
                    />
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-foreground">
                    {inspectedCoop.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {inspectedCoop.physicalAddress}
                  </p>
                </div>

                {/* GPS & Geotag Card */}
                <div className="rounded-xl border border-border/80 bg-card-subtle/50 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      Verified Field GPS Coordinates
                    </span>
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Accuracy ±3.2m
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs font-bold text-primary">
                    {inspectedCoop.gpsLatitude} · {inspectedCoop.gpsLongitude}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Jurisdiction: {inspectedCoop.stateName} →{' '}
                    {inspectedCoop.lgaName} → {inspectedCoop.wardName}
                  </p>
                </div>

                {/* Demographics & Financials */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-border/80 p-3">
                    <span className="text-[11px] text-muted-foreground">
                      Total Members
                    </span>
                    <p className="mt-1 font-mono text-base font-bold text-foreground">
                      {inspectedCoop.totalMembers}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {inspectedCoop.maleMembers} Male ·{' '}
                      {inspectedCoop.femaleMembers} Female
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/80 p-3">
                    <span className="text-[11px] text-muted-foreground">
                      Settlement Bank
                    </span>
                    <p className="mt-1 font-semibold text-foreground">
                      {inspectedCoop.primaryBankName}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Acct: {inspectedCoop.accountNumberMasked}
                    </p>
                  </div>
                </div>

                {/* Principal Trustees */}
                <div>
                  <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Enumerated Principal Officers
                  </h4>
                  <div className="divide-y divide-border rounded-xl border border-border/80">
                    {inspectedCoop.trustees.map((tr) => (
                      <div
                        key={tr.id}
                        className="flex items-center justify-between px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {tr.fullName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {tr.role} · NIN: <span className="font-mono">{tr.nationalIdNumber}</span>
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {tr.phone}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Metadata */}
                <div className="rounded-xl bg-card-subtle/60 p-3 text-[11px] text-muted-foreground">
                  <p>
                    Captured by:{' '}
                    <strong className="text-foreground">
                      {inspectedCoop.enumeratedByOfficer}
                    </strong>
                  </p>
                  <p className="mt-0.5">
                    Timestamp:{' '}
                    <span className="font-mono">
                      {formatDisplayDate(
                        inspectedCoop.enumeratedAt,
                        'dd MMM yyyy · HH:mm',
                      )}
                    </span>
                  </p>
                </div>

                {/* Next Step Demo Flow Buttons */}
                <div className="flex flex-col gap-2 pt-1">
                  <Button asChild size="sm" className="w-full">
                    <Link href="/coophub/registration">
                      <CheckCircle2 className="me-1.5 h-4 w-4" />
                      Proceed to Registration & Approval →
                    </Link>
                  </Button>
                  {inspectedCoop.registrationStage ===
                    'Approved & Certificate Issued' && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Link href="/coophub/certification">
                        <ShieldCheck className="me-1.5 h-4 w-4 text-primary" />
                        View Official QR Registration Certificate
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
    </RequirePermission>
  );
}
