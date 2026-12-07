'use client';

/**
 * Screen ID: SH-19 | Third-Party Limited View Sandboxes
 * Satisfies Client Clarification A5: Scoped External Sandboxes with Zero Lateral Visibility,
 * Context & Mandate Header Banner, NDPA PII Masking, 3-to-5 Tab Focused Workspace,
 * Watermarked Exports, and Immutable Third-Party Action Logging.
 */

import * as React from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  GraduationCap,
  Lock,
  MessageSquarePlus,
  Printer,
  Scale,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UploadCloud,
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
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  StatusBadge,
  TablePagination,
  usePagination,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useAuthStore } from '@/stores/use-auth-store';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type SandboxPersonaId =
  | 'EXTERNAL_AUDITOR'
  | 'EMPLOYER_HR_OFFICER'
  | 'LIQUIDATOR'
  | 'INSTITUTIONAL_OFFTAKER'
  | 'MEAT_COMMISSION'
  | 'TRAINING_PROVIDER';

interface SandboxPersonaMeta {
  id: SandboxPersonaId;
  roleTitle: string;
  platformScope: string;
  sponsoringEntity: string;
  engagementRef: string;
  accessExpiresAt: string;
  mandateMode: 'Read-Only + Audit Annotations' | 'Scoped Submission Sandbox';
  hiddenScopeNote: string;
  tabs: Array<{ id: string; label: string }>;
}

const SANDBOX_PERSONAS: SandboxPersonaMeta[] = [
  {
    id: 'EXTERNAL_AUDITOR',
    roleTitle: 'External Auditor (Statutory / AGM Appointed)',
    platformScope: 'Coopatrix (Single Society · 45-Day Window)',
    sponsoringEntity: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    engagementRef: 'AUD-ENG-KD-2026-019',
    accessExpiresAt: '2026-12-31',
    mandateMode: 'Read-Only + Audit Annotations',
    hiddenScopeNote:
      'Blocked: GL journal posting, loan approvals, withdrawals, payroll edits, and unmasked member BVN/NIN.',
    tabs: [
      { id: 'registers', label: 'Financial & Treasury Registers' },
      { id: 'loans', label: 'Loan Portfolio & PAR' },
      { id: 'queries', label: 'Audit Queries & Opinion' },
    ],
  },
  {
    id: 'EMPLOYER_HR_OFFICER',
    roleTitle: 'Employer HR / Payroll Remittance Officer',
    platformScope: 'Coopatrix (Assigned Employer Code: KDSG-MIN-AG)',
    sponsoringEntity: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    engagementRef: 'EMP-CHK-KD-2026-044',
    accessExpiresAt: '2027-06-30',
    mandateMode: 'Scoped Submission Sandbox',
    hiddenScopeNote:
      'Blocked: Members from other employers, total member savings balances, internal loan terms, and guarantors.',
    tabs: [
      { id: 'schedule', label: 'Outward Stop-Order Schedule' },
      { id: 'upload', label: 'Upload Remittance & Proof' },
      { id: 'history', label: 'Matched Variance Batches' },
    ],
  },
  {
    id: 'LIQUIDATOR',
    roleTitle: 'Court / Registrar-Appointed Liquidator',
    platformScope: 'CooPHuB & Coopatrix (De-Registered Society Only)',
    sponsoringEntity: 'Sabon Gari Legacy Produce Cooperative (Under Winding-Up)',
    engagementRef: 'LIQ-ORD-KD-2026-007',
    accessExpiresAt: '2027-03-15',
    mandateMode: 'Scoped Submission Sandbox',
    hiddenScopeNote:
      'Blocked: Normal operations (new loans, deposits, AGM voting) are frozen. Zero access to other active societies.',
    tabs: [
      { id: 'frozen', label: 'Frozen Balance Sheet' },
      { id: 'claims', label: 'Creditor & Depositor Claims' },
      { id: 'escrow', label: 'Asset Realization Ledger' },
    ],
  },
  {
    id: 'INSTITUTIONAL_OFFTAKER',
    roleTitle: 'Institutional Off-Taker / Public Buyer',
    platformScope: 'Cooperative Super-Mart & CooPHuB Cluster Bridge',
    sponsoringEntity: 'Kaduna North Verified Maize & Grains Cluster',
    engagementRef: 'OFF-B2B-NG-2026-112',
    accessExpiresAt: '2027-12-31',
    mandateMode: 'Scoped Submission Sandbox',
    hiddenScopeNote:
      'Blocked: Society internal financials, member lists, loan books, and cooperative-only member discount tiers.',
    tabs: [
      { id: 'catalog', label: 'Cluster Wholesale Catalog' },
      { id: 'traceability', label: 'QA & Provenance Certificates' },
      { id: 'rfq', label: 'Bulk RFQ & Escrow Orders' },
    ],
  },
  {
    id: 'MEAT_COMMISSION',
    roleTitle: 'Institutional Off-Taker / Meat Commission',
    platformScope: 'CooPHuB Livestock / AMCU Consignment Portal',
    sponsoringEntity: 'Zaria & Igabi Cattle Marketing Union (AMCU)',
    engagementRef: 'MC-ABT-KD-2026-031',
    accessExpiresAt: '2027-05-01',
    mandateMode: 'Scoped Submission Sandbox',
    hiddenScopeNote:
      'Blocked: Individual farmer loan deductions, input credit balances, and cooperative treasury accounts.',
    tabs: [
      { id: 'manifest', label: 'Consignment Manifest & Permits' },
      { id: 'grading', label: 'Cold Dressed Mass (CDM) Grid' },
      { id: 'settlement', label: 'Consignment Settlement' },
    ],
  },
  {
    id: 'TRAINING_PROVIDER',
    roleTitle: 'Accredited Training Provider / Institute',
    platformScope: 'CooPHuB Training & Capacity Sub-Module',
    sponsoringEntity: 'Kaduna State Cooperative Institute (Tudun Wada)',
    engagementRef: 'TRN-COH-KD-2026-009',
    accessExpiresAt: '2026-12-20',
    mandateMode: 'Scoped Submission Sandbox',
    hiddenScopeNote:
      'Blocked: Cooperative financial health, compliance ratings, and member savings or loan records.',
    tabs: [
      { id: 'cohort', label: 'Assigned Cohort Roster' },
      { id: 'scores', label: 'Attendance & Competency Scores' },
      { id: 'certs', label: 'QR Certificate Issuance' },
    ],
  },
];

function maskSensitiveId(value: string, unmasked: boolean): string {
  if (unmasked) return value;
  const clean = value.trim();
  if (clean.length <= 4) return '****';
  return `••••••${clean.slice(-4)}`;
}

export function ThirdPartySandboxScreen() {
  const { user } = useAuthStore();
  const { activeCountry } = useContextScopeStore();
  const { members, loans } = useKadunaDemoStore();
  const auditorMembersPagination = usePagination(members, 20);
  const auditorLoansPagination = usePagination(loans, 20);

  const defaultPersona: SandboxPersonaId =
    user.role === 'EMPLOYER_HR_OFFICER'
      ? 'EMPLOYER_HR_OFFICER'
      : user.role === 'LIQUIDATOR'
        ? 'LIQUIDATOR'
        : user.role === 'VENDOR'
          ? 'INSTITUTIONAL_OFFTAKER'
          : 'EXTERNAL_AUDITOR';

  const [personaId, setPersonaId] =
    React.useState<SandboxPersonaId>(defaultPersona);
  const activePersona =
    SANDBOX_PERSONAS.find((p) => p.id === personaId) ?? SANDBOX_PERSONAS[0];

  const [activeTabId, setActiveTabId] = React.useState<string>(
    activePersona.tabs[0].id,
  );
  const [unmaskKycAuditFlag, setUnmaskKycAuditFlag] = React.useState(false);
  const [auditQueryText, setAuditQueryText] = React.useState('');
  const [auditNotes, setAuditNotes] = React.useState<
    Array<{ id: string; note: string; author: string; timestamp: string }>
  >([
    {
      id: 'aq-1',
      note: 'Confirmed 25% Statutory Reserve and 5% Education Fund appropriation matches audited trial balance.',
      author: 'KPMG Cooperative Assurance Desk',
      timestamp: '2026-12-01T10:15:00Z',
    },
  ]);
  const [actionLog, setActionLog] = React.useState<
    Array<{ id: string; action: string; timestamp: string }>
  >([
    {
      id: 'log-1',
      action: `Authenticated into ${activePersona.roleTitle} sandbox (${activePersona.engagementRef})`,
      timestamp: '2026-12-02T09:00:00Z',
    },
  ]);
  const [payrollFileName, setPayrollFileName] = React.useState(
    'KDSG_Nov2026_CheckOff_Remittance.csv',
  );
  const [rfqTonnage, setRfqTonnage] = React.useState('40');
  const [cdmWeightKg, setCdmWeightKg] = React.useState('248');
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  React.useEffect(() => {
    setActiveTabId(activePersona.tabs[0].id);
  }, [activePersona]);

  const recordAuditAction = (action: string) => {
    setActionLog((prev) => [
      { id: `log-${Date.now()}`, action, timestamp: new Date().toISOString() },
      ...prev,
    ]);
  };

  const watermarkString = `WATERMARK: ${user.fullName} · ${user.email} · ${activePersona.engagementRef} · ${formatDisplayDate(new Date().toISOString(), 'dd MMM yyyy HH:mm')}`;

  const watermarkedArtifact: PrintableArtifactMetadata = React.useMemo(
    () => ({
      documentType: 'COOPERATOR_RESPONSE',
      title: `${activePersona.roleTitle} — Scoped Workpaper Extract`,
      subtitle: `${activePersona.sponsoringEntity} · ${watermarkString}`,
      serialNumber: activePersona.engagementRef,
      controlNumber: `3P-${activePersona.id.slice(0, 4)}-${new Date().getFullYear()}`,
      recipientName: activePersona.sponsoringEntity,
      issuedBy: 'CooPHuB & Coopatrix Third-Party Zero-Trust Sandbox',
      issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMM yyyy · HH:mm'),
      fields: [
        { label: 'External Mandate Role', value: activePersona.roleTitle },
        { label: 'Engagement Reference', value: activePersona.engagementRef, isMono: true },
        { label: 'Access Expiry Date', value: activePersona.accessExpiresAt, isMono: true },
        { label: 'Security Watermark', value: watermarkString },
      ],
      footerSignatoryName: user.fullName,
      footerSignatoryTitle: `Scoped External User (${activePersona.engagementRef})`,
    }),
    [activePersona, user.fullName, watermarkString],
  );

  return (
    <div data-screen-id="SH-19" className="space-y-6">
      <PageHeader
        screenId="SH-19"
        title="Third-Party Limited View Sandboxes"
        description="Purpose-built, time-bound external workspaces with zero lateral visibility, automatic NDPA identity masking, watermarked exports, and immutable access logging."
        statusLabel={`Expires ${activePersona.accessExpiresAt}`}
        statusTone="warning"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={personaId}
              onValueChange={(v) => {
                const next = v as SandboxPersonaId;
                setPersonaId(next);
                recordAuditAction(`Switched sandbox preview to ${next}`);
              }}
            >
              <SelectTrigger
                aria-label="Select Third-Party Sandbox Persona"
                className="h-8 w-72 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SANDBOX_PERSONAS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.roleTitle}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                recordAuditAction(
                  `Generated watermarked workpaper PDF (${activePersona.engagementRef})`,
                );
                setPrintModalOpen(true);
              }}
            >
              <Printer className="me-1.5 h-3.5 w-3.5" />
              Watermarked PDF
            </Button>
          </div>
        }
      />

      {/* Persistent Context & Mandate Header Banner */}
      <section
        aria-label="Third-Party Mandate and Access Window Banner"
        className="rounded-2xl border border-amber-500/40 bg-amber-500/8 p-5 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="Zero-Trust External Sandbox" tone="warning" />
              <StatusBadge label={activePersona.mandateMode} tone="info" />
            </div>
            <h2 className="text-base font-bold text-foreground">
              {activePersona.roleTitle}
            </h2>
            <p className="text-xs text-muted-foreground">
              Sponsoring Mandate:{' '}
              <strong className="text-foreground">
                {activePersona.sponsoringEntity}
              </strong>{' '}
              · Scope: {activePersona.platformScope}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1 text-end text-xs">
            <span className="font-mono font-bold text-foreground">
              Ref: {activePersona.engagementRef}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-800 dark:text-amber-300">
              <CalendarClock className="h-3.5 w-3.5" />
              Auto-Revokes: {activePersona.accessExpiresAt} 23:59
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-border bg-card/80 px-3.5 py-2.5 text-[11px] text-muted-foreground">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
          <span>{activePersona.hiddenScopeNote}</span>
        </div>
      </section>

      {/* Focused 3-Tab Sandbox Workspace */}
      <div className="rounded-2xl border border-border bg-card shadow-2xs">
        <div
          role="tablist"
          aria-label="Third-party sandbox workspace tabs"
          className="flex overflow-x-auto border-b border-border px-5"
        >
          {activePersona.tabs.map((tab) => {
            const selected = activeTabId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTabId(tab.id)}
                className={`relative shrink-0 px-4 py-3.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'text-primary after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          {/* 1. EXTERNAL AUDITOR */}
          {personaId === 'EXTERNAL_AUDITOR' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  NDPA Privacy Masking is active by default on member BVN and NIN fields.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setUnmaskKycAuditFlag((prev) => !prev);
                      recordAuditAction(
                        `${!unmaskKycAuditFlag ? 'Enabled' : 'Disabled'} temporary KYC audit unmask flag`,
                      );
                    }}
                  >
                    {unmaskKycAuditFlag ? (
                      <EyeOff className="me-1.5 h-3.5 w-3.5" />
                    ) : (
                      <Eye className="me-1.5 h-3.5 w-3.5" />
                    )}
                    {unmaskKycAuditFlag
                      ? 'Re-Mask Member PII'
                      : 'Grant Temporary KYC Audit Unmask'}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      recordAuditAction('Downloaded watermarked Auditor CSV');
                      toast.success('Exported watermarked Audit Workpaper CSV.');
                    }}
                  >
                    <Download className="me-1.5 h-3.5 w-3.5" />
                    Watermarked CSV
                  </Button>
                </div>
              </div>

              {activeTabId === 'registers' && (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Member Equity and KYC Audit Extract"
                  className="overflow-x-auto"
                >
                  <table className="w-full border-collapse text-start text-xs">
                    <thead>
                      <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                        <th className="py-2.5 px-3 text-start">Member ID</th>
                        <th className="py-2.5 px-3 text-start">Cooperator</th>
                        <th className="py-2.5 px-3 text-start">Masked NIN</th>
                        <th className="py-2.5 px-3 text-end">Share Capital</th>
                        <th className="py-2.5 px-3 text-end">Savings</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {auditorMembersPagination.paginatedItems.map((m) => (
                        <tr key={m.id}>
                          <th
                            scope="row"
                            className="py-2.5 px-3 text-start font-mono text-primary"
                          >
                            {m.memberNumber}
                          </th>
                          <td className="py-2.5 px-3 font-medium">
                            {m.fullName}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-muted-foreground">
                            {maskSensitiveId(m.nationalIdNin, unmaskKycAuditFlag)}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                            {formatCurrency(
                              m.shareCapitalNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                            {formatCurrency(
                              m.regularSavingsBalanceNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <TablePagination
                    page={auditorMembersPagination.page}
                    totalPages={auditorMembersPagination.totalPages}
                    totalItems={auditorMembersPagination.totalItems}
                    startIndex={auditorMembersPagination.startIndex}
                    endIndex={auditorMembersPagination.endIndex}
                    onPageChange={auditorMembersPagination.setPage}
                    itemLabel="members"
                  />
                </div>
              )}

              {activeTabId === 'loans' && (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Audit Loan Portfolio Extract"
                  className="overflow-x-auto"
                >
                  <table className="w-full border-collapse text-start text-xs">
                    <thead>
                      <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                        <th className="py-2.5 px-3 text-start">Loan Ref</th>
                        <th className="py-2.5 px-3 text-start">Borrower</th>
                        <th className="py-2.5 px-3 text-end">Principal</th>
                        <th className="py-2.5 px-3 text-end">Outstanding</th>
                        <th className="py-2.5 px-3 text-start">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {auditorLoansPagination.paginatedItems.map((l) => (
                        <tr key={l.id}>
                          <th
                            scope="row"
                            className="py-2.5 px-3 text-start font-mono text-primary"
                          >
                            {l.loanNumber}
                          </th>
                          <td className="py-2.5 px-3">{l.memberName}</td>
                          <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                            {formatCurrency(
                              l.principalAmountNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                            {formatCurrency(
                              l.outstandingBalanceNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge label={l.status} tone="info" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <TablePagination
                    page={auditorLoansPagination.page}
                    totalPages={auditorLoansPagination.totalPages}
                    totalItems={auditorLoansPagination.totalItems}
                    startIndex={auditorLoansPagination.startIndex}
                    endIndex={auditorLoansPagination.endIndex}
                    onPageChange={auditorLoansPagination.setPage}
                    itemLabel="loans"
                  />
                </div>
              )}

              {activeTabId === 'queries' && (
                <div className="space-y-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!auditQueryText.trim()) return;
                      setAuditNotes((prev) => [
                        {
                          id: `aq-${Date.now()}`,
                          note: auditQueryText.trim(),
                          author: user.fullName,
                          timestamp: new Date().toISOString(),
                        },
                        ...prev,
                      ]);
                      recordAuditAction('Posted Audit Query / Management Letter note');
                      setAuditQueryText('');
                      toast.success('Audit query logged to Management Letter.');
                    }}
                    className="flex flex-col gap-2 sm:flex-row"
                  >
                    <Input
                      value={auditQueryText}
                      onChange={(e) => setAuditQueryText(e.target.value)}
                      placeholder="Log an Audit Query or Management Letter observation..."
                      className="h-9 text-xs"
                    />
                    <Button type="submit" size="sm">
                      <MessageSquarePlus className="me-1.5 h-3.5 w-3.5" />
                      Post Audit Note
                    </Button>
                  </form>

                  <div className="space-y-2">
                    {auditNotes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-border bg-card-subtle/40 p-3.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {n.author}
                          </span>
                          <span className="font-mono">
                            {formatDisplayDate(n.timestamp, 'dd MMM yyyy HH:mm')}
                          </span>
                        </div>
                        <p className="text-foreground">{n.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. EMPLOYER HR / PAYROLL REMITTANCE */}
          {personaId === 'EMPLOYER_HR_OFFICER' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-card-subtle/40 p-4 text-xs space-y-2">
                <p className="font-semibold text-foreground">
                  Monthly Outward Stop-Order Demand Schedule (Employer Code: KDSG-MIN-AG)
                </p>
                <p className="text-muted-foreground">
                  Only employee Staff IDs, names, and authorized monthly deduction amounts are exposed. Total savings balances and internal loan guarantors remain hidden.
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-border p-4">
                <div className="flex-1 min-w-56 space-y-1">
                  <Label htmlFor="employer-csv-input">
                    Remittance Batch File (.csv / .xlsx)
                  </Label>
                  <Input
                    id="employer-csv-input"
                    value={payrollFileName}
                    onChange={(e) => setPayrollFileName(e.target.value)}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    recordAuditAction(
                      `Uploaded employer payroll remittance batch ${payrollFileName}`,
                    );
                    toast.success(
                      `Submitted ${payrollFileName} for Stop-Order Waterfall matching (Funeral → Loan → Savings).`,
                    );
                  }}
                >
                  <UploadCloud className="me-1.5 h-3.5 w-3.5" />
                  Upload Remittance &amp; Bank Proof
                </Button>
              </div>
            </div>
          )}

          {/* 3. LIQUIDATOR */}
          {personaId === 'LIQUIDATOR' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-card-subtle/40 p-3.5">
                  <span className="text-muted-foreground">
                    Frozen Member Savings &amp; Share Liabilities
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-foreground">
                    {formatCurrency(18450000, activeCountry.currencySymbol, 0)}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card-subtle/40 p-3.5">
                  <span className="text-muted-foreground">
                    Realizable Asset &amp; Loan Recoveries
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(14200000, activeCountry.currencySymbol, 0)}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card-subtle/40 p-3.5">
                  <span className="text-muted-foreground">
                    Pro-Rata Distribution Ratio
                  </span>
                  <p className="mt-1 font-mono text-base font-bold text-primary">
                    76.96%
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  recordAuditAction('Generated Pro-Rata Liquidation Distribution Schedule');
                  toast.success(
                    'Generated Pro-Rata Liquidation Schedule for Registrar review.',
                  );
                }}
              >
                <Scale className="me-1.5 h-3.5 w-3.5" />
                Submit Final Liquidation Return to Registrar
              </Button>
            </div>
          )}

          {/* 4. INSTITUTIONAL OFF-TAKER */}
          {personaId === 'INSTITUTIONAL_OFFTAKER' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground flex items-center gap-1.5">
                    <ShoppingBag className="h-4 w-4 text-primary" />
                    Kaduna North Maize &amp; Grains Cluster — 250 MT Verified Surplus
                  </span>
                  <StatusBadge label="Hub-Verified Surplus" tone="success" />
                </div>
                <p className="text-muted-foreground">
                  Origin: 4 Primary Societies (Kaduna North &amp; Igabi) · Moisture: 11.8% · Clearing Hub: Kaduna State Grain Hub.
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-48 space-y-1">
                  <Label htmlFor="rfq-tonnage">Bulk RFQ Volume (MT)</Label>
                  <Input
                    id="rfq-tonnage"
                    type="number"
                    min={5}
                    value={rfqTonnage}
                    onChange={(e) => setRfqTonnage(e.target.value)}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    recordAuditAction(`Submitted Bulk RFQ for ${rfqTonnage} MT`);
                    toast.success(
                      `Bulk RFQ for ${rfqTonnage} MT routed to Cluster Marketing Committee & Clearing House Escrow.`,
                    );
                  }}
                >
                  <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                  Submit Bulk Off-Take Bid / RFQ
                </Button>
              </div>
            </div>
          )}

          {/* 5. MEAT COMMISSION */}
          {personaId === 'MEAT_COMMISSION' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-border bg-card-subtle/40 p-4 space-y-1.5">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-primary" />
                  Consignment #MC-KD-2026-088 · 42 Head of Cattle (Zaria AMCU)
                </p>
                <p className="text-muted-foreground">
                  Vet Permit: VET-KD-9921 · Police Movement Clearance: NPF-ZAR-4410 · Chiefdom Attestation: Recorded
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-56 space-y-1">
                  <Label htmlFor="cdm-weight">
                    Avg. Cold Dressed Mass (kg / carcass)
                  </Label>
                  <Input
                    id="cdm-weight"
                    type="number"
                    value={cdmWeightKg}
                    onChange={(e) => setCdmWeightKg(e.target.value)}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    recordAuditAction(
                      `Logged CDM grading (${cdmWeightKg} kg avg) for MC-KD-2026-088`,
                    );
                    toast.success(
                      `Recorded Cold Dressed Mass (${cdmWeightKg} kg) and triggered AMCU settlement invoice.`,
                    );
                  }}
                >
                  <FileCheck2 className="me-1.5 h-3.5 w-3.5" />
                  Post CDM Grading &amp; Trigger Settlement
                </Button>
              </div>
            </div>
          )}

          {/* 6. TRAINING PROVIDER */}
          {personaId === 'TRAINING_PROVIDER' && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-border bg-card-subtle/40 p-4 space-y-1">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  Cohort #TRN-2026-09: Cooperative Governance, Audit &amp; Digital Bookkeeping
                </p>
                <p className="text-muted-foreground">
                  36 Elected Trustees &amp; Secretaries enrolled across Kaduna North &amp; Chikun LGAs.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  recordAuditAction('Uploaded cohort competency scores & issued QR certificates');
                  toast.success(
                    'Competency scores saved and QR-verifiable Training Certificates issued.',
                  );
                }}
              >
                <ShieldCheck className="me-1.5 h-3.5 w-3.5" />
                Save Competency Scores &amp; Issue QR Certificates
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Immutable Third-Party Action Log */}
      <section
        aria-label="Immutable Third-Party Sandbox Audit Log"
        className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Immutable External Access &amp; Action Log
            </h3>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">
            Visible to Cooperative Board &amp; Tier 1 Inspectors
          </span>
        </div>
        <div className="divide-y divide-border text-xs">
          {actionLog.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2"
            >
              <span className="text-foreground">{entry.action}</span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {formatDisplayDate(entry.timestamp, 'dd MMM yyyy · HH:mm')}
              </span>
            </div>
          ))}
        </div>
      </section>

      <PrintableDocumentModal
        open={printModalOpen}
        onOpenChange={setPrintModalOpen}
        artifact={watermarkedArtifact}
      />
    </div>
  );
}
