'use client';

/**
 * Screen IDs: EN-05, EN-06, EN-07, EN-08, EN-12 & EN-13
 * CooPHuB Phase 2 — Enumeration Data Clerk 5-Stage OCR & Follow-Up Workbench,
 * Duplicate Resolution Queue, Active/Inactive Classification Rule Engine,
 * and First vs. Second Database Freeze & Diff Governance.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  FileScan,
  GitCompare,
  Lock,
  PhoneCall,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  XCircle,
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
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import type { SemanticStatusTone } from '@/types';
import { toast } from 'sonner';

type WorkbenchTab = 'ocr' | 'duplicates' | 'classification' | 'databases';

type ClerkSubmissionStatus =
  | 'Received'
  | 'OCR Extracted'
  | 'In Review'
  | 'Awaiting Follow-Up'
  | 'Duplicate Flagged'
  | 'Verified'
  | 'Rejected';

type IntakeChannel =
  | 'Online Form'
  | 'Hand Delivery (QR Proof)'
  | 'Email PDF'
  | 'WhatsApp';

interface ClerkSubmissionItem {
  id: string;
  reference: string;
  cooperativeName: string;
  lgaName: string;
  wardName: string;
  channel: IntakeChannel;
  status: ClerkSubmissionStatus;
  ocrConfidencePercent: number;
  extractedMembers: number;
  extractedShareCapitalNaira: number;
  extractedPresident: string;
  extractedPhone: string;
  omittedFields: string[];
  receivedAt: string;
  scanSummary: string;
}

interface FollowUpCallLog {
  id: string;
  submissionId: string;
  respondentName: string;
  phone: string;
  outcome: string;
  clarifiedFields: string;
  loggedAt: string;
}

interface DuplicateCandidatePair {
  id: string;
  incomingName: string;
  incomingRef: string;
  existingName: string;
  existingRegNo: string;
  matchReason: string;
  similarityScore: number;
  resolution: 'Pending Review' | 'Confirmed Distinct' | 'Merged' | 'Rejected';
}

const INITIAL_SUBMISSIONS: ClerkSubmissionItem[] = [
  {
    id: 'SUB-EN-001',
    reference: 'RAW-KD-2026-0812',
    cooperativeName: 'Kajuru Cassava & Ginger Growers Cooperative Society',
    lgaName: 'Chikun LGA',
    wardName: 'Kujama / Kajuru Border Ward',
    channel: 'Hand Delivery (QR Proof)',
    status: 'OCR Extracted',
    ocrConfidencePercent: 94,
    extractedMembers: 68,
    extractedShareCapitalNaira: 6800000,
    extractedPresident: 'Mr.Bitrus Yohanna',
    extractedPhone: '+234 803 551 9023',
    omittedFields: ['Primary Bank Account Number'],
    receivedAt: '2026-12-01T11:20:00Z',
    scanSummary:
      '4-page physical Appendix A1 Form scanned at Kaduna South Area Office (QR Batch #HD-9941). Signature & Ward stamp detected.',
  },
  {
    id: 'SUB-EN-002',
    reference: 'RAW-KD-2026-0815',
    cooperativeName: 'Tudun Wada Tailors & Textile Workers Multipurpose Coop',
    lgaName: 'Kaduna South LGA',
    wardName: 'Tudun Wada Ward',
    channel: 'WhatsApp',
    status: 'Awaiting Follow-Up',
    ocrConfidencePercent: 81,
    extractedMembers: 45,
    extractedShareCapitalNaira: 4500000,
    extractedPresident: 'Hajiya Mariya Sani',
    extractedPhone: '+234 806 210 7781',
    omittedFields: ['Treasurer NIN', 'Last AGM Date'],
    receivedAt: '2026-12-01T14:05:00Z',
    scanSummary:
      'Submitted via official CooPHuB WhatsApp intake bot. Page 2 photo slightly blurred; follow-up call scheduled.',
  },
  {
    id: 'SUB-EN-003',
    reference: 'RAW-KD-2026-0819',
    cooperativeName: 'Samaru Dairy & Fresh Milk Collectors Cooperative Ltd',
    lgaName: 'Sabon Gari LGA',
    wardName: 'Samaru Ward',
    channel: 'Email PDF',
    status: 'In Review',
    ocrConfidencePercent: 98,
    extractedMembers: 112,
    extractedShareCapitalNaira: 14200000,
    extractedPresident: 'Alhaji Bello Abdullahi',
    extractedPhone: '+234 802 889 1140',
    omittedFields: [],
    receivedAt: '2026-12-02T08:40:00Z',
    scanSummary:
      'Digitally filled editable PDF received via kaduna.enum@coophub.gov.ng. All 19 general fields & 3 trustees extracted.',
  },
];

const INITIAL_DUPLICATES: DuplicateCandidatePair[] = [
  {
    id: 'DUP-01',
    incomingName: 'Zazzau Sunrise Multi-Purpose Coop Society',
    incomingRef: 'RAW-KD-2026-0804',
    existingName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    existingRegNo: 'KD-COOP-2026-00142',
    matchReason: '94% Fuzzy Name Match + Matching Bank Account (2034891204)',
    similarityScore: 94,
    resolution: 'Pending Review',
  },
  {
    id: 'DUP-02',
    incomingName: 'Rigasa Groundnut Millers Women Cooperative',
    incomingRef: 'RAW-KD-2026-0809',
    existingName: 'Rigasa Groundnut & Shea Women Producers Coop Ltd',
    existingRegNo: 'KD-COOP-2026-00108',
    matchReason: '82% Fuzzy Name Match + Same Ward (Turunku / Rigasa)',
    similarityScore: 82,
    resolution: 'Pending Review',
  },
];

function getClerkStatusTone(status: ClerkSubmissionStatus): SemanticStatusTone {
  switch (status) {
    case 'Verified':
      return 'success';
    case 'OCR Extracted':
    case 'In Review':
      return 'info';
    case 'Duplicate Flagged':
    case 'Rejected':
      return 'danger';
    default:
      return 'warning';
  }
}

export function EnumerationWorkbenchScreen() {
  const { hasPermission } = usePermissions();
  const canReviewOcr = hasPermission('enumeration.ocr.review');
  const canFreezeDb = hasPermission('enumeration.database.freeze');
  const { activeCountry } = useContextScopeStore();
  const { cooperatives, addOrUpdateEnumeratedCooperative } = useKadunaDemoStore();

  const [activeTab, setActiveTab] = React.useState<WorkbenchTab>('ocr');
  const [submissions, setSubmissions] =
    React.useState<ClerkSubmissionItem[]>(INITIAL_SUBMISSIONS);
  const [selectedSubId, setSelectedSubId] = React.useState<string>(
    INITIAL_SUBMISSIONS[0].id,
  );
  const [channelFilter, setChannelFilter] = React.useState<string>('ALL');

  // Editable OCR Fields
  const selectedSubmission =
    submissions.find((s) => s.id === selectedSubId) ?? submissions[0];
  const [editCoopName, setEditCoopName] = React.useState(
    selectedSubmission?.cooperativeName ?? '',
  );
  const [editMembers, setEditMembers] = React.useState(
    String(selectedSubmission?.extractedMembers ?? 0),
  );
  const [editCapital, setEditCapital] = React.useState(
    String(selectedSubmission?.extractedShareCapitalNaira ?? 0),
  );
  const [editPresident, setEditPresident] = React.useState(
    selectedSubmission?.extractedPresident ?? '',
  );

  React.useEffect(() => {
    if (!selectedSubmission) return;
    setEditCoopName(selectedSubmission.cooperativeName);
    setEditMembers(String(selectedSubmission.extractedMembers));
    setEditCapital(String(selectedSubmission.extractedShareCapitalNaira));
    setEditPresident(selectedSubmission.extractedPresident);
  }, [selectedSubmission]);

  // Follow-up Call Log State
  const [callLogs, setCallLogs] = React.useState<FollowUpCallLog[]>([
    {
      id: 'call-1',
      submissionId: 'SUB-EN-002',
      respondentName: 'Hajiya Mariya Sani',
      phone: '+234 806 210 7781',
      outcome: 'Promised to resend Treasurer NIN via WhatsApp before 5pm',
      clarifiedFields: 'Treasurer NIN, Last AGM Date',
      loggedAt: '2026-12-01T16:10:00Z',
    },
  ]);
  const [callOutcome, setCallOutcome] = React.useState('');

  // Duplicates State
  const [duplicates, setDuplicates] =
    React.useState<DuplicateCandidatePair[]>(INITIAL_DUPLICATES);

  // Classification Rule Engine State (C2)
  const [maxAgmMonths, setMaxAgmMonths] = React.useState(12);
  const [agmGraceDays, setAgmGraceDays] = React.useState(90);
  const [minActiveMembers, setMinActiveMembers] = React.useState(10);
  const [maxDormancyDays, setMaxDormancyDays] = React.useState(180);
  const [classificationSweepRun, setClassificationSweepRun] = React.useState(false);

  // First vs Second DB Freeze State (C3)
  const [isFirstDbFrozen, setIsFirstDbFrozen] = React.useState(false);
  const [firstDbFrozenAt, setFirstDbFrozenAt] = React.useState<string | null>(null);
  const [freezeOtpOpen, setFreezeOtpOpen] = React.useState(false);

  const filteredSubmissions = React.useMemo(
    () =>
      submissions.filter(
        (s) => channelFilter === 'ALL' || s.channel === channelFilter,
      ),
    [submissions, channelFilter],
  );

  const handleVerifyAndPromote = () => {
    if (!selectedSubmission) return;
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === selectedSubmission.id
          ? {
              ...s,
              cooperativeName: editCoopName,
              extractedMembers: Number(editMembers) || s.extractedMembers,
              extractedShareCapitalNaira:
                Number(editCapital) || s.extractedShareCapitalNaira,
              extractedPresident: editPresident,
              status: 'Verified',
            }
          : s,
      ),
    );

    addOrUpdateEnumeratedCooperative({
      registrationNumber: `KD-COOP-2026-00${cooperatives.length + 143}`,
      certificateControlNumber: `CERT-NG-KD-2026-00${cooperatives.length + 143}`,
      name: editCoopName.trim() || selectedSubmission.cooperativeName,
      cooperativeType: 'Multipurpose Cooperative',
      stateId: 'NG-KD',
      stateName: 'Kaduna State',
      lgaId: 'NG-KD-NORTH',
      lgaName: selectedSubmission.lgaName,
      wardId: 'WRD-KDN-01',
      wardName: selectedSubmission.wardName,
      physicalAddress: `${selectedSubmission.wardName}, ${selectedSubmission.lgaName}`,
      gpsLatitude: '10.5200° N',
      gpsLongitude: '7.4300° E',
      foundedYear: 2024,
      maleMembers: Math.floor((Number(editMembers) || 40) * 0.45),
      femaleMembers: Math.ceil((Number(editMembers) || 40) * 0.55),
      youthMembers: Math.floor((Number(editMembers) || 40) * 0.3),
      shareCapitalNaira: Number(editCapital) || 5000000,
      totalSavingsNaira: Math.round((Number(editCapital) || 5000000) * 1.4),
      activeLoanPortfolioNaira: 0,
      annualTurnoverNaira: 0,
      primaryBankName: 'First Bank of Nigeria Limited',
      accountNumberMasked: '2041998210',
      captureChannel: 'Area Officer Field Tablet',
      enumeratedByOfficer: 'Chinedu Eze (Data Clerk OCR Promotion)',
      enumeratedAt: new Date().toISOString(),
      enumerationStatus: 'Enumerated & Verified',
      registrationStage: 'Submitted — Pending Area Officer Review',
      trustees: [
        {
          id: 'tr-new-1',
          fullName: editPresident,
          role: 'President',
          phone: selectedSubmission.extractedPhone,
          gender: 'Male',
          nationalIdNumber: '74920184712',
        },
      ],
    });

    toast.success(
      `Verified & promoted "${editCoopName}" into the 2nd Verified Cooperative Database!`,
    );
  };

  const handleLogFollowUpCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission || !callOutcome.trim()) return;
    const entry: FollowUpCallLog = {
      id: `call-${Date.now()}`,
      submissionId: selectedSubmission.id,
      respondentName: editPresident,
      phone: selectedSubmission.extractedPhone,
      outcome: callOutcome.trim(),
      clarifiedFields:
        selectedSubmission.omittedFields.join(', ') || 'General verification',
      loggedAt: new Date().toISOString(),
    };
    setCallLogs((prev) => [entry, ...prev]);
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === selectedSubmission.id
          ? { ...s, status: 'Awaiting Follow-Up' }
          : s,
      ),
    );
    setCallOutcome('');
    toast.success('Follow-up call logged to submission audit trail.');
  };

  const verifiedCount = cooperatives.filter(
    (c) => c.enumerationStatus === 'Enumerated & Verified',
  ).length;
  const activeCount = cooperatives.filter(
    (c) => c.totalMembers >= minActiveMembers && c.enumerationStatus !== 'Flagged for Review',
  ).length;
  const watchCount = cooperatives.length - activeCount;

  return (
    <RequirePermission permission="enumeration.view">
      <div data-screen-id="EN-05" className="space-y-6">
        <PageHeader
          screenId="EN-06"
          title="Data Clerk OCR Workbench, Duplicates & Database Governance"
          description="5-stage verification pipeline from raw 4-channel field intake to the Verified 2nd Database, fuzzy duplicate resolution, Active/Inactive classification rules, and 1st Database freeze."
          statusLabel={
            isFirstDbFrozen
              ? '1st Database Frozen (Read-Only)'
              : '1st Database Open'
          }
          statusTone={isFirstDbFrozen ? 'warning' : 'success'}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/enumeration">
                <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                Back to Enumeration Register
              </Link>
            </Button>
          }
        />

        {/* Workspace Tab Navigation */}
        <div className="rounded-2xl border border-border bg-card shadow-2xs">
          <div
            role="tablist"
            aria-label="Enumeration data clerk workbench sections"
            className="flex overflow-x-auto border-b border-border px-5"
          >
            {[
              {
                id: 'ocr' as const,
                label: `4-Channel Inbox & OCR Review (${submissions.length})`,
              },
              {
                id: 'duplicates' as const,
                label: `Duplicate Queue (${duplicates.filter((d) => d.resolution === 'Pending Review').length})`,
              },
              {
                id: 'classification' as const,
                label: 'Active / Inactive Rule Engine',
              },
              {
                id: 'databases' as const,
                label: '1st vs. 2nd Database Freeze',
              },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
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

          <div className="p-6">
            {/* TAB 1: 4-CHANNEL INBOX + SIDE-BY-SIDE OCR + FOLLOW-UP CALLS */}
            {activeTab === 'ocr' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <StatusBadge
                      label={`Online / Tablet: ${cooperatives.length}`}
                      tone="info"
                    />
                    <StatusBadge label="Hand Delivery QR: 1" tone="info" />
                    <StatusBadge label="Email PDF: 1" tone="info" />
                    <StatusBadge label="WhatsApp: 1" tone="warning" />
                  </div>
                  <div className="w-56">
                    <Select
                      value={channelFilter}
                      onValueChange={setChannelFilter}
                    >
                      <SelectTrigger
                        aria-label="Filter by Intake Channel"
                        className="h-8 text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All 4 Intake Channels</SelectItem>
                        <SelectItem value="Online Form">Online Form</SelectItem>
                        <SelectItem value="Hand Delivery (QR Proof)">
                          Hand Delivery (QR Proof)
                        </SelectItem>
                        <SelectItem value="Email PDF">Email PDF</SelectItem>
                        <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left 4 Cols: Consolidated Inbox */}
                  <div className="space-y-2.5 lg:col-span-4">
                    {filteredSubmissions.map((sub) => {
                      const active = selectedSubmission?.id === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSelectedSubId(sub.id)}
                          className={`w-full rounded-xl border p-3.5 text-start transition-all ${
                            active
                              ? 'border-primary bg-primary/[0.06] shadow-2xs'
                              : 'border-border bg-card-subtle/30 hover:border-primary/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-primary">
                              {sub.reference}
                            </span>
                            <StatusBadge
                              label={sub.status}
                              tone={getClerkStatusTone(sub.status)}
                            />
                          </div>
                          <p className="mt-1.5 text-xs font-semibold text-foreground">
                            {sub.cooperativeName}
                          </p>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {sub.channel} · OCR {sub.ocrConfidencePercent}%
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right 8 Cols: Side-by-Side OCR Review + Follow-Up Call Logger */}
                  {selectedSubmission && (
                    <div className="space-y-5 lg:col-span-8">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {/* Original Scanned Document Pane */}
                        <div className="rounded-xl border border-border bg-card-subtle/40 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                              <FileScan className="h-4 w-4 text-primary" />
                              Original Intake Document
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {selectedSubmission.channel}
                            </span>
                          </div>
                          <div className="rounded-lg border border-dashed border-border bg-card p-4 text-xs space-y-2">
                            <p className="font-mono text-[11px] text-primary">
                              NATIONAL COOPERATIVE DATA FORM (APPENDIX A1)
                            </p>
                            <p className="text-muted-foreground leading-relaxed">
                              {selectedSubmission.scanSummary}
                            </p>
                            {selectedSubmission.omittedFields.length > 0 && (
                              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-300">
                                <strong>Omitted / Unclear Fields:</strong>{' '}
                                {selectedSubmission.omittedFields.join(', ')}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* OCR Extracted Editable Form Pane */}
                        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">
                              OCR Extracted Fields (Verify &amp; Edit)
                            </span>
                            <StatusBadge
                              label={`${selectedSubmission.ocrConfidencePercent}% Confidence`}
                              tone="success"
                            />
                          </div>

                          <div className="space-y-2.5 text-xs">
                            <div className="space-y-1">
                              <Label htmlFor="ocr-coop-name">
                                Cooperative Name
                              </Label>
                              <Input
                                id="ocr-coop-name"
                                value={editCoopName}
                                onChange={(e) => setEditCoopName(e.target.value)}
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="space-y-1">
                                <Label htmlFor="ocr-members">Members</Label>
                                <Input
                                  id="ocr-members"
                                  type="number"
                                  value={editMembers}
                                  onChange={(e) => setEditMembers(e.target.value)}
                                  className="h-8 font-mono text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label htmlFor="ocr-capital">
                                  Share Capital ({activeCountry.currencySymbol})
                                </Label>
                                <Input
                                  id="ocr-capital"
                                  type="number"
                                  value={editCapital}
                                  onChange={(e) => setEditCapital(e.target.value)}
                                  className="h-8 font-mono text-xs"
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor="ocr-president">
                                President / Lead Trustee
                              </Label>
                              <Input
                                id="ocr-president"
                                value={editPresident}
                                onChange={(e) =>
                                  setEditPresident(e.target.value)
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </div>

                          {canReviewOcr && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Button
                                type="button"
                                size="sm"
                                className="flex-1"
                                onClick={handleVerifyAndPromote}
                              >
                                <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                                Verify &amp; Promote to 2nd DB
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSubmissions((prev) =>
                                    prev.map((s) =>
                                      s.id === selectedSubmission.id
                                        ? { ...s, status: 'Duplicate Flagged' }
                                        : s,
                                    ),
                                  );
                                  toast.warning(
                                    'Flagged submission for Duplicate Review.',
                                  );
                                }}
                              >
                                Flag Duplicate
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Follow-Up Call Logger (EN-07) */}
                      <div className="rounded-xl border border-border bg-card-subtle/30 p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <PhoneCall className="h-4 w-4 text-primary" />
                          <h3 className="text-xs font-bold text-foreground">
                            Respondent Follow-Up Call Log (
                            {selectedSubmission.extractedPhone})
                          </h3>
                        </div>

                        <form
                          onSubmit={handleLogFollowUpCall}
                          className="flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            value={callOutcome}
                            onChange={(e) => setCallOutcome(e.target.value)}
                            placeholder="Record follow-up call outcome or clarified field details..."
                            className="h-8 bg-card text-xs"
                          />
                          <Button type="submit" size="sm" variant="secondary">
                            Log Follow-Up Call
                          </Button>
                        </form>

                        <div className="space-y-1.5">
                          {callLogs
                            .filter(
                              (c) => c.submissionId === selectedSubmission.id,
                            )
                            .map((log) => (
                              <div
                                key={log.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-[11px]"
                              >
                                <span>
                                  <strong className="text-foreground">
                                    {log.respondentName}:
                                  </strong>{' '}
                                  {log.outcome}
                                </span>
                                <span className="font-mono text-muted-foreground">
                                  {formatDisplayDate(
                                    log.loggedAt,
                                    'dd MMM · HH:mm',
                                  )}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: DUPLICATE RESOLUTION QUEUE (EN-08) */}
            {activeTab === 'duplicates' && (
              <div className="space-y-4">
                {duplicates.map((pair) => (
                  <div
                    key={pair.id}
                    className="rounded-xl border border-border bg-card-subtle/30 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-bold text-foreground">
                        <GitCompare className="h-4 w-4 text-amber-600" />
                        {pair.matchReason}
                      </span>
                      <StatusBadge
                        label={`${pair.similarityScore}% Match · ${pair.resolution}`}
                        tone={
                          pair.resolution === 'Pending Review'
                            ? 'warning'
                            : pair.resolution === 'Rejected'
                              ? 'danger'
                              : 'success'
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-border bg-card p-3">
                        <span className="text-[10px] uppercase text-muted-foreground">
                          Incoming Submission ({pair.incomingRef})
                        </span>
                        <p className="mt-1 font-semibold text-foreground">
                          {pair.incomingName}
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card p-3">
                        <span className="text-[10px] uppercase text-muted-foreground">
                          Existing Registered Record ({pair.existingRegNo})
                        </span>
                        <p className="mt-1 font-semibold text-foreground">
                          {pair.existingName}
                        </p>
                      </div>
                    </div>

                    {pair.resolution === 'Pending Review' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDuplicates((prev) =>
                              prev.map((d) =>
                                d.id === pair.id
                                  ? { ...d, resolution: 'Confirmed Distinct' }
                                  : d,
                              ),
                            );
                            toast.success('Confirmed as two distinct societies.');
                          }}
                        >
                          Confirm Distinct
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setDuplicates((prev) =>
                              prev.map((d) =>
                                d.id === pair.id
                                  ? { ...d, resolution: 'Merged' }
                                  : d,
                              ),
                            );
                            toast.success(
                              `Merged ${pair.incomingRef} into ${pair.existingRegNo}.`,
                            );
                          }}
                        >
                          Merge into Existing
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setDuplicates((prev) =>
                              prev.map((d) =>
                                d.id === pair.id
                                  ? { ...d, resolution: 'Rejected' }
                                  : d,
                              ),
                            );
                            toast.warning(
                              `Rejected duplicate submission ${pair.incomingRef}.`,
                            );
                          }}
                        >
                          <XCircle className="me-1 h-3.5 w-3.5" />
                          Reject Duplicate
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: ACTIVE / INACTIVE CLASSIFICATION RULE ENGINE (EN-12) */}
            {activeTab === 'classification' && (
              <div className="space-y-5 text-xs">
                <div className="rounded-xl border border-border bg-card-subtle/40 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="h-4 w-4 text-primary" />
                      <h3 className="text-sm font-bold text-foreground">
                        Two-Tier Active vs. Inactive Classification Thresholds
                      </h3>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setClassificationSweepRun(true);
                        toast.success(
                          `Classification sweep complete: ${activeCount} Active, ${watchCount} Under Watch / Inactive.`,
                        );
                      }}
                    >
                      <Play className="me-1.5 h-3.5 w-3.5" />
                      Run Classification Sweep
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div className="space-y-1">
                      <Label htmlFor="rule-agm">Max AGM Interval (Mos)</Label>
                      <Input
                        id="rule-agm"
                        type="number"
                        value={maxAgmMonths}
                        onChange={(e) => setMaxAgmMonths(Number(e.target.value))}
                        className="h-8 bg-card font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="rule-grace">Statutory Grace (Days)</Label>
                      <Input
                        id="rule-grace"
                        type="number"
                        value={agmGraceDays}
                        onChange={(e) => setAgmGraceDays(Number(e.target.value))}
                        className="h-8 bg-card font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="rule-members">
                        Min Active Members (Primary)
                      </Label>
                      <Input
                        id="rule-members"
                        type="number"
                        value={minActiveMembers}
                        onChange={(e) =>
                          setMinActiveMembers(Number(e.target.value))
                        }
                        className="h-8 bg-card font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="rule-dormancy">
                        Ledger Dormancy Cutoff (Days)
                      </Label>
                      <Input
                        id="rule-dormancy"
                        type="number"
                        value={maxDormancyDays}
                        onChange={(e) =>
                          setMaxDormancyDays(Number(e.target.value))
                        }
                        className="h-8 bg-card font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4">
                    <span className="text-muted-foreground">
                      Active (Good Standing)
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {activeCount}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Meets ≥ {minActiveMembers} members, AGM ≤ {maxAgmMonths}m +{' '}
                      {agmGraceDays}d grace
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-4">
                    <span className="text-muted-foreground">
                      Active – Under Watch / Inactive
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-amber-700 dark:text-amber-300">
                      {watchCount}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Automated T-60 / T-30 / T-7 cure reminders active
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-muted-foreground">
                      Total Register Evaluated
                    </span>
                    <p className="mt-1 font-mono text-2xl font-bold text-foreground">
                      {cooperatives.length}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {classificationSweepRun
                        ? 'Sweep verified & tagged'
                        : 'Ready for nightly or manual sweep'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: FIRST VS SECOND DATABASE FREEZE & DIFF (EN-13) */}
            {activeTab === 'databases' && (
              <div className="space-y-5 text-xs">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card-subtle/40 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-bold text-foreground">
                        <Database className="h-4 w-4 text-primary" />
                        1st Database (Raw Enumeration Intake)
                      </span>
                      <StatusBadge
                        label={
                          isFirstDbFrozen
                            ? 'Frozen (Read-Only)'
                            : 'Open for Intake'
                        }
                        tone={isFirstDbFrozen ? 'warning' : 'info'}
                      />
                    </div>
                    <p className="font-mono text-2xl font-bold text-foreground">
                      {cooperatives.length + submissions.length} Records
                    </p>
                    <p className="text-muted-foreground">
                      Captures raw field tablets, Excel/CSV batches, Email PDFs, and WhatsApp intake before clerk audit.
                      {firstDbFrozenAt &&
                        ` Frozen on ${formatDisplayDate(firstDbFrozenAt, 'dd MMM yyyy · HH:mm')}.`}
                    </p>
                    {canFreezeDb && (
                      <Button
                        type="button"
                        size="sm"
                        variant={isFirstDbFrozen ? 'outline' : 'destructive'}
                        onClick={() => setFreezeOtpOpen(true)}
                      >
                        {isFirstDbFrozen ? (
                          <>
                            <Unlock className="me-1.5 h-3.5 w-3.5" />
                            Unfreeze 1st Database (2FA OTP)
                          </>
                        ) : (
                          <>
                            <Lock className="me-1.5 h-3.5 w-3.5" />
                            Freeze 1st Database at Cutoff (2FA OTP)
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        2nd Database (Verified Statutory Register)
                      </span>
                      <StatusBadge label="Live & Authoritative" tone="success" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {verifiedCount} Verified Cooperatives
                    </p>
                    <p className="text-muted-foreground">
                      Populated exclusively from Data Clerk OCR verification and State Director registration approvals. Total Verified Share Capital:{' '}
                      <strong className="font-mono text-foreground">
                        {formatCurrency(
                          cooperatives.reduce(
                            (s, c) => s + c.shareCapitalNaira,
                            0,
                          ),
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </strong>
                    </p>
                  </div>
                </div>

                {isFirstDbFrozen && (
                  <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      The 1st Enumeration Database is locked in read-only audit mode. New records continue entering the Verified 2nd Database via Data Clerk verification and CoopReg approvals.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <OtpAuthorisationModal
          open={freezeOtpOpen}
          onOpenChange={setFreezeOtpOpen}
          title={
            isFirstDbFrozen
              ? 'Unfreeze 1st Enumeration Database (2FA OTP)'
              : 'Freeze 1st Enumeration Database at Cutoff (2FA OTP)'
          }
          recipientDescription="State Director / Super Admin (+234 803 ••• 4400)"
          actionLabel={
            isFirstDbFrozen
              ? 'Verify OTP & Re-Open 1st DB'
              : 'Verify OTP & Freeze 1st DB'
          }
          onAuthorised={() => {
            const next = !isFirstDbFrozen;
            setIsFirstDbFrozen(next);
            setFirstDbFrozenAt(next ? new Date().toISOString() : null);
            toast.success(
              next
                ? '1st Enumeration Database frozen in read-only audit mode.'
                : '1st Enumeration Database re-opened for intake.',
            );
          }}
        />
      </div>
    </RequirePermission>
  );
}
