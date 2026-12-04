'use client';

/**
 * Screen ID: CE-01 & CE-03 | Official Cooperative Certificate Registry & Ceremonial QR Certificate Preview
 * - Lists all certified cooperative societies with unique Registration Number and QR Control Number
 * - Live Ceremonial Certificate Frame with Official State Seal, Scannable QR Code, Linear Barcode,
 *   Registrar Signature, and one-click Print / Download PDF / Verify Online actions
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Award,
  Building2,
  Download,
  ExternalLink,
  Printer,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NoResultsState,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  SEED_STATES_OR_REGIONS,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type KadunaCooperativeRecord,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

export function CertificationRegistryScreen() {
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives } = useKadunaDemoStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [printModalOpen, setPrintModalOpen] = React.useState(false);

  const certifiedCooperatives = React.useMemo(
    () =>
      cooperatives.filter(
        (c) =>
          c.registrationStage === 'Approved & Certificate Issued' &&
          matchesContextScope(
            c.stateId,
            activeCountry.id,
            activeStateId && activeStateId !== 'ALL' ? activeStateId : undefined,
          ),
      ),
    [cooperatives, activeCountry.id, activeStateId],
  );

  const filteredCertificates = React.useMemo(() => {
    if (!searchQuery.trim()) return certifiedCooperatives;
    const q = searchQuery.toLowerCase();
    return certifiedCooperatives.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.registrationNumber.toLowerCase().includes(q) ||
        c.certificateControlNumber.toLowerCase().includes(q) ||
        c.lgaName.toLowerCase().includes(q) ||
        c.wardName.toLowerCase().includes(q),
    );
  }, [certifiedCooperatives, searchQuery]);

  const [selectedCertId, setSelectedCertId] = React.useState<string>(
    certifiedCooperatives[0]?.id ?? '',
  );

  const selectedCoop: KadunaCooperativeRecord | undefined = React.useMemo(
    () =>
      certifiedCooperatives.find((c) => c.id === selectedCertId) ||
      filteredCertificates[0] ||
      certifiedCooperatives[0],
    [certifiedCooperatives, filteredCertificates, selectedCertId],
  );

  const activeStateRecord = React.useMemo(
    () =>
      SEED_STATES_OR_REGIONS.find(
        (s) => s.id === (selectedCoop?.stateId ?? activeStateId ?? 'NG-KD'),
      ),
    [selectedCoop?.stateId, activeStateId],
  );

  const printableArtifact: PrintableArtifactMetadata | null = React.useMemo(() => {
    if (!selectedCoop) return null;
    return {
      documentType: 'CERTIFICATE',
      title: 'CERTIFICATE OF COOPERATIVE REGISTRATION',
      subtitle:
        'Issued pursuant to the Nigerian Cooperative Societies Act & State Cooperative Societies Law',
      serialNumber: selectedCoop.registrationNumber,
      controlNumber: selectedCoop.certificateControlNumber,
      recipientName: selectedCoop.name,
      issuedBy:
        activeStateRecord?.namedMinistry ??
        'Kaduna State Ministry of Agriculture — Directorate of Cooperatives',
      issuedDate: formatDisplayDate(
        selectedCoop.certificateIssuedAt ?? '2026-11-24T14:15:00Z',
        'dd MMMM yyyy',
      ),
      fields: [
        {
          label: 'Registration Number',
          value: selectedCoop.registrationNumber,
          isMono: true,
        },
        {
          label: 'Certificate Control Number',
          value: selectedCoop.certificateControlNumber,
          isMono: true,
        },
        {
          label: 'Cooperative Sector Classification',
          value: selectedCoop.cooperativeType,
        },
        {
          label: `Jurisdiction & ${activeCountry.addressLabels.level3}`,
          value: `${selectedCoop.stateName} · ${selectedCoop.lgaName} · ${selectedCoop.wardName}`,
        },
        {
          label: 'Registered Office Address',
          value: selectedCoop.physicalAddress,
        },
        {
          label: 'Verified Membership & Paid-Up Capital',
          value: `${selectedCoop.totalMembers} Members · ${formatCurrency(selectedCoop.shareCapitalNaira, activeCountry.currencySymbol, 0)}`,
          isMono: true,
        },
      ],
      footerSignatoryName:
        activeStateRecord?.directorName ?? 'Alhaji Suleiman Abdulkadir',
      footerSignatoryTitle:
        'Director / Registrar of Cooperative Societies, Kaduna State',
    };
  }, [selectedCoop, activeStateRecord, activeCountry.currencySymbol]);

  return (
    <RequirePermission
      anyPermissions={[
        'certification.view',
        'certification.issue',
        'registration.apply',
      ]}
    >
    <div className="space-y-6" data-screen-id="CE-03">
      <PageHeader
        screenId="CE-03"
        title="Cooperative Registration Certificates & QR Verification Registry"
        description="Official digital registry of cooperative certificates featuring tamper-evident alphanumeric control numbers, scannable QR verification codes, and Registrar attestation."
        statusLabel={`${certifiedCooperatives.length} Active Certificates`}
        statusTone="success"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/certification/manage">
                Re-Issue &amp; Templates
              </Link>
            </Button>
            {selectedCoop && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPrintModalOpen(true)}
                >
                  <Printer className="me-1.5 h-4 w-4" />
                  Print / Export PDF
                </Button>
                <Button asChild size="sm">
                  <Link
                    href={`/verify-certificate/${selectedCoop.certificateControlNumber}`}
                  >
                    <QrCode className="me-1.5 h-4 w-4" />
                    Open Public QR Verification Portal
                  </Link>
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Search Bar */}
      <search
        aria-label="Search Issued Certificates"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search certificate control number (CERT-NG-KD-...), registration number, or society name..."
            className="h-9 ps-9 text-xs"
          />
        </div>
      </search>

      {filteredCertificates.length === 0 ? (
        <NoResultsState
          searchQuery={searchQuery}
          onResetFilters={() => setSearchQuery('')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 5 Columns: Certified Cooperatives Directory */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between border-b border-border/70 pb-3">
              <h2 className="text-sm font-semibold text-foreground">
                Issued Certificates ({filteredCertificates.length})
              </h2>
              <span className="text-xs text-muted-foreground">
                Select to inspect certificate
              </span>
            </div>

            <div className="divide-y divide-border">
              {filteredCertificates.map((coop) => {
                const isSelected = selectedCoop?.id === coop.id;
                return (
                  <button
                    key={coop.id}
                    type="button"
                    onClick={() => setSelectedCertId(coop.id)}
                    className={`flex w-full cursor-pointer flex-col gap-1.5 rounded-xl p-3.5 text-start transition-colors ${
                      isSelected
                        ? 'bg-primary/10 ring-1 ring-primary/40'
                        : 'hover:bg-card-subtle/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {coop.certificateControlNumber}
                      </span>
                      <StatusBadge label="Active & Verified" tone="success" />
                    </div>
                    <p className="text-xs font-bold text-foreground">
                      {coop.name}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span>
                        {coop.lgaName} · {coop.wardName}
                      </span>
                      <span className="font-mono">
                        Reg: {coop.registrationNumber}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Columns: Ceremonial Official Registration Certificate Preview */}
          <div className="lg:col-span-7">
            {selectedCoop && printableArtifact ? (
              <div className="rounded-2xl border-2 border-accent-gold/60 bg-card p-6 shadow-sm sm:p-8 space-y-6">
                {/* Top Bar: Serial & Control Number */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Registration Number
                    </span>
                    <p className="font-mono text-sm font-bold text-foreground">
                      {selectedCoop.registrationNumber}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                    AUTHENTIC DIGITAL CERTIFICATE
                  </div>

                  <div className="text-end">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Certificate Control Number
                    </span>
                    <p className="font-mono text-sm font-bold text-primary">
                      {selectedCoop.certificateControlNumber}
                    </p>
                  </div>
                </div>

                {/* Ceremonial Crest & State Ministry Heading */}
                <div className="text-center space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/50 bg-accent-gold/10 text-accent-gold">
                    <Award className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-gold">
                    {printableArtifact.issuedBy}
                  </p>
                  <h2
                    className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {printableArtifact.title}
                  </h2>
                  <p className="mx-auto max-w-lg text-xs text-muted-foreground leading-relaxed">
                    This is to certify that the cooperative society named below
                    has complied with the statutory requirements of the
                    Cooperative Societies Law and is duly registered as a body
                    corporate with limited liability:
                  </p>
                  <div className="pt-2">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/8 px-5 py-2.5 text-base font-bold text-primary sm:text-lg">
                      <Building2 className="h-5 w-5 shrink-0" />
                      <span>{selectedCoop.name}</span>
                    </div>
                  </div>
                </div>

                {/* Structured Certificate Attributes Grid */}
                <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-border bg-card-subtle/50 p-4 sm:grid-cols-2">
                  {printableArtifact.fields.map((field) => (
                    <div key={field.label} className="space-y-0.5">
                      <span className="text-[11px] text-muted-foreground">
                        {field.label}
                      </span>
                      <p
                        className={`text-xs font-semibold text-foreground ${
                          field.isMono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {field.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Bottom Bar: Interactive Scannable QR Code + Registrar Seal & Signature */}
                <div className="flex flex-col items-start justify-between gap-5 border-t border-border pt-5 sm:flex-row sm:items-end">
                  <div className="flex items-center gap-3.5">
                    <Link
                      href={`/verify-certificate/${selectedCoop.certificateControlNumber}`}
                      title="Click to test QR online verification"
                      className="group relative flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-primary/40 bg-white p-2 text-slate-900 shadow-2xs transition-transform hover:scale-105"
                    >
                      <QrCode className="h-14 w-14" />
                    </Link>
                    <div className="space-y-1">
                      <div
                        aria-label="Certificate Linear Barcode"
                        className="h-5 w-40 bg-[repeating-linear-gradient(90deg,#0f172a,#0f172a_2px,transparent_2px,transparent_4px,#0f172a_4px,#0f172a_5px,transparent_5px,transparent_8px)] dark:bg-[repeating-linear-gradient(90deg,#e2e8f0,#e2e8f0_2px,transparent_2px,transparent_4px,#e2e8f0_4px,#e2e8f0_5px,transparent_5px,transparent_8px)]"
                      />
                      <p className="font-mono text-[11px] font-semibold text-foreground">
                        QR VERIFY: {selectedCoop.certificateControlNumber}
                      </p>
                      <Link
                        href={`/verify-certificate/${selectedCoop.certificateControlNumber}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        Verify authenticity online
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  <div className="text-start sm:text-end">
                    <div className="mb-1 inline-block border-b border-foreground/40 px-4 pb-0.5 font-serif text-base italic text-foreground">
                      {printableArtifact.footerSignatoryName}
                    </div>
                    <p className="text-xs font-bold text-foreground">
                      {printableArtifact.footerSignatoryTitle}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Given at Kaduna this {printableArtifact.issuedDate}
                    </p>
                  </div>
                </div>

                {/* Action Footer: Print, PDF, Share, Proceed to CooPay */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPrintModalOpen(true)}
                    >
                      <Printer className="me-1.5 h-3.5 w-3.5" />
                      Print Certificate
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toast.success(
                          `Downloaded ${selectedCoop.certificateControlNumber}.pdf`,
                        )
                      }
                    >
                      <Download className="me-1.5 h-3.5 w-3.5" />
                      Download PDF
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toast.success(
                          `Verification URL copied for ${selectedCoop.certificateControlNumber}`,
                        )
                      }
                    >
                      <Share2 className="me-1.5 h-3.5 w-3.5" />
                      Share Link
                    </Button>
                  </div>

                  <Button asChild size="sm">
                    <Link href="/coophub/coopay">
                      Proceed to CooPay Levies →
                    </Link>
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {printableArtifact && (
        <PrintableDocumentModal
          open={printModalOpen}
          onOpenChange={setPrintModalOpen}
          artifact={printableArtifact}
        />
      )}
    </div>
    </RequirePermission>
  );
}
