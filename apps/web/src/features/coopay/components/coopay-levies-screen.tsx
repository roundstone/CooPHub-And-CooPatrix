'use client';

/**
 * Screen ID: CP-01, CP-03, CP-06 & CP-09 | CooPay Statutory Levies, Payment Checkout & Regulator Collections
 * - Statutory Fee & Levy Invoicing in Naira (₦)
 * - Cooperative Payment Desk: Pay Online (CooPay Instant Transfer / Card Checkout) or Upload Bank Branch Teller Evidence
 * - Regulator Revenue & Treasury Collections Verification Desk
 * - Printable, Saveable & Shareable CooPay Official Receipt
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Landmark,
  Plus,
  Printer,
  Receipt,
  Search,
  ShieldCheck,
  UploadCloud,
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
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  SEED_AREA_OFFICES,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type KadunaLevyInvoice,
  PAYMENT_REJECTION_REASONS,
  type PaymentRejectionCode,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { INITIAL_BANKS_DIRECTORY } from '@/features/shared-admin/mocks/reference-config.mock';
import type { SemanticStatusTone } from '@/types';
import { toast } from 'sonner';

function getInvoiceTone(
  status: KadunaLevyInvoice['status'],
): SemanticStatusTone {
  switch (status) {
    case 'Paid & Verified':
      return 'success';
    case 'Bank Teller Evidence Uploaded':
      return 'info';
    case 'Rejected — Re-upload Required':
      return 'danger';
    default:
      return 'warning';
  }
}

export function CoopayLeviesScreen() {
  const { hasPermission } = usePermissions();
  const canConfigureLevies = hasPermission('coopay.levies.configure');
  const canPayLevies = hasPermission('coopay.levies.pay');
  const canVerifyPayments = hasPermission('coopay.payments.verify');
  const canManageCategories =
    hasPermission('admin.configs.manage') ||
    hasPermission('admin.roles.manage');
  const {
    activeCountry,
    activeStateId,
    activeLgaId,
    setGeographyScope,
  } = useContextScopeStore();
  const {
    cooperatives,
    levyInvoices,
    statutoryFeeCategories,
    payLevyInvoice,
    createLevyInvoice,
    verifyTellerInvoice,
    rejectLevyInvoice,
    reuploadLevyEvidence,
  } = useKadunaDemoStore();

  const activeFeeCategories = React.useMemo(
    () => statutoryFeeCategories.filter((c) => c.isActive),
    [statutoryFeeCategories],
  );

  const [rejectReasonCode, setRejectReasonCode] =
    React.useState<PaymentRejectionCode>('R01');
  const [rejectRemarks, setRejectRemarks] = React.useState('');
  const [reuploadTellerRef, setReuploadTellerRef] =
    React.useState('FBN-KD-2026-SUPP-01');

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [selectedInvoiceId, setSelectedInvoiceId] = React.useState<string>(
    levyInvoices[1]?.id ?? levyInvoices[0]?.id ?? '',
  );

  // Payment Workbench State
  const [paymentMode, setPaymentMode] = React.useState<
    'ONLINE_TRANSFER' | 'CARD_CHECKOUT' | 'BANK_TELLER'
  >('ONLINE_TRANSFER');
  const [selectedBankName, setSelectedBankName] = React.useState<string>(
    'First Bank of Nigeria Limited',
  );
  const [tellerNumberInput, setTellerNumberInput] =
    React.useState<string>('FBN-KD-2026-99412');
  const [tellerFileName, setTellerFileName] = React.useState<string>(
    'FirstBank_Kaduna_North_Stamped_Deposit_Slip.pdf',
  );

  // New Assessment Generator State
  const [showNewInvoiceForm, setShowNewInvoiceForm] = React.useState(false);
  const [newInvoiceCoopId, setNewInvoiceCoopId] = React.useState<string>(
    cooperatives[0]?.id ?? '',
  );
  const [newInvoiceCategory, setNewInvoiceCategory] =
    React.useState<KadunaLevyInvoice['feeCategory']>(
      'Annual Regulatory Supervision & Audit Levy',
    );
  const [newInvoiceAmount, setNewInvoiceAmount] =
    React.useState<number>(125000);

  // Printable Receipt Modal State
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);

  const lgasForState = React.useMemo(
    () =>
      SEED_AREA_OFFICES.filter(
        (n) =>
          n.countryId === activeCountry.id &&
          (!activeStateId ||
            activeStateId === 'ALL' ||
            n.stateId === activeStateId),
      ),
    [activeCountry.id, activeStateId],
  );

  const nigerianBanks = React.useMemo(() => {
    const byCountry = INITIAL_BANKS_DIRECTORY.filter(
      (b) => b.countryId === activeCountry.id,
    );
    return byCountry.length > 0 ? byCountry : INITIAL_BANKS_DIRECTORY;
  }, [activeCountry.id]);

  const filteredInvoices = React.useMemo(() => {
    return levyInvoices.filter((inv) => {
      const coop = cooperatives.find((c) => c.id === inv.cooperativeId);
      if (
        coop &&
        !matchesContextScope(
          coop.stateId,
          activeCountry.id,
          activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
        )
      ) {
        return false;
      }
      if (
        activeLgaId &&
        activeLgaId !== 'ALL' &&
        inv.lgaId !== activeLgaId &&
        !inv.lgaName.toLowerCase().includes(activeLgaId.toLowerCase())
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          inv.cooperativeName.toLowerCase().includes(q) ||
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.feeCategory.toLowerCase().includes(q) ||
          (inv.receiptNumber && inv.receiptNumber.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [
    levyInvoices,
    cooperatives,
    activeCountry.id,
    activeStateId,
    activeLgaId,
    statusFilter,
    searchQuery,
  ]);

  const scopedCooperatives = React.useMemo(
    () =>
      cooperatives.filter((c) =>
        matchesContextScope(
          c.stateId,
          activeCountry.id,
          activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
        ),
      ),
    [cooperatives, activeCountry.id, activeStateId],
  );

  const scopedInvoices = React.useMemo(() => {
    const coopIds = new Set(scopedCooperatives.map((c) => c.id));
    return levyInvoices.filter((inv) => coopIds.has(inv.cooperativeId));
  }, [levyInvoices, scopedCooperatives]);

  React.useEffect(() => {
    if (
      scopedCooperatives.length > 0 &&
      !scopedCooperatives.some((c) => c.id === newInvoiceCoopId)
    ) {
      setNewInvoiceCoopId(scopedCooperatives[0].id);
    }
  }, [scopedCooperatives, newInvoiceCoopId]);

  React.useEffect(() => {
    if (
      activeFeeCategories.length > 0 &&
      !activeFeeCategories.some((c) => c.name === newInvoiceCategory)
    ) {
      setNewInvoiceCategory(activeFeeCategories[0].name);
      setNewInvoiceAmount(activeFeeCategories[0].defaultAmount);
    }
  }, [activeFeeCategories, newInvoiceCategory]);

  const selectedInvoice = React.useMemo(
    () =>
      scopedInvoices.find((i) => i.id === selectedInvoiceId) ||
      filteredInvoices[0] ||
      scopedInvoices[0],
    [scopedInvoices, filteredInvoices, selectedInvoiceId],
  );

  const totalCollectedNaira = scopedInvoices
    .filter((i) => i.status === 'Paid & Verified')
    .reduce((sum, i) => sum + i.amountNaira, 0);

  const pendingInvoicesNaira = scopedInvoices
    .filter((i) => i.status === 'Pending Payment')
    .reduce((sum, i) => sum + i.amountNaira, 0);

  const tellerVerificationNaira = scopedInvoices
    .filter((i) => i.status === 'Bank Teller Evidence Uploaded')
    .reduce((sum, i) => sum + i.amountNaira, 0);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCoop = scopedCooperatives.find((c) => c.id === newInvoiceCoopId);
    if (!targetCoop) {
      toast.error('Select a target cooperative society in the active scope.');
      return;
    }
    if (!newInvoiceCategory.trim()) {
      toast.error('Select a statutory fee or levy category.');
      return;
    }
    const parsedAmount = Number(newInvoiceAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error('Enter a valid positive assessment amount.');
      return;
    }
    const created = createLevyInvoice({
      cooperativeId: targetCoop.id,
      feeCategory: newInvoiceCategory,
      amountNaira: parsedAmount,
    });
    setStatusFilter('ALL');
    setSearchQuery('');
    setSelectedInvoiceId(created.id);
    setShowNewInvoiceForm(false);
    toast.success(
      `Issued CooPay Statutory Assessment ${created.invoiceNumber} (${formatCurrency(created.amountNaira, activeCountry.currencySymbol, 0)}) to ${created.cooperativeName}.`,
    );
  };

  const handlePaySelectedInvoice = () => {
    if (!selectedInvoice) return;
    if (paymentMode === 'ONLINE_TRANSFER') {
      payLevyInvoice(
        selectedInvoice.id,
        'CooPay Online Instant Transfer',
        selectedBankName,
      );
      toast.success(
        `Instant NIBSS/CooPay Transfer confirmed for ${selectedInvoice.invoiceNumber}. Official Receipt generated!`,
      );
    } else if (paymentMode === 'CARD_CHECKOUT') {
      payLevyInvoice(
        selectedInvoice.id,
        'CooPay Card Checkout',
        selectedBankName,
      );
      toast.success(
        `Card payment authorized for ${selectedInvoice.invoiceNumber}. Official Receipt generated!`,
      );
    } else {
      payLevyInvoice(
        selectedInvoice.id,
        'Bank Branch Teller Upload',
        selectedBankName,
        tellerNumberInput,
        false,
      );
      toast.success(
        `Bank teller deposit (${tellerNumberInput}) verified and receipt issued for ${selectedInvoice.invoiceNumber}.`,
      );
    }
  };

  const handleUploadTellerForRegulatorReview = () => {
    if (!selectedInvoice) return;
    payLevyInvoice(
      selectedInvoice.id,
      'Bank Branch Teller Upload',
      selectedBankName,
      tellerNumberInput,
      true,
    );
    toast.info(
      `Bank teller evidence (${tellerNumberInput}) uploaded. Ready for Regulator Treasury confirmation.`,
    );
  };

  const receiptArtifact: PrintableArtifactMetadata | null = React.useMemo(() => {
    if (!selectedInvoice) return null;
    return {
      documentType: 'COOPAY_RECEIPT',
      title: 'COOPAY STATUTORY REVENUE & LEVY RECEIPT',
      subtitle:
        'Official Electronic Treasury Receipt for Cooperative Regulatory Fees & Annual Supervision Levies',
      serialNumber: selectedInvoice.invoiceNumber,
      controlNumber:
        selectedInvoice.receiptNumber ?? `RCP-KD-2026-${selectedInvoice.id}`,
      recipientName: selectedInvoice.cooperativeName,
      issuedBy:
        'Kaduna State Directorate of Cooperatives — CooPay Treasury Gateway',
      issuedDate: formatDisplayDate(
        selectedInvoice.paidAt ?? selectedInvoice.issuedAt,
        'dd MMMM yyyy · HH:mm',
      ),
      fields: [
        {
          label: 'CooPay Invoice Reference',
          value: selectedInvoice.invoiceNumber,
          isMono: true,
        },
        {
          label: 'Official Treasury Receipt No',
          value: selectedInvoice.receiptNumber ?? 'PENDING VERIFICATION',
          isMono: true,
        },
        {
          label: 'Statutory Fee / Levy Head',
          value: selectedInvoice.feeCategory,
        },
        {
          label: 'Amount Paid',
          value: formatCurrency(
            selectedInvoice.amountNaira,
            activeCountry.currencySymbol,
            2,
          ),
          isMono: true,
        },
        {
          label: 'Payment Channel & Settlement Bank',
          value: `${selectedInvoice.paymentChannel ?? 'CooPay Instant Transfer'} · ${selectedInvoice.bankName ?? 'First Bank of Nigeria'}`,
        },
        {
          label: 'Transaction / Teller Reference',
          value:
            selectedInvoice.tellerNumber ??
            selectedInvoice.paymentReference ??
            'COOPAY-NG-KD-9948120',
          isMono: true,
        },
      ],
      footerSignatoryName: 'Alhaji Suleiman Abdulkadir',
      footerSignatoryTitle:
        'Director of Cooperatives & Treasury Collections Controller',
    };
  }, [selectedInvoice, activeCountry.currencySymbol]);

  return (
    <RequirePermission
      anyPermissions={[
        'coopay.levies.configure',
        'coopay.levies.pay',
        'coopay.payments.verify',
        'coopay.disbursements.manage',
      ]}
    >
      <div className="space-y-6" data-screen-id="CP-01">
        <PageHeader
          screenId="CP-01"
          title="CooPay Statutory Levies, Payments & Regulator Collections"
          description={`End-to-end statutory fee and annual supervision levy invoicing in ${activeCountry.currencyCode} (${activeCountry.currencySymbol}), online instant payment or bank teller evidence upload, official receipts, and live regulator revenue reconciliation.`}
          statusLabel={`${formatCurrency(totalCollectedNaira, activeCountry.currencySymbol, 0)} Verified Revenue`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canConfigureLevies && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowNewInvoiceForm((prev) => !prev)}
                >
                  <Plus className="me-1.5 h-4 w-4" />
                  {showNewInvoiceForm
                    ? 'Close Assessment Form'
                    : 'Issue New Statutory Levy Invoice'}
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/coopay/disbursements">
                  Grants, Escrow &amp; On-Lending
                </Link>
              </Button>
            </div>
          }
        />

        {/* Collapsible New Statutory Levy Assessment Generator */}
        {showNewInvoiceForm && (
          <form
            onSubmit={handleCreateInvoice}
            aria-label="Issue Statutory Fee or Levy Invoice"
            className="rounded-2xl border border-primary/30 bg-primary/5 p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  Regulator Billing Desk
                </span>
                <h2 className="text-sm font-bold text-foreground">
                  Generate Statutory Fee or Annual Supervision Levy Assessment
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Target Cooperative Society
                </label>
                <Select
                  value={newInvoiceCoopId}
                  onValueChange={(val) => setNewInvoiceCoopId(val)}
                >
                  <SelectTrigger
                    aria-label="Target Cooperative Society"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {scopedCooperatives.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} ({c.lgaName})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-foreground">
                    Statutory Fee / Levy Category
                  </label>
                  {canManageCategories && (
                    <Link
                      href="/admin/configurable-values#statutory-fee-categories"
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      Manage Categories
                    </Link>
                  )}
                </div>
                <Select
                  value={newInvoiceCategory}
                  onValueChange={(val) => {
                    const matched = activeFeeCategories.find(
                      (c) => c.name === val,
                    );
                    setNewInvoiceCategory(val);
                    setNewInvoiceAmount(matched?.defaultAmount ?? 50000);
                  }}
                >
                  <SelectTrigger
                    aria-label="Statutory Fee Category"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {activeFeeCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="new-invoice-amount"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Assessment Amount ({activeCountry.currencySymbol})
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    id="new-invoice-amount"
                    type="number"
                    value={newInvoiceAmount}
                    onChange={(e) => setNewInvoiceAmount(Number(e.target.value))}
                    className="h-9 bg-card font-mono text-xs"
                  />
                  <Button type="submit" size="sm" className="h-9 shrink-0">
                    Issue Invoice
                  </Button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* 4-Column Hairline KPI Strip */}
        <section
          aria-label="CooPay Collections Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
            >
              <span className="text-xs font-medium text-muted-foreground">
                Total Statutory Assessments
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalCollectedNaira +
                  pendingInvoicesNaira +
                  tellerVerificationNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {scopedInvoices.length} cooperative invoices
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter(
                  statusFilter === 'Paid & Verified' ? 'ALL' : 'Paid & Verified',
                )
              }
              className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
            >
              <span className="text-xs font-medium text-muted-foreground">
                Verified Collections Settled
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalCollectedNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <div className="mt-1.5">
                <StatusBadge
                  label={`${scopedInvoices.filter((i) => i.status === 'Paid & Verified').length} Official Receipts Issued`}
                  tone="success"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter(
                  statusFilter === 'Pending Payment' ? 'ALL' : 'Pending Payment',
                )
              }
              className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
            >
              <span className="text-xs font-medium text-muted-foreground">
                Awaiting Cooperative Payment
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  pendingInvoicesNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <div className="mt-1.5">
                <StatusBadge
                  label={`${scopedInvoices.filter((i) => i.status === 'Pending Payment').length} Open Invoices`}
                  tone="warning"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter(
                  statusFilter === 'Bank Teller Evidence Uploaded'
                    ? 'ALL'
                    : 'Bank Teller Evidence Uploaded',
                )
              }
              className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
            >
              <span className="text-xs font-medium text-muted-foreground">
                Bank Teller Evidence Uploaded
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  tellerVerificationNaira,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <div className="mt-1.5">
                <StatusBadge
                  label={`${scopedInvoices.filter((i) => i.status === 'Bank Teller Evidence Uploaded').length} Pending Treasury Check`}
                  tone="info"
                />
              </div>
            </button>
          </div>
        </section>

        {/* Filter Toolbar */}
        <search
          aria-label="Filter CooPay Invoices and Collections"
          className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search invoice number (CP-KD-...), receipt number, cooperative name, or fee category..."
                className="h-9 ps-9 text-xs"
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                value={
                  lgasForState.some((l) => l.id === activeLgaId)
                    ? activeLgaId!
                    : 'ALL'
                }
                onValueChange={(val) =>
                  setGeographyScope({
                    stateId:
                      activeStateId && activeStateId !== 'ALL'
                        ? activeStateId
                        : undefined,
                    lgaId: val,
                  })
                }
              >
                <SelectTrigger
                  aria-label={`Filter by ${activeCountry.addressLabels.level2}`}
                  className="h-9 text-xs"
                >
                  <SelectValue
                    placeholder={`All ${activeCountry.addressLabels.level2}s`}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    All {activeCountry.addressLabels.level2}s
                  </SelectItem>
                  {lgasForState.map((lga) => (
                    <SelectItem key={lga.id} value={lga.id}>
                      {lga.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-3">
              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val)}
              >
                <SelectTrigger
                  aria-label="Filter by Payment Status"
                  className="h-9 text-xs"
                >
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Payment Statuses</SelectItem>
                  <SelectItem value="Paid & Verified">Paid & Verified</SelectItem>
                  <SelectItem value="Pending Payment">Pending Payment</SelectItem>
                  <SelectItem value="Bank Teller Evidence Uploaded">
                    Bank Teller Evidence Uploaded
                  </SelectItem>
                  <SelectItem value="Rejected — Re-upload Required">
                    Rejected — Re-upload Required
                  </SelectItem>
                  <SelectItem value="Short-Paid — Supplementary Required">
                    Short-Paid — Supplementary Required
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </search>

        {/* Main Split Workbench: Left Regulator Collections Ledger + Right Payment Checkout & Receipt Desk */}
        {filteredInvoices.length === 0 ? (
          <NoResultsState
            searchQuery={searchQuery || statusFilter}
            onResetFilters={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
              setGeographyScope({ stateId: 'NG-KD', lgaId: 'ALL' });
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Columns: Regulator Revenue & Invoice Collections Ledger */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Regulator Statutory Invoices & Collections Ledger (
                    {filteredInvoices.length})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Select any invoice to pay online, upload bank teller evidence,
                    or print official receipt
                  </p>
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-label="CooPay Statutory Invoices and Collections"
                className="overflow-x-auto"
              >
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="py-3 ps-3 pe-2 text-start">
                        Invoice & Cooperative Society
                      </th>
                      <th className="px-2.5 py-3 text-start">Fee / Levy Head</th>
                      <th className="px-2.5 py-3 text-end">Amount</th>
                      <th className="py-3 ps-2 pe-3 text-start">
                        Channel & Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredInvoices.map((inv) => {
                      const isSelected = selectedInvoice?.id === inv.id;
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setSelectedInvoiceId(inv.id)}
                          className={`cursor-pointer transition-colors ${isSelected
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
                                <span className="font-mono text-xs font-bold text-primary">
                                  {inv.invoiceNumber}
                                </span>
                                <p className="font-semibold text-foreground">
                                  {inv.cooperativeName}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {inv.lgaName}
                                </p>
                              </div>
                            </div>
                          </th>
                          <td className="px-2.5 py-3.5 text-muted-foreground">
                            <p className="font-medium text-foreground">
                              {inv.feeCategory}
                            </p>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              Issued:{' '}
                              {formatDisplayDate(inv.issuedAt, 'dd MMM yyyy')}
                            </p>
                          </td>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-bold text-foreground">
                            {formatCurrency(
                              inv.amountNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-3.5 ps-2 pe-3">
                            <StatusBadge
                              label={inv.status}
                              tone={getInvoiceTone(inv.status)}
                            />
                            {inv.receiptNumber && (
                              <p className="mt-1 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                                Receipt: {inv.receiptNumber}
                              </p>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 5 Columns: Cooperative Payment Checkout / Teller Upload / Official Receipt Inspector */}
            <div className="lg:col-span-5">
              {selectedInvoice ? (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                  <div className="border-b border-border pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {selectedInvoice.invoiceNumber}
                      </span>
                      <StatusBadge
                        label={selectedInvoice.status}
                        tone={getInvoiceTone(selectedInvoice.status)}
                      />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-foreground">
                      {selectedInvoice.cooperativeName}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {selectedInvoice.feeCategory}
                    </p>
                    <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                      {formatCurrency(
                        selectedInvoice.amountNaira,
                        activeCountry.currencySymbol,
                        2,
                      )}
                    </p>
                  </div>

                  {/* Case A: Invoice is Pending Payment -> Show Online Checkout & Bank Teller Evidence Upload */}
                  {selectedInvoice.status === 'Pending Payment' && (
                    <div className="space-y-4">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                          Select Payment Channel
                        </span>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMode('ONLINE_TRANSFER')}
                            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2.5 text-center text-xs transition-all ${paymentMode === 'ONLINE_TRANSFER'
                                ? 'border-primary bg-primary/10 font-semibold text-primary'
                                : 'border-border bg-card-subtle/40 text-muted-foreground hover:bg-card-subtle'
                              }`}
                          >
                            <Landmark className="h-4 w-4" />
                            <span>Instant Transfer</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentMode('CARD_CHECKOUT')}
                            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2.5 text-center text-xs transition-all ${paymentMode === 'CARD_CHECKOUT'
                                ? 'border-primary bg-primary/10 font-semibold text-primary'
                                : 'border-border bg-card-subtle/40 text-muted-foreground hover:bg-card-subtle'
                              }`}
                          >
                            <CreditCard className="h-4 w-4" />
                            <span>Debit Card</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentMode('BANK_TELLER')}
                            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2.5 text-center text-xs transition-all ${paymentMode === 'BANK_TELLER'
                                ? 'border-primary bg-primary/10 font-semibold text-primary'
                                : 'border-border bg-card-subtle/40 text-muted-foreground hover:bg-card-subtle'
                              }`}
                          >
                            <UploadCloud className="h-4 w-4" />
                            <span>Bank Teller</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-foreground">
                          Settlement / Paying Bank
                        </label>
                        <Select
                          value={selectedBankName}
                          onValueChange={(val) => setSelectedBankName(val)}
                        >
                          <SelectTrigger
                            aria-label="Settlement Bank"
                            className="h-9 text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {nigerianBanks.map((b) => (
                              <SelectItem key={b.id} value={b.name}>
                                {b.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {paymentMode === 'ONLINE_TRANSFER' && (
                        <div className="rounded-xl border border-border bg-card-subtle/50 p-3.5 text-xs space-y-1.5">
                          <p className="font-semibold text-foreground">
                            CooPay Dedicated Virtual Treasury Account
                          </p>
                          <p className="font-mono text-sm font-bold text-primary">
                            0048192041 · Kaduna Cooperative Revenue TSA
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Auto-reconciles immediately upon transfer authorization
                            and issues your statutory CooPay receipt.
                          </p>
                        </div>
                      )}

                      {paymentMode === 'CARD_CHECKOUT' && (
                        <div className="rounded-xl border border-border bg-card-subtle/50 p-3.5 text-xs space-y-2">
                          <p className="font-semibold text-foreground">
                            Cooperative Corporate Debit Card (Verve / Mastercard)
                          </p>
                          <div className="font-mono text-xs text-muted-foreground">
                            Card Ending: •••• •••• •••• 4819 · Exp 09/28
                          </div>
                        </div>
                      )}

                      {paymentMode === 'BANK_TELLER' && (
                        <div className="space-y-3 rounded-xl border border-border bg-card-subtle/50 p-3.5 text-xs">
                          <div>
                            <label
                              htmlFor="teller-number-input"
                              className="mb-1 block font-semibold text-foreground"
                            >
                              Bank Branch Teller / Deposit Slip Number *
                            </label>
                            <Input
                              id="teller-number-input"
                              value={tellerNumberInput}
                              onChange={(e) =>
                                setTellerNumberInput(e.target.value)
                              }
                              className="h-9 bg-card font-mono text-xs"
                            />
                          </div>

                          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-primary/40 bg-card px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              <FileCheck2 className="h-4 w-4 text-primary" />
                              <span className="truncate font-mono text-[11px] text-primary">
                                {tellerFileName}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold text-muted-foreground">
                              Browse Slip
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.png"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setTellerFileName(file.name);
                                  toast.success(`Attached teller slip ${file.name}`);
                                }
                              }}
                            />
                          </label>
                        </div>
                      )}

                      <div className="flex flex-col gap-2 pt-1">
                        {canPayLevies ? (
                          <>
                            <Button
                              type="button"
                              onClick={handlePaySelectedInvoice}
                              className="w-full"
                            >
                              <CheckCircle2 className="me-1.5 h-4 w-4" />
                              {paymentMode === 'BANK_TELLER'
                                ? `Submit & Verify Bank Teller (${formatCurrency(selectedInvoice.amountNaira, activeCountry.currencySymbol, 0)})`
                                : `Authorize Instant Payment (${formatCurrency(selectedInvoice.amountNaira, activeCountry.currencySymbol, 0)})`}
                            </Button>

                            {paymentMode === 'BANK_TELLER' && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleUploadTellerForRegulatorReview}
                                className="w-full text-xs"
                              >
                                <UploadCloud className="me-1.5 h-3.5 w-3.5" />
                                Upload Teller Evidence for Treasury Officer Review
                              </Button>
                            )}
                          </>
                        ) : (
                          <p className="rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                            Regulator View: Payment execution is performed by the Cooperative Administrator or Treasurer.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Case B: Bank Teller Evidence Uploaded -> Regulator Treasury Verification Action */}
                  {selectedInvoice.status ===
                    'Bank Teller Evidence Uploaded' && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-xs space-y-1.5">
                          <p className="font-semibold text-foreground">
                            Uploaded Bank Branch Teller Evidence
                          </p>
                          <p className="font-mono text-xs text-primary">
                            Teller No: {selectedInvoice.tellerNumber ?? 'ZEN-BARNAWA-119203'} ·{' '}
                            {selectedInvoice.bankName ?? 'Zenith Bank'}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Uploaded on{' '}
                            {formatDisplayDate(
                              selectedInvoice.paidAt,
                              'dd MMM yyyy · HH:mm',
                            )}
                          </p>
                        </div>

                        {canVerifyPayments ? (
                          <div className="space-y-3">
                            <Button
                              type="button"
                              onClick={() => {
                                verifyTellerInvoice(selectedInvoice.id);
                                toast.success(
                                  `Verified bank teller evidence for ${selectedInvoice.invoiceNumber} and issued Official CooPay Receipt!`,
                                );
                              }}
                              className="w-full"
                            >
                              <ShieldCheck className="me-1.5 h-4 w-4" />
                              Confirm Bank Settlement & Issue Official Receipt
                            </Button>

                            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 space-y-2.5">
                              <p className="text-xs font-semibold text-destructive">
                                Accounts / Revenue Rejection Desk (Reason Code Mandatory)
                              </p>
                              <Select
                                value={rejectReasonCode}
                                onValueChange={(v) =>
                                  setRejectReasonCode(v as PaymentRejectionCode)
                                }
                              >
                                <SelectTrigger
                                  aria-label="Rejection Reason Code"
                                  className="h-8 bg-card text-xs"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {(
                                    Object.entries(PAYMENT_REJECTION_REASONS) as Array<
                                      [PaymentRejectionCode, string]
                                    >
                                  ).map(([code, label]) => (
                                    <SelectItem key={code} value={code}>
                                      {code}: {label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Input
                                value={rejectRemarks}
                                onChange={(e) => setRejectRemarks(e.target.value)}
                                placeholder="Optional officer remarks for the cooperative..."
                                className="h-8 bg-card text-xs"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="w-full text-xs"
                                onClick={() => {
                                  rejectLevyInvoice(
                                    selectedInvoice.id,
                                    rejectReasonCode,
                                    rejectRemarks,
                                    rejectReasonCode === 'R03',
                                  );
                                  setRejectRemarks('');
                                  toast.warning(
                                    rejectReasonCode === 'R03'
                                      ? `Flagged ${selectedInvoice.invoiceNumber} as Short-Paid — Supplementary receipt requested.`
                                      : `Rejected payment evidence (${rejectReasonCode}) — Cooperative notified to re-upload.`,
                                  );
                                }}
                              >
                                {rejectReasonCode === 'R03'
                                  ? 'Flag Short-Paid & Request Supplementary Balance'
                                  : `Reject Evidence (${rejectReasonCode}) & Request Re-Upload`}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                            Awaiting Accounts / Revenue Officer verification of uploaded teller slip.
                          </p>
                        )}
                      </div>
                    )}

                  {/* Case D: Rejected or Short-Paid -> Re-Upload / Supplementary Evidence Flow */}
                  {(selectedInvoice.status === 'Rejected — Re-upload Required' ||
                    selectedInvoice.status ===
                    'Short-Paid — Supplementary Required') && (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-xs space-y-1.5">
                          <p className="font-bold text-destructive">
                            {selectedInvoice.status}
                            {selectedInvoice.rejectionReasonCode
                              ? ` (${selectedInvoice.rejectionReasonCode})`
                              : ''}
                          </p>
                          <p className="text-foreground">
                            {selectedInvoice.rejectionRemarks ||
                              'Payment evidence requires correction before Treasury clearance.'}
                          </p>
                          {selectedInvoice.shortfallBalanceNaira && (
                            <p className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                              Outstanding Supplementary Balance:{' '}
                              {formatCurrency(
                                selectedInvoice.shortfallBalanceNaira,
                                activeCountry.currencySymbol,
                                0,
                              )}
                            </p>
                          )}
                        </div>

                        {canPayLevies ? (
                          <div className="space-y-3 rounded-xl border border-border bg-card-subtle/40 p-3.5">
                            <p className="text-xs font-semibold text-foreground">
                              Re-Upload Corrected / Supplementary Bank Teller Slip
                            </p>
                            <Input
                              value={reuploadTellerRef}
                              onChange={(e) => setReuploadTellerRef(e.target.value)}
                              placeholder="New Bank Teller / Remita Reference Number"
                              className="h-8 bg-card font-mono text-xs"
                            />
                            <Button
                              type="button"
                              size="sm"
                              className="w-full"
                              onClick={() => {
                                reuploadLevyEvidence(
                                  selectedInvoice.id,
                                  selectedBankName,
                                  reuploadTellerRef,
                                );
                                toast.success(
                                  `Re-uploaded corrected teller evidence (${reuploadTellerRef}) for Accounts verification.`,
                                );
                              }}
                            >
                              <UploadCloud className="me-1.5 h-3.5 w-3.5" />
                              Submit Corrected / Supplementary Payment Evidence
                            </Button>
                          </div>
                        ) : (
                          <p className="rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                            Waiting for Cooperative Society to upload corrected or supplementary bank receipt.
                          </p>
                        )}
                      </div>
                    )}

                  {/* Case C: Paid & Verified -> Official CooPay Receipt Summary & Print Button */}
                  {selectedInvoice.status === 'Paid & Verified' && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-4 text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                            <Receipt className="h-4 w-4" />
                            Official CooPay Receipt Issued
                          </span>
                          <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300">
                            {selectedInvoice.receiptNumber}
                          </span>
                        </div>

                        <div className="divide-y divide-border/60 pt-1">
                          <div className="flex justify-between py-1.5">
                            <span className="text-muted-foreground">
                              Payment Channel
                            </span>
                            <span className="font-semibold text-foreground">
                              {selectedInvoice.paymentChannel}
                            </span>
                          </div>
                          <div className="flex justify-between py-1.5">
                            <span className="text-muted-foreground">
                              Settlement Bank
                            </span>
                            <span className="font-semibold text-foreground">
                              {selectedInvoice.bankName}
                            </span>
                          </div>
                          <div className="flex justify-between py-1.5">
                            <span className="text-muted-foreground">
                              Transaction Reference
                            </span>
                            <span className="font-mono font-semibold text-foreground">
                              {selectedInvoice.paymentReference}
                            </span>
                          </div>
                          <div className="flex justify-between py-1.5">
                            <span className="text-muted-foreground">
                              Paid Timestamp
                            </span>
                            <span className="font-mono text-foreground">
                              {formatDisplayDate(
                                selectedInvoice.paidAt,
                                'dd MMM yyyy · HH:mm',
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button
                          type="button"
                          onClick={() => setReceiptModalOpen(true)}
                          className="w-full"
                        >
                          <Printer className="me-1.5 h-4 w-4" />
                          View & Print Official CooPay Receipt
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {receiptArtifact && (
          <PrintableDocumentModal
            open={receiptModalOpen}
            onOpenChange={setReceiptModalOpen}
            artifact={receiptArtifact}
          />
        )}
      </div>
    </RequirePermission>
  );
}
