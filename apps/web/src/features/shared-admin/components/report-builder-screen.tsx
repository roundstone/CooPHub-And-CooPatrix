'use client';

/**
 * Screen ID: SH-16, SH-17 & SH-18 | Dynamic Report & Query Builder and Scheduled Reports
 * Satisfies Client Clarification J1: Dynamic Report Builder preferred over hardcoded static reports,
 * paired with pre-configured templates matching the module report catalog.
 */

import * as React from 'react';
import {
  Download,
  FileSpreadsheet,
  Filter,
  Layers,
  Play,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
  TablePagination,
  usePagination,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type ReportDomain =
  | 'COOPERATIVES'
  | 'MEMBERS'
  | 'SACCO_LOANS'
  | 'COOPAY_LEVIES'
  | 'ACCOUNT_SUBMISSIONS';

interface FilterCondition {
  id: string;
  field: string;
  operator: 'contains' | 'equals' | 'gte' | 'lte';
  value: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  moduleTag: string;
  domain: ReportDomain;
  description: string;
  selectedColumns: string[];
  filters: FilterCondition[];
  isBuiltIn?: boolean;
}

interface ColumnDef {
  key: string;
  label: string;
  isNumeric?: boolean;
  isCurrency?: boolean;
}

const DOMAIN_COLUMNS: Record<ReportDomain, ColumnDef[]> = {
  COOPERATIVES: [
    { key: 'registrationNumber', label: 'Registration No.' },
    { key: 'name', label: 'Cooperative Society Name' },
    { key: 'lgaName', label: 'LGA / Area Office' },
    { key: 'cooperativeType', label: 'Sector Type' },
    { key: 'lifecycleStatus', label: 'Lifecycle State' },
    { key: 'ratingGrade', label: 'Rating' },
    { key: 'totalMembers', label: 'Members', isNumeric: true },
    { key: 'shareCapitalNaira', label: 'Share Capital', isCurrency: true },
    { key: 'totalSavingsNaira', label: 'Total Savings', isCurrency: true },
  ],
  MEMBERS: [
    { key: 'memberNumber', label: 'Member ID' },
    { key: 'fullName', label: 'Cooperator Full Name' },
    { key: 'wardName', label: 'Ward' },
    { key: 'kycStatus', label: 'KYC Stage' },
    { key: 'sharesSubscribedCount', label: 'Shares', isNumeric: true },
    { key: 'shareCapitalNaira', label: 'Share Capital', isCurrency: true },
    { key: 'regularSavingsBalanceNaira', label: 'Regular Savings', isCurrency: true },
    { key: 'activeLoanBalanceNaira', label: 'Loan Balance', isCurrency: true },
  ],
  SACCO_LOANS: [
    { key: 'loanNumber', label: 'Loan Ref' },
    { key: 'memberName', label: 'Borrower Name' },
    { key: 'productName', label: 'Loan Product' },
    { key: 'principalAmountNaira', label: 'Principal', isCurrency: true },
    { key: 'totalRepayableNaira', label: 'Total Repayable', isCurrency: true },
    { key: 'outstandingBalanceNaira', label: 'Outstanding', isCurrency: true },
    { key: 'tenorMonths', label: 'Tenor (Mos)', isNumeric: true },
    { key: 'status', label: 'Approval / Ledger Status' },
  ],
  COOPAY_LEVIES: [
    { key: 'invoiceNumber', label: 'Invoice No.' },
    { key: 'cooperativeName', label: 'Cooperative Society' },
    { key: 'feeCategory', label: 'Fee / Levy Head' },
    { key: 'amountNaira', label: 'Amount', isCurrency: true },
    { key: 'paymentChannel', label: 'Payment Channel' },
    { key: 'receiptNumber', label: 'Official Receipt' },
    { key: 'status', label: 'Verification Status' },
  ],
  ACCOUNT_SUBMISSIONS: [
    { key: 'submissionRef', label: 'Submission Ref' },
    { key: 'cooperativeName', label: 'Cooperative Society' },
    { key: 'financialYear', label: 'Financial Year' },
    { key: 'totalRevenueNaira', label: 'Gross Revenue', isCurrency: true },
    { key: 'netSurplusNaira', label: 'Net Surplus', isCurrency: true },
    { key: 'totalAssetsNaira', label: 'Total Assets', isCurrency: true },
    { key: 'externalAuditorFirm', label: 'External Auditor' },
    { key: 'status', label: 'Audit Status' },
  ],
};

const INITIAL_TEMPLATES: ReportTemplate[] = [
  {
    id: 'tpl-coop-registry',
    name: 'State Cooperative Registry & Rating Scorecard',
    moduleTag: 'CooPHuB Registry',
    domain: 'COOPERATIVES',
    description:
      'Active and provisional societies with lifecycle state, Grade A–D rating, member census, and share equity.',
    selectedColumns: [
      'registrationNumber',
      'name',
      'lgaName',
      'lifecycleStatus',
      'ratingGrade',
      'totalMembers',
      'shareCapitalNaira',
    ],
    filters: [],
    isBuiltIn: true,
  },
  {
    id: 'tpl-coopay-collections',
    name: 'CooPay Treasury Collections & Pending Receipts',
    moduleTag: 'CooPay Levies',
    domain: 'COOPAY_LEVIES',
    description:
      'Statutory levy assessments, Remita/online transfers, bank teller evidence, and official receipt numbers.',
    selectedColumns: [
      'invoiceNumber',
      'cooperativeName',
      'feeCategory',
      'amountNaira',
      'paymentChannel',
      'receiptNumber',
      'status',
    ],
    filters: [],
    isBuiltIn: true,
  },
  {
    id: 'tpl-sacco-par',
    name: 'SACCO Loan Portfolio & Outstanding Exposure',
    moduleTag: 'Coopatrix SACCO',
    domain: 'SACCO_LOANS',
    description:
      'Active and pending loan facilities with principal, outstanding exposure, tenor, and Credit Committee status.',
    selectedColumns: [
      'loanNumber',
      'memberName',
      'productName',
      'principalAmountNaira',
      'outstandingBalanceNaira',
      'tenorMonths',
      'status',
    ],
    filters: [],
    isBuiltIn: true,
  },
  {
    id: 'tpl-member-equity',
    name: 'Cooperator Equity, KYC & Savings Register',
    moduleTag: 'Coopatrix Membership',
    domain: 'MEMBERS',
    description:
      'Member-by-member KYC verification stage, subscribed shares, compulsory savings, and loan collateral exposure.',
    selectedColumns: [
      'memberNumber',
      'fullName',
      'kycStatus',
      'sharesSubscribedCount',
      'shareCapitalNaira',
      'regularSavingsBalanceNaira',
      'activeLoanBalanceNaira',
    ],
    filters: [],
    isBuiltIn: true,
  },
  {
    id: 'tpl-annual-returns',
    name: 'Annual Account Returns & Audit Ageing Report',
    moduleTag: 'Account Submission',
    domain: 'ACCOUNT_SUBMISSIONS',
    description:
      'Submitted audited returns across societies showing surplus, total assets, external auditor, and review status.',
    selectedColumns: [
      'submissionRef',
      'cooperativeName',
      'financialYear',
      'totalRevenueNaira',
      'netSurplusNaira',
      'externalAuditorFirm',
      'status',
    ],
    filters: [],
    isBuiltIn: true,
  },
];

export function ReportBuilderScreen() {
  const { hasPermission } = usePermissions();
  const canExport = hasPermission('reports.export');
  const { activeCountry } = useContextScopeStore();
  const {
    cooperatives,
    members,
    loans,
    levyInvoices,
    accountSubmissions,
  } = useKadunaDemoStore();

  const [templates, setTemplates] =
    React.useState<ReportTemplate[]>(INITIAL_TEMPLATES);
  const [activeTemplateId, setActiveTemplateId] = React.useState<string>(
    INITIAL_TEMPLATES[0].id,
  );
  const [domain, setDomain] = React.useState<ReportDomain>('COOPERATIVES');
  const [selectedColumns, setSelectedColumns] = React.useState<string[]>(
    INITIAL_TEMPLATES[0].selectedColumns,
  );
  const [filters, setFilters] = React.useState<FilterCondition[]>([]);
  const [customReportName, setCustomReportName] = React.useState('');
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  const availableCols = DOMAIN_COLUMNS[domain];

  const handleLoadTemplate = (tpl: ReportTemplate) => {
    setActiveTemplateId(tpl.id);
    setDomain(tpl.domain);
    setSelectedColumns(tpl.selectedColumns);
    setFilters(tpl.filters);
    toast.info(`Loaded report template: ${tpl.name}`);
  };

  const handleDomainChange = (nextDomain: ReportDomain) => {
    setDomain(nextDomain);
    setSelectedColumns(DOMAIN_COLUMNS[nextDomain].slice(0, 6).map((c) => c.key));
    setFilters([]);
  };

  const toggleColumn = (colKey: string) => {
    setSelectedColumns((prev) => {
      if (prev.includes(colKey)) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== colKey);
      }
      return [...prev, colKey];
    });
  };

  const addFilterRule = () => {
    const firstField = availableCols[0]?.key ?? 'name';
    setFilters((prev) => [
      ...prev,
      {
        id: `flt-${Date.now()}`,
        field: firstField,
        operator: 'contains',
        value: '',
      },
    ]);
  };

  const updateFilterRule = (
    id: string,
    patch: Partial<Omit<FilterCondition, 'id'>>,
  ) => {
    setFilters((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    );
  };

  const removeFilterRule = (id: string) => {
    setFilters((prev) => prev.filter((f) => f.id !== id));
  };

  // Build normalized dataset rows for the selected domain
  const rawRows = React.useMemo<Array<Record<string, string | number>>>(() => {
    switch (domain) {
      case 'COOPERATIVES':
        return cooperatives.map((c) => {
          const meta = deriveCooperativeGovernanceMeta(c);
          return {
            registrationNumber: c.registrationNumber,
            name: c.name,
            lgaName: c.lgaName,
            cooperativeType: c.cooperativeType,
            lifecycleStatus: meta.lifecycleStatus,
            ratingGrade: meta.ratingGrade,
            totalMembers: c.totalMembers,
            shareCapitalNaira: c.shareCapitalNaira,
            totalSavingsNaira: c.totalSavingsNaira,
          };
        });
      case 'MEMBERS':
        return members.map((m) => ({
          memberNumber: m.memberNumber,
          fullName: m.fullName,
          wardName: m.wardName,
          kycStatus:
            m.kycStatus === 'Verified' || m.kycStatus === 'KYC Verified'
              ? 'KYC Verified'
              : 'KYC Registered',
          sharesSubscribedCount: m.sharesSubscribedCount,
          shareCapitalNaira: m.shareCapitalNaira,
          regularSavingsBalanceNaira: m.regularSavingsBalanceNaira,
          activeLoanBalanceNaira: m.activeLoanBalanceNaira,
        }));
      case 'SACCO_LOANS':
        return loans.map((l) => ({
          loanNumber: l.loanNumber,
          memberName: l.memberName,
          productName: l.productName,
          principalAmountNaira: l.principalAmountNaira,
          totalRepayableNaira: l.totalRepayableNaira,
          outstandingBalanceNaira: l.outstandingBalanceNaira,
          tenorMonths: l.tenorMonths,
          status: l.status,
        }));
      case 'COOPAY_LEVIES':
        return levyInvoices.map((inv) => ({
          invoiceNumber: inv.invoiceNumber,
          cooperativeName: inv.cooperativeName,
          feeCategory: inv.feeCategory,
          amountNaira: inv.amountNaira,
          paymentChannel: inv.paymentChannel ?? 'Pending Checkout',
          receiptNumber: inv.receiptNumber ?? '—',
          status: inv.status,
        }));
      case 'ACCOUNT_SUBMISSIONS':
        return accountSubmissions.map((a) => ({
          submissionRef: a.submissionRef,
          cooperativeName: a.cooperativeName,
          financialYear: a.financialYear,
          totalRevenueNaira: a.totalRevenueNaira,
          netSurplusNaira: a.netSurplusNaira,
          totalAssetsNaira: a.totalAssetsNaira,
          externalAuditorFirm: a.externalAuditorFirm,
          status: a.status,
        }));
    }
  }, [domain, cooperatives, members, loans, levyInvoices, accountSubmissions]);

  const filteredRows = React.useMemo(() => {
    return rawRows.filter((row) =>
      filters.every((flt) => {
        if (!flt.value.trim()) return true;
        const cell = row[flt.field];
        if (cell === undefined) return true;
        if (flt.operator === 'gte') {
          return Number(cell) >= Number(flt.value);
        }
        if (flt.operator === 'lte') {
          return Number(cell) <= Number(flt.value);
        }
        const cellStr = String(cell).toLowerCase();
        const q = flt.value.trim().toLowerCase();
        return flt.operator === 'equals' ? cellStr === q : cellStr.includes(q);
      }),
    );
  }, [rawRows, filters]);

  const visibleColumnDefs = React.useMemo(
    () => availableCols.filter((c) => selectedColumns.includes(c.key)),
    [availableCols, selectedColumns],
  );

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customReportName.trim()) {
      toast.error('Enter a title for your custom report template.');
      return;
    }
    const created: ReportTemplate = {
      id: `tpl-custom-${Date.now()}`,
      name: customReportName.trim(),
      moduleTag: 'Custom Query',
      domain,
      description: `Saved query with ${selectedColumns.length} columns and ${filters.length} filter condition(s).`,
      selectedColumns: [...selectedColumns],
      filters: [...filters],
    };
    setTemplates((prev) => [created, ...prev]);
    setActiveTemplateId(created.id);
    setCustomReportName('');
    toast.success(`Saved report template "${created.name}"`);
  };

  const handleExportCsv = () => {
    const header = visibleColumnDefs.map((c) => `"${c.label}"`).join(',');
    const body = filteredRows
      .map((row) =>
        visibleColumnDefs
          .map((col) => `"${String(row[col.key] ?? '').replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n');
    const csv = `${header}\n${body}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `africoopers-${domain.toLowerCase()}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredRows.length} rows to CSV.`);
  };

  const printableArtifact: PrintableArtifactMetadata = React.useMemo(() => {
    const activeTpl = templates.find((t) => t.id === activeTemplateId);
    const numericTotals = visibleColumnDefs
      .filter((c) => c.isCurrency || c.isNumeric)
      .slice(0, 4)
      .map((col) => {
        const sum = filteredRows.reduce(
          (acc, r) => acc + Number(r[col.key] ?? 0),
          0,
        );
        return {
          label: `Total ${col.label}`,
          value: col.isCurrency
            ? formatCurrency(sum, activeCountry.currencySymbol, 0)
            : sum.toLocaleString(),
          isMono: true,
        };
      });

    return {
      documentType: 'COOPERATOR_RESPONSE',
      title: activeTpl?.name ?? `Custom ${domain.replace('_', ' ')} Report`,
      subtitle: `Dynamic Report Builder Output · ${filteredRows.length} Matching Records`,
      serialNumber: `RPT-${domain.slice(0, 4)}-${new Date().getFullYear()}`,
      controlNumber: `RPT-${Date.now().toString().slice(-6)}`,
      recipientName: `${activeCountry.name} Cooperative Registry & ERP`,
      issuedBy: 'Africoopers Dynamic Report & Query Engine',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMM yyyy · HH:mm'),
      fields: [
        { label: 'Data Source Domain', value: domain.replace('_', ' ') },
        {
          label: 'Records Returned',
          value: String(filteredRows.length),
          isMono: true,
        },
        ...numericTotals,
      ],
      footerSignatoryName: 'Automated Report Builder',
      footerSignatoryTitle: 'CooPHuB & Coopatrix Analytics Engine',
    };
  }, [
    templates,
    activeTemplateId,
    domain,
    filteredRows,
    visibleColumnDefs,
    activeCountry.currencySymbol,
    activeCountry.name,
  ]);

  const reportPagination = usePagination(filteredRows, 20);

  return (
    <RequirePermission permission="reports.build">
      <div className="space-y-6">
        <PageHeader
          screenId="SH-17"
          title="Dynamic Report & Query Builder"
          description="Build custom cross-module queries across CooPHuB and Coopatrix datasets, apply multi-condition filters, save reusable templates, and export CSV or printable reports."
          statusLabel={`${filteredRows.length} Records`}
          statusTone="info"
        />

        {/* Template Gallery */}
        <section
          aria-label="Pre-Configured and Saved Report Templates"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Report Templates ({templates.length})
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              Click any template to load its columns and query rules
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((tpl) => {
              const isSelected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleLoadTemplate(tpl)}
                  className={`rounded-xl border p-3.5 text-start transition-all ${isSelected
                      ? 'border-primary bg-primary/[0.06] shadow-2xs'
                      : 'border-border bg-card-subtle/40 hover:border-primary/40 hover:bg-card'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge
                      label={tpl.moduleTag}
                      tone={tpl.isBuiltIn ? 'info' : 'success'}
                    />
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {tpl.selectedColumns.length} cols
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-foreground">
                    {tpl.name}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">
                    {tpl.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Query Builder Controls */}
        <section
          aria-label="Query Parameters and Column Selector"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Left 5 Cols: Source Domain, Columns & Save */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2 border-b border-border/70 pb-3">
              <Layers className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                1. Data Source &amp; Visible Columns
              </h3>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="report-domain-select">Dataset Domain</Label>
              <Select
                value={domain}
                onValueChange={(v) => handleDomainChange(v as ReportDomain)}
              >
                <SelectTrigger id="report-domain-select" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="COOPERATIVES">
                    CooPHuB — Cooperative Societies Registry
                  </SelectItem>
                  <SelectItem value="COOPAY_LEVIES">
                    CooPHuB — CooPay Statutory Levies &amp; Receipts
                  </SelectItem>
                  <SelectItem value="ACCOUNT_SUBMISSIONS">
                    CooPHuB — Annual Account Returns &amp; Audits
                  </SelectItem>
                  <SelectItem value="MEMBERS">
                    Coopatrix — Member Equity, KYC &amp; Savings
                  </SelectItem>
                  <SelectItem value="SACCO_LOANS">
                    Coopatrix — SACCO Loan Portfolio &amp; Approvals
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-muted-foreground">
                Toggle Columns ({selectedColumns.length} selected)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableCols.map((col) => {
                  const active = selectedColumns.includes(col.key);
                  return (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() => toggleColumn(col.key)}
                      aria-pressed={active}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card-subtle text-muted-foreground hover:text-foreground'
                        }`}
                    >
                      {col.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSaveTemplate}
              className="border-t border-border/70 pt-3 space-y-2"
            >
              <Label htmlFor="save-template-name">
                Save Current Query as Template
              </Label>
              <div className="flex gap-2">
                <Input
                  id="save-template-name"
                  value={customReportName}
                  onChange={(e) => setCustomReportName(e.target.value)}
                  placeholder="e.g. Kaduna North Grade A Societies"
                  className="h-8 text-xs"
                />
                <Button type="submit" size="sm" variant="secondary">
                  <Save className="me-1 h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
            </form>
          </div>

          {/* Right 7 Cols: Dynamic Filter Rules */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  2. Filter Conditions ({filters.length})
                </h3>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFilterRule}
              >
                <Plus className="me-1 h-3.5 w-3.5" />
                Add Filter Rule
              </Button>
            </div>

            {filters.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-card-subtle/40 p-6 text-center text-xs text-muted-foreground">
                No filter rules applied — showing all {rawRows.length} records in{' '}
                <strong className="text-foreground">
                  {domain.replace('_', ' ')}
                </strong>
                . Click <strong>Add Filter Rule</strong> to narrow results by LGA, status, rating, or amount.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filters.map((flt) => (
                  <div
                    key={flt.id}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-card-subtle/30 p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-4">
                      <Select
                        value={flt.field}
                        onValueChange={(v) =>
                          updateFilterRule(flt.id, { field: v })
                        }
                      >
                        <SelectTrigger className="h-8 bg-card text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {availableCols.map((col) => (
                            <SelectItem key={col.key} value={col.key}>
                              {col.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-3">
                      <Select
                        value={flt.operator}
                        onValueChange={(v) =>
                          updateFilterRule(flt.id, {
                            operator: v as FilterCondition['operator'],
                          })
                        }
                      >
                        <SelectTrigger className="h-8 bg-card text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="contains">Contains</SelectItem>
                          <SelectItem value="equals">Equals</SelectItem>
                          <SelectItem value="gte">Greater or Equal (≥)</SelectItem>
                          <SelectItem value="lte">Less or Equal (≤)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-4">
                      <Input
                        value={flt.value}
                        onChange={(e) =>
                          updateFilterRule(flt.id, { value: e.target.value })
                        }
                        placeholder="Filter value..."
                        className="h-8 bg-card text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1 text-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        aria-label="Remove filter rule"
                        onClick={() => removeFilterRule(flt.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/30 px-4 py-2.5 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Play className="h-3.5 w-3.5 text-emerald-600" />
                Query executes live as you adjust columns and filters.
              </span>
              <span className="font-mono font-semibold text-foreground">
                {filteredRows.length} / {rawRows.length} rows matched
              </span>
            </div>
          </div>
        </section>

        {/* Results Table */}
        <section
          aria-label="Report Query Output Table"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Live Query Output ({filteredRows.length} rows)
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canExport && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportCsv}
                >
                  <Download className="me-1.5 h-3.5 w-3.5" />
                  Export CSV
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="me-1.5 h-3.5 w-3.5" />
                Print / Save PDF
              </Button>
            </div>
          </div>

          {filteredRows.length === 0 ? (
            <NoResultsState
              searchQuery="active report filters"
              onResetFilters={() => setFilters([])}
            />
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-label="Generated report data table"
                className="overflow-x-auto max-h-[460px]"
              >
                <table className="w-full border-collapse text-start text-xs">
                  <thead className="sticky top-0 z-10 bg-card">
                    <tr className="border-b border-border bg-card-subtle/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {visibleColumnDefs.map((col) => (
                        <th
                          key={col.key}
                          className={`py-3 px-3 ${col.isCurrency || col.isNumeric
                              ? 'text-end'
                              : 'text-start'
                            }`}
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {reportPagination.paginatedItems.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-card-subtle/50 transition-colors"
                      >
                        {visibleColumnDefs.map((col, colIdx) => {
                          const rawVal = row[col.key];
                          const formatted = col.isCurrency
                            ? formatCurrency(
                              Number(rawVal ?? 0),
                              activeCountry.currencySymbol,
                              0,
                            )
                            : col.isNumeric
                              ? Number(rawVal ?? 0).toLocaleString()
                              : String(rawVal ?? '—');

                          if (colIdx === 0) {
                            return (
                              <th
                                key={col.key}
                                scope="row"
                                className="py-3 px-3 text-start font-mono font-semibold text-primary whitespace-nowrap"
                              >
                                {formatted}
                              </th>
                            );
                          }

                          return (
                            <td
                              key={col.key}
                              className={`py-3 px-3 ${col.isCurrency || col.isNumeric
                                  ? 'text-end font-mono tabular-nums font-semibold'
                                  : 'text-start text-foreground'
                                }`}
                            >
                              {formatted}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={reportPagination.page}
                totalPages={reportPagination.totalPages}
                totalItems={reportPagination.totalItems}
                startIndex={reportPagination.startIndex}
                endIndex={reportPagination.endIndex}
                onPageChange={reportPagination.setPage}
                itemLabel="records"
              />
            </>
          )}
        </section>

        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={printableArtifact}
        />
      </div>
    </RequirePermission>
  );
}
