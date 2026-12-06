'use client';

/**
 * Screen ID: RG-03 & RG-05 | Cooperative Registration & Regulatory Approval Queue
 * - Displays all cooperative registration applications across stages (Pending Area Officer Review,
 *   Endorsed for State Director Approval, Queried, and Approved & Certificate Issued)
 * - Right-hand Two-Tier Regulatory Approval Workbench allowing Area Officer Endorsement,
 *   State Director Final Approval, or Query Issuance with live WorkflowStatusTimeline
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  FileCheck2,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Stamp,
  UserCheck,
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
  OtpAuthorisationModal,
  PageHeader,
  RequirePermission,
  StatusBadge,
  WorkflowStatusTimeline,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  SEED_AREA_OFFICES,
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type KadunaCooperativeRecord,
  type RegistrationStage,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import type { SemanticStatusTone, WorkflowTimelineEntry } from '@/types';
import { toast } from 'sonner';

function getStageTone(stage: RegistrationStage): SemanticStatusTone {
  switch (stage) {
    case 'Approved & Certificate Issued':
      return 'success';
    case 'Area Officer Endorsed — Pending State Director Approval':
      return 'info';
    case 'Submitted — Pending Area Officer Review':
      return 'warning';
    case 'Queried for Additional Documents':
      return 'danger';
    default:
      return 'offline';
  }
}

function buildWorkflowTimeline(
  coop: KadunaCooperativeRecord,
): WorkflowTimelineEntry[] {
  const entries: WorkflowTimelineEntry[] = [
    {
      id: `${coop.id}-enum`,
      status: 'ENUMERATED',
      statusLabel: 'Field Enumeration & Promoter Intake Verified',
      tone: 'info',
      actorName: coop.enumeratedByOfficer,
      actorRole: 'Cooperative Area Office Field Desk',
      timestamp: coop.enumeratedAt,
      comment: `Geotagged at ${coop.gpsLatitude}, ${coop.gpsLongitude} (${coop.lgaName} · ${coop.wardName}). Verified ${coop.totalMembers} founding cooperators.`,
    },
    {
      id: `${coop.id}-submitted`,
      status: 'SUBMITTED',
      statusLabel: 'Registration Dossier & Statutory Bye-Laws Submitted',
      tone: 'info',
      actorName: coop.trustees[0]?.fullName ?? 'Society Promoter Lead',
      actorRole: 'Cooperative President / Applicant',
      timestamp: coop.enumeratedAt,
      comment:
        'Attached signed Proposed Bye-Laws, Minutes of 3 Pre-Registration Promoter Meetings, Feasibility Plan, and Bank Share Capital Deposit Certificate.',
    },
  ];

  if (
    coop.registrationStage ===
      'Area Officer Endorsed — Pending State Director Approval' ||
    coop.registrationStage === 'Approved & Certificate Issued'
  ) {
    entries.push({
      id: `${coop.id}-area-officer`,
      status: 'AREA_ENDORSED',
      statusLabel: 'Endorsed by Cooperative Area Officer',
      tone: 'info',
      actorName:
        coop.areaOfficerReviewer ??
        'Mallam Musa Abdullahi (Area Officer, Kaduna North)',
      actorRole: 'LGA Cooperative Area Officer',
      timestamp: coop.certificateIssuedAt ?? '2026-11-21T11:30:00Z',
      comment:
        coop.reviewerRemarks ||
        'Verified statutory minimum membership, promoter meeting attendance sheets, and share capital deposit at primary settlement bank. Recommended for State Registration.',
    });
  }

  if (coop.registrationStage === 'Queried for Additional Documents') {
    entries.push({
      id: `${coop.id}-queried`,
      status: 'QUERIED',
      statusLabel: 'Application Queried for Clarification',
      tone: 'danger',
      actorName:
        coop.areaOfficerReviewer ??
        'Mallam Musa Abdullahi (Area Officer, Kaduna North)',
      actorRole: 'Regulatory Review Desk',
      timestamp: new Date().toISOString(),
      comment:
        coop.reviewerRemarks ||
        'Please upload the stamped bank statement confirming the paid-up share capital balance and counter-signed promoter attendance register.',
    });
  }

  if (coop.registrationStage === 'Approved & Certificate Issued') {
    entries.push({
      id: `${coop.id}-approved`,
      status: 'APPROVED',
      statusLabel: 'Approved by State Director & Official Certificate Issued',
      tone: 'success',
      actorName:
        coop.approvedByOfficer ??
        'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)',
      actorRole: 'State Director / Registrar of Cooperatives',
      timestamp: coop.certificateIssuedAt ?? '2026-11-24T14:15:00Z',
      comment: `Registered under the Cooperative Societies Law with Registration Number ${coop.registrationNumber} and QR Certificate Control Number ${coop.certificateControlNumber}.`,
    });
  }

  return entries;
}

export function RegistrationQueueScreen() {
  const { hasPermission, hasAnyPermission } = usePermissions();
  const canApply = hasAnyPermission(['registration.apply', 'enumeration.entry']);
  const canReviewCao = hasPermission('registration.review.cao');
  const canReviewDirector = hasPermission('registration.review.director');
  const {
    activeCountry,
    activeStateId,
    activeLgaId,
    setGeographyScope,
  } = useContextScopeStore();
  const { cooperatives, updateRegistrationStage } = useKadunaDemoStore();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [stageFilter, setStageFilter] = React.useState<string>('ALL');
  const [selectedId, setSelectedId] = React.useState<string>(
    cooperatives[0]?.id ?? '',
  );
  const [reviewComment, setReviewComment] = React.useState<string>('');
  const [directorOtpOpen, setDirectorOtpOpen] = React.useState(false);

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
      if (
        activeLgaId &&
        activeLgaId !== 'ALL' &&
        coop.lgaId !== activeLgaId
      ) {
        return false;
      }
      if (stageFilter !== 'ALL' && coop.registrationStage !== stageFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          coop.name.toLowerCase().includes(q) ||
          coop.registrationNumber.toLowerCase().includes(q) ||
          coop.lgaName.toLowerCase().includes(q) ||
          coop.wardName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cooperatives, activeStateId, activeLgaId, stageFilter, searchQuery]);

  const selectedCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === selectedId) ||
      filteredCooperatives[0] ||
      cooperatives[0],
    [cooperatives, filteredCooperatives, selectedId],
  );

  const pendingAreaOfficerCount = cooperatives.filter(
    (c) => c.registrationStage === 'Submitted — Pending Area Officer Review',
  ).length;

  const pendingStateDirectorCount = cooperatives.filter(
    (c) =>
      c.registrationStage ===
      'Area Officer Endorsed — Pending State Director Approval',
  ).length;

  const approvedCount = cooperatives.filter(
    (c) => c.registrationStage === 'Approved & Certificate Issued',
  ).length;

  const queriedCount = cooperatives.filter(
    (c) => c.registrationStage === 'Queried for Additional Documents',
  ).length;

  const handleAreaOfficerEndorse = (coop: KadunaCooperativeRecord) => {
    const lgaOffice = lgasForState.find((l) => l.id === coop.lgaId);
    const officerName =
      lgaOffice?.caoOfficerName ?? 'Mallam Musa Abdullahi (Area Officer)';
    updateRegistrationStage(
      coop.id,
      'Area Officer Endorsed — Pending State Director Approval',
      `${officerName} (${coop.lgaName})`,
      reviewComment.trim() ||
        'Statutory bye-laws, promoter meeting minutes, and share capital bank deposit verified at Area Office level. Forwarded to State Director for final approval.',
    );
    setReviewComment('');
    toast.success(
      `${coop.name} endorsed by Area Officer and forwarded to the State Director of Cooperatives.`,
    );
  };

  const handleStateDirectorApprove = (coop: KadunaCooperativeRecord) => {
    updateRegistrationStage(
      coop.id,
      'Approved & Certificate Issued',
      'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)',
      reviewComment.trim() ||
        `Final statutory approval granted. Registration Certificate ${coop.certificateControlNumber} generated with active QR verification.`,
    );
    setReviewComment('');
    toast.success(
      `${coop.name} approved! Official Registration Certificate (${coop.certificateControlNumber}) issued.`,
    );
  };

  const handleQueryApplication = (coop: KadunaCooperativeRecord) => {
    updateRegistrationStage(
      coop.id,
      'Queried for Additional Documents',
      'Mallam Musa Abdullahi (Area Officer)',
      reviewComment.trim() ||
        'Please attach certified bank statement of share capital deposit and signed minutes of the 3rd pre-registration promoter meeting.',
    );
    setReviewComment('');
    toast.warning(`Query issued to ${coop.name}.`);
  };

  return (
    <RequirePermission
      anyPermissions={[
        'registration.apply',
        'registration.review.cao',
        'registration.review.director',
        'certification.view',
      ]}
    >
    <div className="space-y-6" data-screen-id="RG-05">
      <PageHeader
        screenId="RG-05"
        title="Cooperative Registration & Two-Tier Approval Workbench"
        description="Manage cooperative registration applications from promoter filing through Area Officer verification to State Director approval and automatic certificate issuance."
        statusLabel={`${approvedCount} Certified · ${pendingAreaOfficerCount + pendingStateDirectorCount} In Review`}
        statusTone="success"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/registration/settings">
                Step Config &amp; FDC
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/registration/deregistration">
                De-Registration
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/certification">
                <ShieldCheck className="me-1.5 h-4 w-4 text-primary" />
                Certificate Registry
              </Link>
            </Button>
            {canApply && (
              <Button asChild size="sm">
                <Link href="/coophub/registration/apply">
                  <Plus className="me-1.5 h-4 w-4" />
                  Submit New Registration Application
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {/* 4-Column Hairline KPI Strip */}
      <section
        aria-label="Registration Pipeline Metrics"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
      >
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <button
            type="button"
            onClick={() =>
              setStageFilter(
                stageFilter === 'Submitted — Pending Area Officer Review'
                  ? 'ALL'
                  : 'Submitted — Pending Area Officer Review',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              1. Area Officer Desk Queue
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {pendingAreaOfficerCount}
            </p>
            <div className="mt-2">
              <StatusBadge
                label="Awaiting LGA Area Officer Endorsement"
                tone="warning"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStageFilter(
                stageFilter ===
                  'Area Officer Endorsed — Pending State Director Approval'
                  ? 'ALL'
                  : 'Area Officer Endorsed — Pending State Director Approval',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              2. State Director Final Approval Desk
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {pendingStateDirectorCount}
            </p>
            <div className="mt-2">
              <StatusBadge
                label="Endorsed by Area Officer"
                tone="info"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStageFilter(
                stageFilter === 'Approved & Certificate Issued'
                  ? 'ALL'
                  : 'Approved & Certificate Issued',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              3. Approved & Certificate Issued
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {approvedCount}
            </p>
            <div className="mt-2">
              <StatusBadge
                label="QR Certificate Active"
                tone="success"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setStageFilter(
                stageFilter === 'Queried for Additional Documents'
                  ? 'ALL'
                  : 'Queried for Additional Documents',
              )
            }
            className="cursor-pointer p-5 text-start transition-colors hover:bg-card-subtle/60"
          >
            <span className="text-xs font-medium text-muted-foreground">
              4. Queried Applications
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {queriedCount}
            </p>
            <div className="mt-2">
              <StatusBadge
                label="Awaiting Promoter Response"
                tone={queriedCount > 0 ? 'danger' : 'info'}
              />
            </div>
          </button>
        </div>
      </section>

      {/* Search & Stage Filter Toolbar */}
      <search
        aria-label="Filter Registration Applications"
        className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cooperative name, registration number, LGA or ward..."
              className="h-9 ps-9 text-xs"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              value={activeLgaId ?? 'ALL'}
              onValueChange={(val) =>
                setGeographyScope({
                  stateId:
                    !activeStateId || activeStateId === 'ALL'
                      ? 'NG-KD'
                      : activeStateId,
                  lgaId: val,
                })
              }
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
                {lgasForState.map((lga) => (
                  <SelectItem key={lga.id} value={lga.id}>
                    {lga.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="lg:col-span-4">
            <Select
              value={stageFilter}
              onValueChange={(val) => setStageFilter(val)}
            >
              <SelectTrigger
                aria-label="Filter by Approval Stage"
                className="h-9 text-xs"
              >
                <SelectValue placeholder="All Approval Stages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Approval Stages</SelectItem>
                <SelectItem value="Submitted — Pending Area Officer Review">
                  Submitted — Pending Area Officer Review
                </SelectItem>
                <SelectItem value="Area Officer Endorsed — Pending State Director Approval">
                  Area Officer Endorsed — Pending State Director Approval
                </SelectItem>
                <SelectItem value="Approved & Certificate Issued">
                  Approved & Certificate Issued
                </SelectItem>
                <SelectItem value="Queried for Additional Documents">
                  Queried for Additional Documents
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </search>

      {/* Main Split Workbench: Left Queue Table + Right Officer Review & Approval Panel */}
      {filteredCooperatives.length === 0 ? (
        <NoResultsState
          searchQuery={searchQuery || stageFilter}
          onResetFilters={() => {
            setSearchQuery('');
            setStageFilter('ALL');
            setGeographyScope({ stateId: 'NG-KD', lgaId: 'ALL' });
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Registration Applications Table */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Registration Applications ({filteredCooperatives.length})
              </h2>
              <span className="text-xs text-muted-foreground">
                Select any application to review documents & approve
              </span>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Cooperative registration applications"
              className="overflow-x-auto"
            >
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 ps-3 pe-2 text-start">
                      Cooperative Society & Reg Ref
                    </th>
                    <th className="px-2.5 py-3 text-start">LGA & Ward</th>
                    <th className="px-2.5 py-3 text-end">Members</th>
                    <th className="py-3 ps-2 pe-3 text-start">
                      Current Approval Stage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCooperatives.map((coop) => {
                    const isSelected = selectedCoop?.id === coop.id;
                    return (
                      <tr
                        key={coop.id}
                        onClick={() => setSelectedId(coop.id)}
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
                              <p className="font-semibold">{coop.name}</p>
                              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                {coop.registrationNumber} ·{' '}
                                {coop.cooperativeType}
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
                        </td>
                        <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                          <span className="font-bold text-foreground">
                            {coop.totalMembers}
                          </span>
                          <p className="text-[10px] text-muted-foreground">
                            {formatCurrency(
                              coop.shareCapitalNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </p>
                        </td>
                        <td className="py-3.5 ps-2 pe-3">
                          <StatusBadge
                            label={coop.registrationStage}
                            tone={getStageTone(coop.registrationStage)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 5 Columns: Two-Tier Regulatory Review Dossier & Approval Actions */}
          <div className="space-y-5 lg:col-span-5">
            {selectedCoop ? (
              <>
                <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                  <div className="border-b border-border pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">
                        {selectedCoop.registrationNumber}
                      </span>
                      <StatusBadge
                        label={selectedCoop.registrationStage}
                        tone={getStageTone(selectedCoop.registrationStage)}
                      />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-foreground">
                      {selectedCoop.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {selectedCoop.physicalAddress} ({selectedCoop.lgaName} ·{' '}
                      {selectedCoop.wardName})
                    </p>
                  </div>

                  {/* Statutory Compliance & Documents Checklist */}
                  <div>
                    <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <FileCheck2 className="h-4 w-4 text-primary" />
                      Submitted Statutory Registration Dossier
                    </h4>
                    <div className="divide-y divide-border rounded-xl border border-border/80 bg-card-subtle/40 text-xs">
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          1. Proposed Cooperative Society Bye-Laws (Signed)
                        </span>
                        <StatusBadge label="Verified PDF" tone="success" />
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          2. Minutes of 3 Pre-Registration Promoter Meetings
                        </span>
                        <StatusBadge label="3 Meetings Logged" tone="success" />
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          3. Founding Members Register ({selectedCoop.totalMembers} Members ≥ 10 Min)
                        </span>
                        <StatusBadge label="Threshold Met" tone="success" />
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          <FileText className="h-3.5 w-3.5 text-primary" />
                          4. Share Capital Deposit ({selectedCoop.primaryBankName})
                        </span>
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(
                            selectedCoop.shareCapitalNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Officer Review Note & Two-Tier Approval Controls */}
                  <div className="space-y-3 rounded-xl border border-border bg-card-subtle/50 p-4">
                    <label
                      htmlFor="officer-review-remarks"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Regulatory Officer Review Note / Endorsement Minute
                    </label>
                    <Input
                      id="officer-review-remarks"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Enter endorsement note, approval minute, or query reason..."
                      className="h-9 bg-card text-xs"
                    />

                    <div className="flex flex-col gap-2 pt-1">
                      {canReviewCao &&
                        selectedCoop.registrationStage ===
                          'Submitted — Pending Area Officer Review' && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleAreaOfficerEndorse(selectedCoop)}
                          className="w-full"
                        >
                          <UserCheck className="me-1.5 h-4 w-4" />
                          Step 1: Endorse as LGA Area Officer & Forward to State
                          Director
                        </Button>
                      )}

                      {canReviewDirector &&
                        selectedCoop.registrationStage ===
                          'Area Officer Endorsed — Pending State Director Approval' && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setDirectorOtpOpen(true)}
                          className="w-full"
                        >
                          <Stamp className="me-1.5 h-4 w-4" />
                          Step 2: Grant State Director Final Approval & Issue QR
                          Certificate (2FA OTP)
                        </Button>
                      )}

                      {canReviewDirector &&
                        !canReviewCao &&
                        selectedCoop.registrationStage ===
                          'Submitted — Pending Area Officer Review' && (
                        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
                          Awaiting Tier 1 LGA Area Officer endorsement before State Director final approval can be granted.
                        </p>
                      )}

                      {(canReviewCao || canReviewDirector) &&
                        selectedCoop.registrationStage !==
                          'Approved & Certificate Issued' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleQueryApplication(selectedCoop)}
                          className="w-full text-destructive hover:text-destructive"
                        >
                          <AlertCircle className="me-1.5 h-4 w-4" />
                          Query Application for Additional Documents
                        </Button>
                      )}

                      {!canReviewCao &&
                        !canReviewDirector &&
                        selectedCoop.registrationStage !==
                          'Approved & Certificate Issued' && (
                        <p className="rounded-lg border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground">
                          Read-only applicant view: Regulatory endorsement and approval actions are restricted to LGA Area Officers and the State Director of Cooperatives.
                        </p>
                      )}

                      {selectedCoop.registrationStage ===
                        'Approved & Certificate Issued' && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                            <span className="flex items-center gap-1.5 font-semibold">
                              <CheckCircle2 className="h-4 w-4" />
                              Certificate Control No:{' '}
                              <span className="font-mono">
                                {selectedCoop.certificateControlNumber}
                              </span>
                            </span>
                            <span className="font-mono text-[11px]">
                              {formatDisplayDate(
                                selectedCoop.certificateIssuedAt,
                                'dd MMM yyyy',
                              )}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <Button asChild size="sm" className="w-full">
                              <Link
                                href={`/coophub/certification?coopId=${selectedCoop.id}`}
                              >
                                <ShieldCheck className="me-1.5 h-4 w-4" />
                                View & Print Certificate →
                              </Link>
                            </Button>
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="w-full"
                            >
                              <Link
                                href={`/verify-certificate/${selectedCoop.certificateControlNumber}`}
                              >
                                Verify QR Online →
                              </Link>
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Immutable Approval & Workflow Status History Timeline */}
                <WorkflowStatusTimeline
                  title="Registration & Approval Audit Trail"
                  entries={buildWorkflowTimeline(selectedCoop)}
                />
              </>
            ) : null}
          </div>
        </div>
      )}
      {selectedCoop && (
        <OtpAuthorisationModal
          open={directorOtpOpen}
          onOpenChange={setDirectorOtpOpen}
          title="State Director Statutory Registration Approval (2FA OTP)"
          recipientDescription="Alhaji Suleiman Abdulkadir — State Director (+234 803 ••• 4400)"
          actionLabel="Verify OTP & Issue Registration Certificate"
          onAuthorised={() => handleStateDirectorApprove(selectedCoop)}
        />
      )}
    </div>
    </RequirePermission>
  );
}
