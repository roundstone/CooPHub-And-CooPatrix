'use client';

/**
 * Screen ID: EN-12 | Bulk Excel / CSV Cooperative Enumeration Import Wizard
 * Interactive 3-Step Multi-Page Wizard:
 * - Step 1: Select or Upload Excel (.xlsx) / CSV Spreadsheet & Configure Duplicate Handling Policy
 * - Step 2: Map & Verify Spreadsheet Columns to Cooperative Registry Fields
 * - Step 3: Row-Level Validation Preview, Duplicate Check & Commit to Register
 */

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import {
  SEED_STATES_OR_REGIONS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type CooperativeCategory,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

interface BulkCooperativeRow {
  rowNumber: number;
  name: string;
  cooperativeType: CooperativeCategory;
  lgaId: string;
  lgaName: string;
  wardId: string;
  wardName: string;
  physicalAddress: string;
  gpsLatitude: string;
  gpsLongitude: string;
  maleMembers: number;
  femaleMembers: number;
  shareCapitalNaira: number;
  totalSavingsNaira: number;
  primaryBankName: string;
  presidentName: string;
  presidentPhone: string;
  secretaryName: string;
  treasurerName: string;
  executiveElectionDate: string;
  tenureDaysRemaining: number;
}

const DEFAULT_BATCH_ROWS: BulkCooperativeRow[] = [
  {
    rowNumber: 1,
    name: 'Narayi Women Shea Butter & Groundnut Oil Processors Cooperative Ltd',
    cooperativeType: 'Women & Youth Enterprise Cooperative',
    lgaId: 'NG-KD-CHIKUN',
    lgaName: 'Chikun LGA',
    wardId: 'WRD-CHK-02',
    wardName: 'Narayi Ward',
    physicalAddress: 'No. 8 Bayan Dutse Street, Narayi High Cost, Chikun LGA',
    gpsLatitude: '10.4912° N',
    gpsLongitude: '7.4631° E',
    maleMembers: 12,
    femaleMembers: 138,
    shareCapitalNaira: 15000000,
    totalSavingsNaira: 32400000,
    primaryBankName: 'Zenith Bank Plc',
    presidentName: 'Mrs. Rhoda Markus',
    presidentPhone: '+234 803 771 2904',
    secretaryName: 'Mrs. Grace Bitrus',
    treasurerName: 'Hajiya Salamatu Umar',
    executiveElectionDate: '2025-03-14',
    tenureDaysRemaining: 467,
  },
  {
    rowNumber: 2,
    name: 'Hanwa Zaria Poultry & Hatchery Outgrowers Cooperative Society Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    lgaId: 'NG-KD-SABON',
    lgaName: 'Sabon Gari LGA',
    wardId: 'WRD-SBG-02',
    wardName: 'Hanwa / Muchia Ward',
    physicalAddress: 'Plot 14 Hanwa Low-Cost Bypass, Sabon Gari, Zaria',
    gpsLatitude: '11.1244° N',
    gpsLongitude: '7.7052° E',
    maleMembers: 85,
    femaleMembers: 65,
    shareCapitalNaira: 18750000,
    totalSavingsNaira: 41200000,
    primaryBankName: 'First Bank of Nigeria Limited',
    presidentName: 'Alhaji Murtala Suleiman',
    presidentPhone: '+234 806 318 9021',
    secretaryName: 'Mallam Bello Yahaya',
    treasurerName: 'Mr. Solomon Danjuma',
    executiveElectionDate: '2024-01-20',
    tenureDaysRemaining: 48,
  },
  {
    rowNumber: 3,
    name: 'Kakuri Gwari Industrial Technicians & Welders Multipurpose Cooperative Ltd',
    cooperativeType: 'Artisans & Crafts Cooperative',
    lgaId: 'NG-KD-SOUTH',
    lgaName: 'Kaduna South LGA',
    wardId: 'WRD-KDS-02',
    wardName: 'Kakuri Gwari Ward',
    physicalAddress: '31 Textile Road, Kakuri Industrial Layout, Kaduna South',
    gpsLatitude: '10.4590° N',
    gpsLongitude: '7.4198° E',
    maleMembers: 114,
    femaleMembers: 26,
    shareCapitalNaira: 16800000,
    totalSavingsNaira: 29900000,
    primaryBankName: 'United Bank for Africa (UBA) Plc',
    presidentName: 'Engr. Gideon Bulus',
    presidentPhone: '+234 802 910 3384',
    secretaryName: 'Mr. Peter Kazah',
    treasurerName: 'Mallam Idris Sani',
    executiveElectionDate: '2025-07-02',
    tenureDaysRemaining: 577,
  },
  {
    rowNumber: 4,
    name: 'Turunku Mechanized Soybean & Maize Farmers Cooperative Society Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    lgaId: 'NG-KD-IGABI',
    lgaName: 'Igabi LGA',
    wardId: 'WRD-IGB-02',
    wardName: 'Turunku / Rigasa Ward',
    physicalAddress: 'Main Grain Market Square, Turunku Town, Igabi LGA',
    gpsLatitude: '10.8014° N',
    gpsLongitude: '7.5920° E',
    maleMembers: 132,
    femaleMembers: 88,
    shareCapitalNaira: 22000000,
    totalSavingsNaira: 47500000,
    primaryBankName: 'Jaiz Bank',
    presidentName: 'Mallam Haruna Isa',
    presidentPhone: '+234 803 442 6719',
    secretaryName: 'Alhaji Lawal Garba',
    treasurerName: 'Hajiya Maryam Audu',
    executiveElectionDate: '2023-11-10',
    tenureDaysRemaining: -22,
  },
];

interface ColumnMappingItem {
  id: string;
  targetField: string;
  required: boolean;
  selectedHeader: string;
  availableHeaders: string[];
  samplePreview: string;
  autoAliasMatched?: boolean;
}

const INITIAL_COLUMN_MAPPINGS: ColumnMappingItem[] = [
  {
    id: 'col-name',
    targetField: 'Cooperative Society Legal Name',
    required: true,
    selectedHeader: 'COOP_LEGAL_NAME',
    availableHeaders: ['COOP_LEGAL_NAME', 'SOCIETY_TITLE', 'REGISTERED_NAME'],
    samplePreview: 'Narayi Women Shea Butter & Groundnut Oil Processors...',
  },
  {
    id: 'col-type',
    targetField: 'Cooperative Sector / Category',
    required: true,
    selectedHeader: 'SECTOR_CATEGORY',
    availableHeaders: ['SECTOR_CATEGORY', 'COOP_TYPE', 'PRIMARY_ACTIVITY'],
    samplePreview: 'Women & Youth Enterprise Cooperative',
  },
  {
    id: 'col-lga',
    targetField: 'Local Government Area',
    required: true,
    selectedHeader: 'LGA_NAME',
    availableHeaders: ['LGA_NAME', 'LGA_CODE', 'AREA_OFFICE'],
    samplePreview: 'Chikun LGA / Sabon Gari LGA / Kaduna South LGA',
  },
  {
    id: 'col-ward',
    targetField: 'Electoral / Administrative Ward',
    required: true,
    selectedHeader: 'WARD_NAME',
    availableHeaders: ['WARD_NAME', 'WARD_CODE', 'COMMUNITY_WARD'],
    samplePreview: 'Narayi Ward / Hanwa / Kakuri Gwari / Turunku',
  },
  {
    id: 'col-gps',
    targetField: 'WGS84 Geolocation Coordinates',
    required: true,
    selectedHeader: 'GPS_LAT_LNG',
    availableHeaders: ['GPS_LAT_LNG', 'GEOTAG_COORDS', 'LATITUDE_LONGITUDE'],
    samplePreview: '10.4912° N, 7.4631° E',
  },
  {
    id: 'col-members',
    targetField: 'Male & Female Member Breakdown',
    required: true,
    selectedHeader: 'MALE_FEMALE_COUNT',
    availableHeaders: ['MALE_FEMALE_COUNT', 'MEMBER_CENSUS', 'TOTAL_COOPERATORS'],
    samplePreview: '12 Male · 138 Female (150 Total)',
  },
  {
    id: 'col-capital',
    targetField: 'Paid-Up Share Capital & Savings',
    required: true,
    selectedHeader: 'PAID_SHARE_CAPITAL_NGN',
    availableHeaders: ['PAID_SHARE_CAPITAL_NGN', 'SHARE_EQUITY', 'CAPITAL_BASE'],
    samplePreview: '₦15,000,000',
  },
  {
    id: 'col-president',
    targetField: 'Board of Trustees — President Full Name',
    required: true,
    selectedHeader: 'PRESDNT',
    availableHeaders: ['PRESDNT', 'PRESIDENT_FULL_CONTACT', 'CHAIRPERSON_NAME'],
    samplePreview: 'Mrs. Rhoda Markus (+234 803 771 2904)',
    autoAliasMatched: true,
  },
  {
    id: 'col-secretary',
    targetField: 'Board of Trustees — General Secretary Full Name',
    required: true,
    selectedHeader: 'SECRTRY',
    availableHeaders: ['SECRTRY', 'SECRETARY_NAME', 'GENERAL_SECRETARY'],
    samplePreview: 'Mrs. Grace Bitrus',
    autoAliasMatched: true,
  },
  {
    id: 'col-treasurer',
    targetField: 'Board of Trustees — Treasurer Full Name',
    required: true,
    selectedHeader: 'TRESRER',
    availableHeaders: ['TRESRER', 'TREASURER_NAME', 'FINANCIAL_TRUSTEE'],
    samplePreview: 'Hajiya Salamatu Umar',
    autoAliasMatched: true,
  },
  {
    id: 'col-election',
    targetField: 'Executive Election Date (Tenure Countdown)',
    required: true,
    selectedHeader: 'EXEC_ELECTION_DATE',
    availableHeaders: ['EXEC_ELECTION_DATE', 'ELCT_DT', 'SWEARING_IN_DATE'],
    samplePreview: '14 Mar 2025 (Auto-tracks 2-year executive tenure)',
    autoAliasMatched: true,
  },
];

const WIZARD_STEPS = [
  {
    step: 1,
    title: 'Upload Source File',
    subtitle: 'Select spreadsheet & duplicate policy',
  },
  {
    step: 2,
    title: 'Map & Verify Columns',
    subtitle: 'Match spreadsheet headers to registry fields',
  },
  {
    step: 3,
    title: 'Validate & Commit',
    subtitle: 'Inspect parsed rows and import to register',
  },
] as const;

export function EnumerationImportScreen() {
  const router = useRouter();
  const { activeCountry, activeStateId } = useContextScopeStore();
  const activeStateName =
    SEED_STATES_OR_REGIONS.find((s) => s.id === activeStateId)?.name ??
    `All ${activeCountry.addressLabels.level1}s`;
  const { cooperatives, importBulkCooperatives } = useKadunaDemoStore();

  const [currentStep, setCurrentStep] = React.useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = React.useState<string>(
    'Kaduna_Ministry_LGA_Enumeration_Batch_Nov2026.xlsx',
  );
  const [fileSizeLabel, setFileSizeLabel] = React.useState<string>('148 KB · 4 Cooperative Rows Detected');
  const [duplicatePolicy, setDuplicatePolicy] = React.useState<string>('SKIP');
  const [columnMappings, setColumnMappings] = React.useState<ColumnMappingItem[]>(
    INITIAL_COLUMN_MAPPINGS,
  );
  const [selectedRowNumbers, setSelectedRowNumbers] = React.useState<number[]>(
    DEFAULT_BATCH_ROWS.map((r) => r.rowNumber),
  );

  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);

  const existingNames = React.useMemo(
    () => new Set(cooperatives.map((c) => c.name.toLowerCase().trim())),
    [cooperatives],
  );

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setCurrentStep(nextStep);
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const sizeKb = Math.max(12, Math.round(file.size / 1024));
      setFileSizeLabel(`${sizeKb} KB · ${DEFAULT_BATCH_ROWS.length} Cooperative Rows Detected`);
      toast.success(
        `Loaded ${file.name}. Proceed to Step 2 to verify column mappings.`,
      );
    }
  };

  const handleMappingChange = (id: string, newHeader: string) => {
    setColumnMappings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selectedHeader: newHeader } : item,
      ),
    );
  };

  const toggleRowSelection = (rowNumber: number) => {
    setSelectedRowNumbers((prev) =>
      prev.includes(rowNumber)
        ? prev.filter((n) => n !== rowNumber)
        : [...prev, rowNumber],
    );
  };

  const handleCommitBatch = () => {
    const rowsToImport = DEFAULT_BATCH_ROWS.filter((r) =>
      selectedRowNumbers.includes(r.rowNumber),
    );
    if (rowsToImport.length === 0) {
      toast.error('Select at least one row to commit to the register.');
      return;
    }

    const importedCount = importBulkCooperatives(rowsToImport);
    if (importedCount > 0) {
      toast.success(
        `Successfully imported ${importedCount} cooperatives into the Enumeration Register.`,
      );
    } else {
      toast.info(
        'Selected rows are already present in the Enumeration Register.',
      );
    }
    router.push('/coophub/enumeration');
  };

  return (
    <RequirePermission permission="enumeration.entry">
    <div className="space-y-6" data-screen-id="EN-12">
      <PageHeader
        screenId="EN-12"
        title="Bulk Excel / CSV Cooperative Enumeration Import"
        description="Upload Ministry or Area Office spreadsheets, verify column mappings, and commit societies in batch."
        statusLabel={`Step ${currentStep} of 3`}
        statusTone="info"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                toast.success(
                  'Downloaded Cooperative_Enumeration_Standard_Template.xlsx',
                )
              }
            >
              <Download className="me-1.5 h-3.5 w-3.5" />
              Download Excel Template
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

      {/* Accessible Multi-Step Progress Stepper */}
      <nav
        aria-label="Bulk import progress"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {WIZARD_STEPS.map((item) => {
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

      {/* STEP 1: Upload Source Spreadsheet & Configure Policy */}
      {currentStep === 1 && (
        <section
          aria-labelledby="step-1-heading"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6"
        >
          <div className="border-b border-border/70 pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
              Step 1 of 3 · Source File & Import Rules
            </span>
            <h2
              id="step-1-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
            >
              Upload Area Office Excel (.xlsx) or CSV File
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select the enumeration spreadsheet prepared by your Area Office data clerks and choose how duplicate cooperative names should be handled.
            </p>
          </div>

          <label
            htmlFor="bulk-file-input"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/35 bg-primary/5 p-8 text-center transition-colors hover:bg-primary/10"
          >
            <UploadCloud className="h-10 w-10 text-primary" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Selected Spreadsheet:{' '}
              <span className="font-mono text-primary">{fileName}</span>
            </p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {fileSizeLabel}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Click anywhere in this box to browse and upload a different `.xlsx` or `.csv` file
            </p>
            <input
              id="bulk-file-input"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Target Jurisdiction
              </label>
              <div className="flex h-10 items-center rounded-lg border border-border bg-card-subtle px-3 text-xs font-medium text-foreground">
                {activeCountry.name} ({activeCountry.isoCode}) → {activeStateName}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Duplicate Record Policy
              </label>
              <Select
                value={duplicatePolicy}
                onValueChange={(val) => setDuplicatePolicy(val)}
              >
                <SelectTrigger
                  aria-label="Duplicate Record Policy"
                  className="h-10 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SKIP">
                    Skip rows matching existing registered societies
                  </SelectItem>
                  <SelectItem value="FLAG">
                    Import and flag potential duplicates for Area Officer review
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border/70 pt-4">
            <Button
              type="button"
              onClick={() => goToStep(2)}
              enterKeyHint="next"
            >
              Continue to Column Mapping
              <ArrowRight className="ms-1.5 h-4 w-4" />
            </Button>
          </div>
        </section>
      )}

      {/* STEP 2: Interactive Column Mapping Verification */}
      {currentStep === 2 && (
        <section
          aria-labelledby="step-2-heading"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Step 2 of 3 · Schema & Header Alignment
              </span>
              <h2
                id="step-2-heading"
                ref={stepHeadingRef}
                tabIndex={-1}
                className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
              >
                Map Spreadsheet Columns to Registry Fields
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Confirm that each column header from <span className="font-mono font-medium text-foreground">{fileName}</span> maps to the correct CooPHuB Enumeration field.
              </p>
            </div>
            <StatusBadge
              label={`${columnMappings.length} / ${columnMappings.length} Required Fields Mapped`}
              tone="success"
            />
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-xs text-foreground">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              Smart Header Alias Dictionary Active:
            </span>{' '}
            Legacy spreadsheet shorthand headers from Excel (.xlsx) and CSV files are automatically translated into human-friendly Board of Trustees fields (President, General Secretary, Treasurer) and linked to the Regulator Executive Tenure Countdown tracker.
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Spreadsheet column mappings"
            className="overflow-x-auto"
          >
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 ps-3 pe-2 text-start">
                    CooPHuB Registry Field
                  </th>
                  <th className="px-3 py-3 text-start">
                    Source Spreadsheet Column Header
                  </th>
                  <th className="px-3 py-3 text-start">
                    Row #1 Sample Value Preview
                  </th>
                  <th className="py-3 ps-2 pe-3 text-end">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {columnMappings.map((col) => (
                  <tr key={col.id} className="hover:bg-card-subtle/40">
                    <th
                      scope="row"
                      className="py-3 ps-3 pe-2 text-start font-semibold text-foreground"
                    >
                      {col.targetField}{' '}
                      {col.required && (
                        <span className="text-destructive">*</span>
                      )}
                    </th>
                    <td className="px-3 py-3">
                      <Select
                        value={col.selectedHeader}
                        onValueChange={(val) =>
                          handleMappingChange(col.id, val)
                        }
                      >
                        <SelectTrigger
                          aria-label={`Map column for ${col.targetField}`}
                          className="h-8 w-56 font-mono text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {col.availableHeaders.map((header) => (
                            <SelectItem
                              key={header}
                              value={header}
                              className="font-mono text-xs"
                            >
                              {header}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                      {col.samplePreview}
                    </td>
                    <td className="py-3 ps-2 pe-3 text-end">
                      <StatusBadge
                        label={
                          col.autoAliasMatched ? 'Auto-Aliased' : 'Matched'
                        }
                        tone="success"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => goToStep(1)}
              enterKeyHint="previous"
            >
              <ArrowLeft className="me-1.5 h-4 w-4" />
              Previous: Source File
            </Button>
            <Button
              type="button"
              onClick={() => goToStep(3)}
              enterKeyHint="next"
            >
              Validate Rows & Preview Batch
              <ArrowRight className="ms-1.5 h-4 w-4" />
            </Button>
          </div>
        </section>
      )}

      {/* STEP 3: Row-Level Validation Preview & Commit */}
      {currentStep === 3 && (
        <section
          aria-labelledby="step-3-heading"
          className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                Step 3 of 3 · Validation & Batch Commit
              </span>
              <h2
                id="step-3-heading"
                ref={stepHeadingRef}
                tabIndex={-1}
                className="mt-0.5 text-base font-semibold text-foreground focus:outline-none"
              >
                Parsed Cooperatives Ready for Import ({selectedRowNumbers.length} of{' '}
                {DEFAULT_BATCH_ROWS.length} Selected)
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Review row validation and uncheck any society you wish to exclude before committing to the register.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge
                label="0 Schema Errors · All GPS Coordinates Valid"
                tone="success"
              />
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Parsed cooperative rows ready for import"
            className="overflow-x-auto"
          >
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 ps-3 pe-2 text-start">Include</th>
                  <th className="px-2.5 py-3 text-start">
                    Cooperative Legal Name & Sector
                  </th>
                  <th className="px-2.5 py-3 text-start">
                    {activeCountry.addressLabels.level2},{' '}
                    {activeCountry.addressLabels.level3} &amp; GPS Coordinates
                  </th>
                  <th className="px-2.5 py-3 text-end">Members</th>
                  <th className="px-2.5 py-3 text-end">Share Capital</th>
                  <th className="px-2.5 py-3 text-start">
                    Board of Trustees &amp; Tenure Countdown
                  </th>
                  <th className="py-3 ps-2 pe-3 text-start">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DEFAULT_BATCH_ROWS.map((row) => {
                  const alreadyImported = existingNames.has(
                    row.name.toLowerCase().trim(),
                  );
                  const isChecked = selectedRowNumbers.includes(row.rowNumber);
                  return (
                    <tr
                      key={row.rowNumber}
                      className={`transition-colors ${
                        isChecked
                          ? 'hover:bg-card-subtle/50'
                          : 'opacity-50 bg-card-subtle/20'
                      }`}
                    >
                      <td className="py-3.5 ps-3 pe-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleRowSelection(row.rowNumber)}
                          aria-label={`Include row ${row.rowNumber} ${row.name}`}
                          className="h-4 w-4 cursor-pointer rounded border-border accent-primary"
                        />
                      </td>
                      <th
                        scope="row"
                        className="px-2.5 py-3.5 text-start font-medium text-foreground"
                      >
                        <div className="flex items-start gap-2">
                          <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <div>
                            <p className="font-semibold">{row.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {row.cooperativeType} · {row.primaryBankName}
                            </p>
                          </div>
                        </div>
                      </th>
                      <td className="px-2.5 py-3.5">
                        <p className="font-semibold text-foreground">
                          {row.lgaName} · {row.wardName}
                        </p>
                        <p className="font-mono text-[10px] text-primary">
                          {row.gpsLatitude}, {row.gpsLongitude}
                        </p>
                      </td>
                      <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                        <span className="font-bold text-foreground">
                          {row.maleMembers + row.femaleMembers}
                        </span>
                        <p className="text-[10px] text-muted-foreground">
                          {row.maleMembers}M / {row.femaleMembers}F
                        </p>
                      </td>
                      <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold">
                        {formatCurrency(
                          row.shareCapitalNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </td>
                      <td className="px-2.5 py-3.5">
                        <p className="font-medium text-foreground">
                          Pres: {row.presidentName}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Sec: {row.secretaryName} · Treas: {row.treasurerName}
                        </p>
                        <p
                          className={`mt-0.5 font-mono text-[10px] font-semibold ${
                            row.tenureDaysRemaining < 0
                              ? 'text-destructive'
                              : row.tenureDaysRemaining <= 60
                                ? 'text-amber-600'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {row.tenureDaysRemaining < 0
                            ? `Tenure Elapsed (${Math.abs(row.tenureDaysRemaining)}d overdue — AGM Alert)`
                            : `Elected ${row.executiveElectionDate} · ${row.tenureDaysRemaining}d left`}
                        </p>
                      </td>
                      <td className="py-3.5 ps-2 pe-3">
                        <StatusBadge
                          label={
                            alreadyImported
                              ? 'Already in Register'
                              : 'Valid · Ready'
                          }
                          tone={alreadyImported ? 'info' : 'success'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => goToStep(2)}
              enterKeyHint="previous"
            >
              <ArrowLeft className="me-1.5 h-4 w-4" />
              Previous: Column Mapping
            </Button>

            <Button type="button" onClick={handleCommitBatch}>
              <CheckCircle2 className="me-1.5 h-4 w-4" />
              Commit {selectedRowNumbers.length} Cooperatives to Register
            </Button>
          </div>
        </section>
      )}
    </div>
    </RequirePermission>
  );
}
