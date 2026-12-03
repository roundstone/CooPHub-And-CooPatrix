'use client';

/**
 * Screen IDs: RG-14, RG-15, RG-16, RG-17 & RG-18
 * CooPHuB Phase 3 (Chunk 3.3) — 9-Step Statutory De-Registration,
 * Deputy Registrar Dossier Preparation -> State Director 2FA Phone OTP Authorisation ->
 * Automatic Certificate Nullification -> Appeal Reinstatement Reversal.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileWarning,
  Printer,
  RotateCcw,
  ShieldAlert,
  Stamp,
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
  OtpAuthorisationModal,
  PageHeader,
  type PrintableArtifactMetadata,
  PrintableDocumentModal,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type DeregStatus =
  | 'Active (Certified)'
  | 'Dossier Prepared — Pending Director OTP'
  | 'De-Registered & Certificate Nullified';

interface DeregistrationCase {
  cooperativeId: string;
  cooperativeName: string;
  registrationNumber: string;
  certificateControlNumber: string;
  reason: string;
  hearingPdfName: string;
  objectionWindowCleared: boolean;
  financialClearanceVerified: boolean;
  preparedBy?: string;
  authorisedBy?: string;
  authorisedAt?: string;
  status: DeregStatus;
}

export function DeregistrationScreen() {
  const { hasPermission } = usePermissions();
  const canInitiate = hasPermission('deregistration.initiate');
  const canAuthoriseOtp = hasPermission('deregistration.authorise_otp');
  const { cooperatives } = useKadunaDemoStore();

  const certifiedCoops = cooperatives.filter(
    (c) => c.registrationStage === 'Approved & Certificate Issued',
  );

  const [selectedCoopId, setSelectedCoopId] = React.useState(
    certifiedCoops[0]?.id ?? cooperatives[0]?.id ?? '',
  );
  const [reason, setReason] = React.useState(
    'Failed Statutory Audit & Dormancy Exceeding 24 Months',
  );
  const [hearingPdfName, setHearingPdfName] = React.useState(
    'Statutory_Inquiry_Hearing_Report_2026.pdf',
  );
  const [objectionCleared, setObjectionCleared] = React.useState(true);
  const [financialCleared, setFinancialCleared] = React.useState(true);

  const [cases, setCases] = React.useState<Record<string, DeregistrationCase>>({});
  const [otpModalMode, setOtpModalMode] = React.useState<
    'DEREGISTER' | 'REINSTATE' | null
  >(null);
  const [noticeModalOpen, setNoticeModalOpen] = React.useState(false);

  const selectedCoop =
    cooperatives.find((c) => c.id === selectedCoopId) ?? cooperatives[0];

  const activeCase: DeregistrationCase | null = selectedCoop
    ? cases[selectedCoop.id] ?? {
        cooperativeId: selectedCoop.id,
        cooperativeName: selectedCoop.name,
        registrationNumber: selectedCoop.registrationNumber,
        certificateControlNumber: selectedCoop.certificateControlNumber,
        reason,
        hearingPdfName,
        objectionWindowCleared: objectionCleared,
        financialClearanceVerified: financialCleared,
        status: 'Active (Certified)',
      }
    : null;

  const handlePrepareDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoop) return;
    if (!objectionCleared || !financialCleared) {
      toast.error(
        'Both the 30-day statutory objection window and financial clearance must be verified before forwarding to the Director.',
      );
      return;
    }

    setCases((prev) => ({
      ...prev,
      [selectedCoop.id]: {
        cooperativeId: selectedCoop.id,
        cooperativeName: selectedCoop.name,
        registrationNumber: selectedCoop.registrationNumber,
        certificateControlNumber: selectedCoop.certificateControlNumber,
        reason,
        hearingPdfName,
        objectionWindowCleared: true,
        financialClearanceVerified: true,
        preparedBy: 'Mrs. Amina Danladi (Deputy Registrar / Processor)',
        status: 'Dossier Prepared — Pending Director OTP',
      },
    }));

    toast.success(
      `Prepared de-registration dossier for ${selectedCoop.name}. Forwarded to State Director for 2FA Phone OTP sign-off.`,
    );
  };

  const handleDirectorConfirm = () => {
    if (!selectedCoop || !activeCase) return;
    if (otpModalMode === 'DEREGISTER') {
      setCases((prev) => ({
        ...prev,
        [selectedCoop.id]: {
          ...activeCase,
          authorisedBy: 'Alhaji Suleiman Abdulkadir (State Director of Cooperatives)',
          authorisedAt: new Date().toISOString(),
          status: 'De-Registered & Certificate Nullified',
        },
      }));
      toast.warning(
        `2FA OTP verified. ${selectedCoop.name} de-registered and certificate ${selectedCoop.certificateControlNumber} marked NULLIFIED.`,
      );
    } else if (otpModalMode === 'REINSTATE') {
      setCases((prev) => ({
        ...prev,
        [selectedCoop.id]: {
          ...activeCase,
          authorisedBy: 'Alhaji Suleiman Abdulkadir (Appeal Reinstatement)',
          authorisedAt: new Date().toISOString(),
          status: 'Active (Certified)',
        },
      }));
      toast.success(
        `2FA OTP verified. Statutory appeal upheld — ${selectedCoop.name} reinstated to Active status.`,
      );
    }
    setOtpModalMode(null);
  };

  const noticeArtifact: PrintableArtifactMetadata | null = activeCase
    ? {
        documentType: 'DEREGISTRATION_NOTICE',
        title: 'OFFICIAL NOTICE OF COOPERATIVE DE-REGISTRATION & CERTIFICATE NULLIFICATION',
        subtitle: `Statutory Cancellation Order · Cooperative Societies Law`,
        serialNumber: `DEREG-${activeCase.registrationNumber}`,
        controlNumber: activeCase.certificateControlNumber,
        recipientName: activeCase.cooperativeName,
        issuedBy: 'Directorate of Cooperative Societies',
        issuedDate: formatDisplayDate(
          activeCase.authorisedAt ?? new Date().toISOString(),
          'dd MMMM yyyy',
        ),
        isNullified: activeCase.status === 'De-Registered & Certificate Nullified',
        fields: [
          {
            label: 'Registration Number',
            value: activeCase.registrationNumber,
            isMono: true,
          },
          {
            label: 'Nullified Certificate Control No.',
            value: activeCase.certificateControlNumber,
            isMono: true,
          },
          { label: 'Statutory Cancellation Ground', value: activeCase.reason },
          {
            label: 'Hearing / Inquiry Evidence',
            value: activeCase.hearingPdfName,
            isMono: true,
          },
          {
            label: 'Processor (Maker)',
            value: activeCase.preparedBy ?? 'Deputy Registrar',
          },
          {
            label: 'Authorising Officer (2FA OTP)',
            value: activeCase.authorisedBy ?? 'State Director',
          },
        ],
        footerSignatoryName: 'Alhaji Suleiman Abdulkadir',
        footerSignatoryTitle: 'State Director / Registrar of Cooperatives',
      }
    : null;

  return (
    <RequirePermission
      anyPermissions={['deregistration.initiate', 'deregistration.authorise_otp']}
    >
      <div data-screen-id="RG-14" className="space-y-6">
        <PageHeader
          screenId="RG-16"
          title="Statutory De-Registration & Certificate Nullification"
          description="Segregated Maker-Checker cancellation workflow: Deputy Registrar prepares statutory dossier & clears objections, then State Director executes cancellation via 2FA Phone OTP."
          statusLabel={activeCase?.status ?? 'Active'}
          statusTone={
            activeCase?.status === 'De-Registered & Certificate Nullified'
              ? 'danger'
              : activeCase?.status === 'Dossier Prepared — Pending Director OTP'
                ? 'warning'
                : 'success'
          }
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/registration">
                <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                Back to Registration Queue
              </Link>
            </Button>
          }
        />

        {/* Cooperative Lookup Selector */}
        <section
          aria-label="Select Cooperative for De-Registration Review"
          className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3 text-xs"
        >
          <Label htmlFor="dereg-coop-select">
            Lookup Registered Cooperative &amp; Certificate Control Number
          </Label>
          <Select value={selectedCoopId} onValueChange={setSelectedCoopId}>
            <SelectTrigger id="dereg-coop-select" className="h-10 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cooperatives.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} ({c.certificateControlNumber})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>

        {activeCase && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Cols: Step 1 Processor Dossier Builder */}
            <form
              onSubmit={handlePrepareDossier}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 text-xs lg:col-span-7"
            >
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <FileWarning className="h-4 w-4 text-amber-600" />
                  <h2 className="text-sm font-bold text-foreground">
                    Stage 1: Deputy Registrar / Processor Case Dossier
                  </h2>
                </div>
                <StatusBadge label="Maker Stage" tone="info" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dereg-reason">
                  Statutory Cancellation Ground *
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="dereg-reason" className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Failed Statutory Audit & Dormancy Exceeding 24 Months">
                      Failed Statutory Audit &amp; Dormancy Exceeding 24 Months
                    </SelectItem>
                    <SelectItem value="Voluntary Special General Meeting Dissolution Resolution">
                      Voluntary Special General Meeting Dissolution Resolution
                    </SelectItem>
                    <SelectItem value="Membership Dropped Below Statutory Minimum Threshold">
                      Membership Dropped Below Statutory Minimum Threshold
                    </SelectItem>
                    <SelectItem value="Fraud / Misappropriation Confirmed by Inspectorate Inquiry">
                      Fraud / Misappropriation Confirmed by Inspectorate Inquiry
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dereg-pdf">
                  Mandatory Inquiry / Hearing Report PDF *
                </Label>
                <Input
                  id="dereg-pdf"
                  value={hearingPdfName}
                  onChange={(e) => setHearingPdfName(e.target.value)}
                  className="h-9 font-mono text-xs"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-card-subtle/40 p-3.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={objectionCleared}
                    onChange={(e) => setObjectionCleared(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>
                    30-day statutory objection window elapsed with no unresolved stays
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={financialCleared}
                    onChange={(e) => setFinancialCleared(e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span>
                    CooPay revolving grants &amp; financial clearances verified
                  </span>
                </label>
              </div>

              {canInitiate &&
                activeCase.status === 'Active (Certified)' && (
                  <Button type="submit" size="sm" className="w-full">
                    <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                    Submit Dossier to State Director for 2FA OTP Approval
                  </Button>
                )}
            </form>

            {/* Right 5 Cols: Stage 2 Director 2FA OTP & Certificate Nullification */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4 text-xs lg:col-span-5">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-destructive" />
                  <h2 className="text-sm font-bold text-foreground">
                    Stage 2: State Director OTP &amp; Nullification
                  </h2>
                </div>
                <StatusBadge label="Checker Stage" tone="warning" />
              </div>

              <div className="rounded-xl border border-border bg-card-subtle/40 p-4 space-y-1.5">
                <p className="font-semibold text-foreground">
                  {activeCase.cooperativeName}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Control No: {activeCase.certificateControlNumber}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Current Status:{' '}
                  <strong className="text-foreground">{activeCase.status}</strong>
                </p>
              </div>

              {activeCase.status ===
                'Dossier Prepared — Pending Director OTP' &&
                canAuthoriseOtp && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => setOtpModalMode('DEREGISTER')}
                  >
                    <Stamp className="me-1.5 h-3.5 w-3.5" />
                    Enter Director 2FA OTP &amp; Nullify Certificate
                  </Button>
                )}

              {activeCase.status ===
                'De-Registered & Certificate Nullified' && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-destructive">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-bold">
                        Certificate {activeCase.certificateControlNumber} NULLIFIED
                      </p>
                      <p className="text-[11px] mt-0.5">
                        Public QR portal now displays DE-REGISTERED / NULLIFIED warning.
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    className="w-full"
                    onClick={() => setNoticeModalOpen(true)}
                  >
                    <Printer className="me-1.5 h-3.5 w-3.5" />
                    Print Official De-Registration Notice
                  </Button>

                  {canAuthoriseOtp && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setOtpModalMode('REINSTATE')}
                    >
                      <RotateCcw className="me-1.5 h-3.5 w-3.5" />
                      Uphold Statutory Appeal &amp; Reinstate (2FA OTP)
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <OtpAuthorisationModal
          open={Boolean(otpModalMode)}
          onOpenChange={(open) => {
            if (!open) setOtpModalMode(null);
          }}
          title={
            otpModalMode === 'REINSTATE'
              ? 'Director Appeal Reinstatement (2FA OTP)'
              : 'Director De-Registration & Certificate Nullification (2FA OTP)'
          }
          recipientDescription="Alhaji Suleiman Abdulkadir — State Director (+234 803 ••• 4400)"
          actionLabel={
            otpModalMode === 'REINSTATE'
              ? 'Verify OTP & Reinstate Cooperative'
              : 'Verify OTP & Nullify Certificate'
          }
          onAuthorised={handleDirectorConfirm}
        />

        {noticeArtifact && (
          <PrintableDocumentModal
            open={noticeModalOpen}
            onOpenChange={setNoticeModalOpen}
            artifact={noticeArtifact}
          />
        )}
      </div>
    </RequirePermission>
  );
}
