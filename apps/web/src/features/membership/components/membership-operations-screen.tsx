'use client';

/**
 * Screen IDs: MB-05..MB-14
 * Coopatrix Phase 6 — Membership Application Assessment, Approval/Rejection Letters,
 * Teller Barcode Lookup, Printable Digital Passbook, Member Exit Settlement, and Next-of-Kin Nominees.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  FileText,
  LogOut,
  Printer,
  QrCode,
  UserCheck,
  Users,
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
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type MembershipOpsTab =
  | 'assessment'
  | 'passbook'
  | 'exit-nominees'
  | 'suspension';

interface MembershipApplicant {
  id: string;
  fullName: string;
  phone: string;
  proposedShares: number;
  kycStatus: 'NIN Verified' | 'Pending KYC';
  status: 'Pending Assessment' | 'Approved' | 'Rejected';
  memberNumber?: string;
  decisionNote?: string;
}

const INITIAL_APPLICANTS: MembershipApplicant[] = [
  {
    id: 'APP-MB-01',
    fullName: 'Sadiq Umar Danjuma',
    phone: '+234 803 441 9021',
    proposedShares: 50,
    kycStatus: 'NIN Verified',
    status: 'Pending Assessment',
  },
  {
    id: 'APP-MB-02',
    fullName: 'Hauwa Abdullahi Garba',
    phone: '+234 809 211 7743',
    proposedShares: 100,
    kycStatus: 'NIN Verified',
    status: 'Pending Assessment',
  },
];

export function MembershipOperationsScreen() {
  const { activeCountry, activeCooperativeName } = useContextScopeStore();
  const { members } = useKadunaDemoStore();

  const [activeTab, setActiveTab] =
    React.useState<MembershipOpsTab>('assessment');
  const [applicants, setApplicants] =
    React.useState<MembershipApplicant[]>(INITIAL_APPLICANTS);
  const [numberPrefix, setNumberPrefix] = React.useState('ZSM-2026-');

  // MB-08..MB-10: Barcode lookup & passbook
  const [barcodeQuery, setBarcodeQuery] = React.useState(
    members[0]?.memberNumber ?? '',
  );

  // MB-11..MB-14: Exit & Nominees
  const [exitMemberId, setExitMemberId] = React.useState(members[0]?.id ?? '');
  const [nomineeName, setNomineeName] = React.useState('Fatima Sani');
  const [nomineeRelationship, setNomineeRelationship] =
    React.useState('Spouse');
  const [nomineeSharePercent, setNomineeSharePercent] = React.useState('100');
  const [exitedMemberIds, setExitedMemberIds] = React.useState<string[]>([]);
  const [memberStatuses, setMemberStatuses] = React.useState<
    Record<string, 'Active' | 'Suspended' | 'Expelled (Past Member)' | 'Deceased — Nominee Takeover' | 'Deceased — Estate Settled'>
  >({});
  const [deathResolutionMode, setDeathResolutionMode] = React.useState<
    'nominee-takeover' | 'family-payout'
  >('nominee-takeover');

  const [printableDoc, setPrintableDoc] =
    React.useState<PrintableArtifactMetadata | null>(null);

  const matchedMember = React.useMemo(() => {
    const q = barcodeQuery.trim().toLowerCase();
    if (!q) return members[0];
    return (
      members.find(
        (m) =>
          m.memberNumber.toLowerCase().includes(q) ||
          m.fullName.toLowerCase().includes(q),
      ) ?? members[0]
    );
  }, [barcodeQuery, members]);

  const exitMember = React.useMemo(
    () => members.find((m) => m.id === exitMemberId) ?? members[0],
    [exitMemberId, members],
  );

  const handleAssessApplicant = (
    id: string,
    decision: 'Approved' | 'Rejected',
  ) => {
    setApplicants((prev) =>
      prev.map((app, idx) =>
        app.id === id
          ? {
              ...app,
              status: decision,
              memberNumber:
                decision === 'Approved'
                  ? `${numberPrefix}0${420 + idx}`
                  : undefined,
              decisionNote:
                decision === 'Approved'
                  ? 'Management Committee approved application and allotted shares.'
                  : 'Incomplete guarantor attestation.',
            }
          : app,
      ),
    );
    toast.success(
      decision === 'Approved'
        ? 'Applicant approved and assigned cooperative membership number.'
        : 'Membership application rejected.',
    );
  };

  const openDecisionLetter = (app: MembershipApplicant) => {
    setPrintableDoc({
      title:
        app.status === 'Approved'
          ? 'Formal Membership Approval Letter'
          : 'Membership Application Decision Notice',
      subtitle: 'Management Committee Membership Assessment Decision',
      documentType: 'COOPERATOR_RESPONSE',
      serialNumber: app.memberNumber ?? app.id,
      controlNumber: `MB-${app.memberNumber ?? app.id}`,
      issuedDate: formatDisplayDate(new Date().toISOString()),
      issuedBy: activeCooperativeName,
      recipientName: app.fullName,
      fields: [
        { label: 'Applicant Name', value: app.fullName },
        { label: 'Application Status', value: app.status },
        {
          label: 'Assigned Membership No.',
          value: app.memberNumber ?? 'Not Assigned',
          isMono: true,
        },
        {
          label: 'Subscribed Shares',
          value: `${app.proposedShares} Ordinary Shares`,
          isMono: true,
        },
        {
          label: 'Committee Remarks',
          value: app.decisionNote ?? 'Reviewed by Membership Committee.',
        },
      ],
    });
  };

  const openDigitalPassbookPrint = () => {
    if (!matchedMember) return;
    setPrintableDoc({
      title: 'Member Digital Passbook Statement',
      subtitle: 'Verified Cooperative Equity, Savings & Loan Standing',
      documentType: 'DIGITAL_PASSBOOK',
      serialNumber: matchedMember.memberNumber,
      controlNumber: `PB-${matchedMember.memberNumber}`,
      issuedDate: formatDisplayDate(new Date().toISOString()),
      issuedBy: activeCooperativeName,
      recipientName: matchedMember.fullName,
      fields: [
        {
          label: 'Membership Number',
          value: matchedMember.memberNumber,
          isMono: true,
        },
        {
          label: 'Share Capital',
          value: formatCurrency(
            matchedMember.shareCapitalNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
        {
          label: 'Regular Savings',
          value: formatCurrency(
            matchedMember.regularSavingsBalanceNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
        {
          label: 'Active Loan Balance',
          value: formatCurrency(
            matchedMember.activeLoanBalanceNaira,
            activeCountry.currencySymbol,
          ),
          isMono: true,
        },
      ],
    });
  };

  const handleSaveNominee = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Updated Next-of-Kin (${nomineeName} — ${nomineeSharePercent}%) for ${exitMember?.fullName}.`,
    );
  };

  const handleProcessExit = () => {
    if (!exitMember) return;
    setExitedMemberIds((prev) =>
      prev.includes(exitMember.id) ? prev : [...prev, exitMember.id],
    );
    toast.success(
      `Processed voluntary exit settlement calculation for ${exitMember.fullName}.`,
    );
  };

  const netExitSettlement = exitMember
    ? exitMember.shareCapitalNaira +
      exitMember.regularSavingsBalanceNaira -
      exitMember.activeLoanBalanceNaira
    : 0;

  return (
    <RequirePermission
      anyPermissions={['membership.assess', 'membership.teller']}
    >
      <div className="space-y-6" data-screen-id="MB-05">
        <PageHeader
          screenId="MB-05"
          title="Membership Assessment, Digital Passbook & Exit Workbench"
          description="Assess new membership applications, issue approval letters, scan member barcodes for teller passbooks, and process exits or nominee updates."
          statusLabel={`${applicants.filter((a) => a.status === 'Pending Assessment').length} Pending Assessment`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/membership">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Membership Registry
              </Link>
            </Button>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Membership operations tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assessment'}
            onClick={() => setActiveTab('assessment')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'assessment'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Assessment &amp; Letters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'passbook'}
            onClick={() => setActiveTab('passbook')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'passbook'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            Barcode Lookup &amp; Passbook
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'exit-nominees'}
            onClick={() => setActiveTab('exit-nominees')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'exit-nominees'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <LogOut className="h-3.5 w-3.5" />
            Exit Settlement &amp; Nominees
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'suspension'}
            onClick={() => setActiveTab('suspension')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'suspension'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Suspension, Expulsion &amp; Death Takeover
          </button>
        </div>

        {/* Tab 1: Assessment & Letters (MB-05..MB-07) */}
        {activeTab === 'assessment' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  Auto-Numbering Prefix &amp; Application Queue
                </h2>
                <p className="text-xs text-muted-foreground">
                  Approved applicants automatically receive sequential membership numbers using your society prefix.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="mb-prefix" className="text-xs font-semibold">
                  Prefix:
                </Label>
                <Input
                  id="mb-prefix"
                  value={numberPrefix}
                  onChange={(e) => setNumberPrefix(e.target.value)}
                  className="h-8 w-36 font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-3">
              {applicants.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {app.fullName}
                      </span>
                      <StatusBadge label={app.kycStatus} tone="info" />
                      <StatusBadge
                        label={app.status}
                        tone={
                          app.status === 'Approved'
                            ? 'success'
                            : app.status === 'Rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {app.phone} · Proposed Shares: {app.proposedShares}
                      {app.memberNumber
                        ? ` · Assigned ID: ${app.memberNumber}`
                        : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {app.status === 'Pending Assessment' ? (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            handleAssessApplicant(app.id, 'Approved')
                          }
                        >
                          <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                          Approve &amp; Assign ID
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleAssessApplicant(app.id, 'Rejected')
                          }
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openDecisionLetter(app)}
                      >
                        <FileText className="me-1.5 h-3.5 w-3.5" />
                        Print Decision Letter
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Teller Barcode Lookup & Digital Passbook (MB-08..MB-10) */}
        {activeTab === 'passbook' && matchedMember && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3">
              <Label
                htmlFor="barcode-scan"
                className="text-xs font-bold text-foreground"
              >
                Teller Barcode / Membership Number Lookup
              </Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  id="barcode-scan"
                  placeholder="Scan barcode or enter Membership No. / Name..."
                  value={barcodeQuery}
                  onChange={(e) => setBarcodeQuery(e.target.value)}
                  className="max-w-md font-mono text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openDigitalPassbookPrint}
                >
                  <Printer className="me-1.5 h-3.5 w-3.5" />
                  Print Digital Passbook
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-bold text-foreground">
                    Digital Passbook — {matchedMember.fullName}
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {matchedMember.memberNumber}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-[11px] text-muted-foreground">
                    Ordinary Share Capital
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
                    {formatCurrency(
                      matchedMember.shareCapitalNaira,
                      activeCountry.currencySymbol,
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-[11px] text-muted-foreground">
                    Regular Savings Balance
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-700">
                    {formatCurrency(
                      matchedMember.regularSavingsBalanceNaira,
                      activeCountry.currencySymbol,
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-[11px] text-muted-foreground">
                    Active SACCO Loan Balance
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-700">
                    {formatCurrency(
                      matchedMember.activeLoanBalanceNaira,
                      activeCountry.currencySymbol,
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Exit Settlement & Next-of-Kin Nominees (MB-11..MB-14) */}
        {activeTab === 'exit-nominees' && exitMember && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleSaveNominee}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Next-of-Kin &amp; Beneficiary Nominee Registry
                </h2>
              </div>
              <div>
                <Label className="text-xs font-semibold">Select Member</Label>
                <Select value={exitMemberId} onValueChange={setExitMemberId}>
                  <SelectTrigger
                    aria-label="Select member for exit or nominee"
                    className="mt-1"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.fullName} ({m.memberNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <Label
                    htmlFor="nominee-name"
                    className="text-xs font-semibold"
                  >
                    Nominee Name
                  </Label>
                  <Input
                    id="nominee-name"
                    value={nomineeName}
                    onChange={(e) => setNomineeName(e.target.value)}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="nominee-rel"
                    className="text-xs font-semibold"
                  >
                    Relationship
                  </Label>
                  <Input
                    id="nominee-rel"
                    value={nomineeRelationship}
                    onChange={(e) => setNomineeRelationship(e.target.value)}
                    className="mt-1 h-9 text-xs"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="nominee-pct"
                    className="text-xs font-semibold"
                  >
                    Allocation (%)
                  </Label>
                  <Input
                    id="nominee-pct"
                    type="number"
                    value={nomineeSharePercent}
                    onChange={(e) => setNomineeSharePercent(e.target.value)}
                    className="mt-1 h-9 font-mono text-xs"
                  />
                </div>
              </div>
              <Button type="submit" size="sm">
                Save Nominee Allocation
              </Button>
            </form>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  Voluntary Exit &amp; Net Settlement Calculator
                </h2>
                {exitedMemberIds.includes(exitMember.id) && (
                  <StatusBadge label="Exit Processed" tone="success" />
                )}
              </div>
              <div className="space-y-2 rounded-xl bg-muted/40 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Share Capital</span>
                  <span className="font-mono font-semibold">
                    {formatCurrency(
                      exitMember.shareCapitalNaira,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Regular Savings
                  </span>
                  <span className="font-mono font-semibold">
                    {formatCurrency(
                      exitMember.regularSavingsBalanceNaira,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Less Active Loan Offset
                  </span>
                  <span className="font-mono font-semibold text-rose-600">
                    -
                    {formatCurrency(
                      exitMember.activeLoanBalanceNaira,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-bold text-foreground">
                  <span>Net Member Exit Settlement</span>
                  <span className="font-mono">
                    {formatCurrency(
                      netExitSettlement,
                      activeCountry.currencySymbol,
                    )}
                  </span>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={handleProcessExit}
              >
                <LogOut className="me-1.5 h-3.5 w-3.5" />
                Approve Voluntary Member Exit
              </Button>
            </div>
          </div>
        )}

        {/* Tab 4: Suspension, Expulsion & Deceased Nominee Takeover (G2) */}
        {activeTab === 'suspension' && exitMember && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  Board Suspension &amp; Expulsion Control
                </h2>
                <StatusBadge
                  label={memberStatuses[exitMember.id] ?? 'Active'}
                  tone={
                    (memberStatuses[exitMember.id] ?? 'Active') === 'Active'
                      ? 'success'
                      : 'warning'
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Active Member: <strong>{exitMember.fullName}</strong> (
                {exitMember.memberNumber}). Expelled or deceased member numbers are permanently archived as Past Member and never re-allocated.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMemberStatuses((prev) => ({
                      ...prev,
                      [exitMember.id]: 'Suspended',
                    }));
                    toast.warning(
                      `Issued Board Suspension & Show-Cause notice to ${exitMember.fullName}.`,
                    );
                  }}
                >
                  Suspend Member
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    setMemberStatuses((prev) => ({
                      ...prev,
                      [exitMember.id]: 'Expelled (Past Member)',
                    }));
                    toast.error(
                      `${exitMember.fullName} expelled and archived as Past Member.`,
                    );
                  }}
                >
                  Expel (Archive Past Member)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setMemberStatuses((prev) => ({
                      ...prev,
                      [exitMember.id]: 'Active',
                    }));
                    toast.success(`Reinstated ${exitMember.fullName} to Active.`);
                  }}
                >
                  Reinstate Active
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Deceased Member Resolution (Nominee Takeover vs. Estate Payout)
              </h2>
              <div>
                <Label className="text-xs font-semibold">
                  Resolution Path
                </Label>
                <Select
                  value={deathResolutionMode}
                  onValueChange={(v) =>
                    setDeathResolutionMode(
                      v as 'nominee-takeover' | 'family-payout',
                    )
                  }
                >
                  <SelectTrigger aria-label="Deceased member resolution path" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nominee-takeover">
                      Nominee Assumes Membership (No Cash Payout)
                    </SelectItem>
                    <SelectItem value="family-payout">
                      Nominee Declines — Disburse Net Estate to Family
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const statusLabel =
                    deathResolutionMode === 'nominee-takeover'
                      ? 'Deceased — Nominee Takeover'
                      : 'Deceased — Estate Settled';
                  setMemberStatuses((prev) => ({
                    ...prev,
                    [exitMember.id]: statusLabel,
                  }));
                  toast.success(
                    deathResolutionMode === 'nominee-takeover'
                      ? `Transferred shares, savings & loans to nominee (${nomineeName}); archived ${exitMember.memberNumber}.`
                      : `Settled net estate (${formatCurrency(netExitSettlement, activeCountry.currencySymbol)}) to family; archived ${exitMember.memberNumber}.`,
                  );
                }}
              >
                Execute Deceased Member Resolution
              </Button>
            </div>
          </div>
        )}

        {printableDoc && (
          <PrintableDocumentModal
            open={Boolean(printableDoc)}
            onOpenChange={(open) => {
              if (!open) setPrintableDoc(null);
            }}
            artifact={printableDoc}
          />
        )}
      </div>
    </RequirePermission>
  );
}
