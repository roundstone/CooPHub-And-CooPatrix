'use client';

/**
 * Screen IDs: CP-10..CP-22
 * CooPHuB Phase 4 — Intervention Funds (Revolving Grants vs. Direct Grants),
 * Rating-Based Eligibility Engine & Waivers, Phased Payout Tranches & Escrow Release (2FA OTP),
 * and CooPHuB-to-Coopatrix On-Lending Telemetry Rollup.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  FileCheck2,
  Landmark,
  Layers,
  Lock,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  TablePagination,
  usePagination,
} from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { useAuthStore } from '@/stores/use-auth-store';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import {
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import {
  InternalLoanPoliciesPanel,
  InternalLoanProductsPanel,
} from '@/features/sacco';
import { toast } from 'sonner';

type DisbursementTab =
  | 'funds'
  | 'eligibility'
  | 'escrow'
  | 'repayments'
  | 'on-lending'
  | 'loan-policies';

type RepaymentStatus = 'Pending' | 'Part Payment' | 'Overdue' | 'Fully Repaid';

interface LoanRepaymentObligation {
  id: string;
  controlNumber: string;
  programTitle: string;
  cooperativeName: string;
  fundingType: 'Loan' | 'Grant';
  issuedAmount: number;
  repaidAmount: number;
  dueDate: string;
  lastPaymentDate?: string;
  lastPaymentChannel?: string;
}

const INITIAL_REPAYMENT_OBLIGATIONS: LoanRepaymentObligation[] = [
  {
    id: 'REP-01',
    controlNumber: 'FND-NG-KD-2026-001',
    programTitle: 'Kaduna Dry-Season Irrigation & Agro-Inputs Revolving Fund',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    fundingType: 'Loan',
    issuedAmount: 10000000,
    repaidAmount: 4000000,
    dueDate: '2027-03-31',
    lastPaymentDate: '2026-11-18',
    lastPaymentChannel: 'CooPay Online Instant Transfer',
  },
  {
    id: 'REP-02',
    controlNumber: 'FND-NG-KD-2025-014',
    programTitle: 'Northern Grain Aggregation Revolving Credit',
    cooperativeName: 'Kafanchan Ginger & Maize Farmers Cooperative Union',
    fundingType: 'Loan',
    issuedAmount: 15000000,
    repaidAmount: 5000000,
    dueDate: '2026-10-15',
    lastPaymentDate: '2026-09-20',
    lastPaymentChannel: 'Bank Branch Teller Upload',
  },
  {
    id: 'REP-03',
    controlNumber: 'FND-NG-KD-2026-009',
    programTitle: 'Kaduna Dry-Season Irrigation & Agro-Inputs Revolving Fund',
    cooperativeName: 'Sabon Gari Women Agro-Processing Cooperative',
    fundingType: 'Loan',
    issuedAmount: 8000000,
    repaidAmount: 0,
    dueDate: '2027-06-30',
  },
  {
    id: 'REP-04',
    controlNumber: 'FND-NG-KD-2025-007',
    programTitle: 'Smallholder Livestock Feed Revolving Loan',
    cooperativeName: 'Chikun Dairy & Pastoralists Cooperative Society',
    fundingType: 'Loan',
    issuedAmount: 6000000,
    repaidAmount: 6000000,
    dueDate: '2026-11-30',
    lastPaymentDate: '2026-11-24',
    lastPaymentChannel: 'Cooperative Wallet Debit',
  },
];

function computeObligationMetrics(ob: LoanRepaymentObligation): {
  outstandingBalance: number;
  daysOverdue: number;
  status: RepaymentStatus;
} {
  const outstandingBalance = Math.max(0, ob.issuedAmount - ob.repaidAmount);
  const due = new Date(`${ob.dueDate}T00:00:00Z`);
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const daysOverdue =
    outstandingBalance > 0 && !Number.isNaN(due.getTime()) && due.getTime() < todayUtc
      ? Math.round((todayUtc - due.getTime()) / 86_400_000)
      : 0;

  let status: RepaymentStatus = 'Pending';
  if (outstandingBalance === 0) status = 'Fully Repaid';
  else if (daysOverdue > 0) status = 'Overdue';
  else if (ob.repaidAmount > 0) status = 'Part Payment';

  return { outstandingBalance, daysOverdue, status };
}

type InterventionModel = 'Revolving Intervention Grant' | 'Direct Non-Repayable Grant';

interface InterventionProgram {
  id: string;
  controlNumber: string;
  title: string;
  funderName: string;
  model: InterventionModel;
  totalPoolNaira: number;
  interestRatePercent: number;
  minRating: 'Grade A' | 'Grade B' | 'Grade C';
  qualifyingCutoffYear: number;
  status: 'Active Escrow' | 'Fully Disbursed';
}

interface EscrowTranche {
  id: string;
  programControlNumber: string;
  cooperativeName: string;
  trancheNumber: number;
  milestoneLabel: string;
  percentage: number;
  amountNaira: number;
  status: 'Released' | 'Held in Escrow — Milestone Pending';
  evidenceSubmitted?: boolean;
  evidenceReference?: string;
  evidenceNote?: string;
  evidenceSubmittedBy?: string;
  evidenceSubmittedAt?: string;
  releasedBy?: string;
  releasedAt?: string;
}

interface DraftTrancheInput {
  id: string;
  percentage: number;
  milestoneLabel: string;
}

const INITIAL_PROGRAMS: InterventionProgram[] = [
  {
    id: 'PRG-KD-01',
    controlNumber: 'FND-NG-KD-2026-001',
    title: 'Kaduna Dry-Season Irrigation & Agro-Inputs Revolving Fund',
    funderName: 'Kaduna State Agro-Development Fund + AfDB',
    model: 'Revolving Intervention Grant',
    totalPoolNaira: 150000000,
    interestRatePercent: 5,
    minRating: 'Grade B',
    qualifyingCutoffYear: 2024,
    status: 'Active Escrow',
  },
  {
    id: 'PRG-KD-02',
    controlNumber: 'FND-NG-KD-2026-002',
    title: 'Women Shea & Dairy Cold-Chain Matching Grant',
    funderName: 'Federal Ministry of Women Affairs / Donor Pool',
    model: 'Direct Non-Repayable Grant',
    totalPoolNaira: 60000000,
    interestRatePercent: 0,
    minRating: 'Grade C',
    qualifyingCutoffYear: 2025,
    status: 'Active Escrow',
  },
];

const INITIAL_TRANCHES: EscrowTranche[] = [
  {
    id: 'TR-1',
    programControlNumber: 'FND-NG-KD-2026-001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    trancheNumber: 1,
    milestoneLabel: '40% Initial Agro-Input Procurement & KYC Verification',
    percentage: 40,
    amountNaira: 10000000,
    status: 'Released',
    evidenceSubmitted: true,
    evidenceReference: 'KYC-PROFORMA-KD-2026-011',
    evidenceNote: 'Initial KYC & agro-input pro-forma invoice verified.',
    evidenceSubmittedBy: 'Mallam Musa Abdullahi (Area Officer)',
    evidenceSubmittedAt: '2026-11-25T15:30:00Z',
    releasedBy: 'Dr. Hauwa Bello (Grant Desk Officer)',
    releasedAt: '2026-11-26T10:00:00Z',
  },
  {
    id: 'TR-2',
    programControlNumber: 'FND-NG-KD-2026-001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    trancheNumber: 2,
    milestoneLabel: '35% Dry-Season Planting & Area Officer Field Inspection',
    percentage: 35,
    amountNaira: 8750000,
    status: 'Held in Escrow — Milestone Pending',
    evidenceSubmitted: true,
    evidenceReference: 'CAO-INSP-KD-2026-084',
    evidenceNote: 'Area Officer dry-season planting field inspection verified.',
    evidenceSubmittedBy: 'Mallam Musa Abdullahi (Area Officer)',
    evidenceSubmittedAt: '2026-12-01T11:20:00Z',
  },
  {
    id: 'TR-3',
    programControlNumber: 'FND-NG-KD-2026-001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    trancheNumber: 3,
    milestoneLabel: '25% Harvest Aggregation & Clearing House Delivery',
    percentage: 25,
    amountNaira: 6250000,
    status: 'Held in Escrow — Milestone Pending',
    evidenceSubmitted: false,
  },
];

export function CoopayDisbursementsScreen() {
  const { hasPermission } = usePermissions();
  const user = useAuthStore((s) => s.user);
  const canManageFunds = hasPermission('coopay.disbursements.manage');
  const canReleaseEscrow = hasPermission('coopay.escrow.release');
  const { activeCountry, activeStateId } = useContextScopeStore();
  const {
    cooperatives: allCooperatives,
    members,
    loans,
    grants,
    addCooperativeGrant,
    externalLoanPolicies,
    addExternalLoanPolicy,
    updateExternalLoanPolicy,
    loanProducts,
    addLoanProduct,
    updateLoanProduct,
  } = useKadunaDemoStore();

  const activeExternalPolicies = React.useMemo(
    () => externalLoanPolicies.filter((p) => p.isActive),
    [externalLoanPolicies],
  );
  const externalLoanProducts = React.useMemo(
    () => loanProducts.filter((p) => p.fundingSource === 'EXTERNAL'),
    [loanProducts],
  );
  const [selectedRegulatorPolicyId, setSelectedRegulatorPolicyId] =
    React.useState<string>(() => externalLoanPolicies[0]?.id ?? '');

  const cooperatives = React.useMemo(
    () =>
      allCooperatives.filter((c) =>
        matchesContextScope(c.stateId, activeCountry.id, activeStateId),
      ),
    [allCooperatives, activeCountry.id, activeStateId],
  );

  const [activeTab, setActiveTab] = React.useState<DisbursementTab>('funds');
  const [programs, setPrograms] =
    React.useState<InterventionProgram[]>(INITIAL_PROGRAMS);
  const [tranches, setTranches] =
    React.useState<EscrowTranche[]>(INITIAL_TRANCHES);
  const [waivedCoopIds, setWaivedCoopIds] = React.useState<Record<string, string>>(
    {},
  );
  const [pendingEscrowTrancheId, setPendingEscrowTrancheId] = React.useState<
    string | null
  >(null);

  // Loan Repayments & Recovery State (CP-19..21)
  const [obligations, setObligations] = React.useState<
    LoanRepaymentObligation[]
  >(INITIAL_REPAYMENT_OBLIGATIONS);
  const [repaymentSearch, setRepaymentSearch] = React.useState('');
  const [repaymentStatusFilter, setRepaymentStatusFilter] =
    React.useState('ALL');
  const [repayingObligationId, setRepayingObligationId] = React.useState<
    string | null
  >(null);
  const [repaymentAmountInput, setRepaymentAmountInput] =
    React.useState<number>(0);
  const [repaymentChannelInput, setRepaymentChannelInput] = React.useState(
    'CooPay Online Instant Transfer',
  );
  const [repaymentDateInput, setRepaymentDateInput] = React.useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const obligationRows = React.useMemo(
    () =>
      obligations.map((ob) => ({
        ...ob,
        ...computeObligationMetrics(ob),
      })),
    [obligations],
  );

  const filteredObligations = React.useMemo(() => {
    const q = repaymentSearch.trim().toLowerCase();
    return obligationRows.filter((row) => {
      if (
        repaymentStatusFilter !== 'ALL' &&
        row.status !== repaymentStatusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        row.controlNumber.toLowerCase().includes(q) ||
        row.cooperativeName.toLowerCase().includes(q) ||
        row.programTitle.toLowerCase().includes(q)
      );
    });
  }, [obligationRows, repaymentSearch, repaymentStatusFilter]);

  const totalLoansIssued = obligationRows.reduce(
    (sum, r) => sum + r.issuedAmount,
    0,
  );
  const totalLoansRepaid = obligationRows.reduce(
    (sum, r) => sum + r.repaidAmount,
    0,
  );
  const totalLoansOutstanding = obligationRows.reduce(
    (sum, r) => sum + r.outstandingBalance,
    0,
  );
  const owingCount = obligationRows.filter(
    (r) => r.outstandingBalance > 0,
  ).length;
  const partPaymentCount = obligationRows.filter(
    (r) => r.status === 'Part Payment',
  ).length;
  const overdueCount = obligationRows.filter(
    (r) => r.status === 'Overdue',
  ).length;

  const activeRepayingObligation = obligationRows.find(
    (o) => o.id === repayingObligationId,
  );

  const openRepayDialog = (row: (typeof obligationRows)[number]) => {
    setRepayingObligationId(row.id);
    setRepaymentAmountInput(row.outstandingBalance);
  };

  const handleRecordRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRepayingObligation) return;
    const amt = Number(repaymentAmountInput) || 0;
    if (amt <= 0) {
      toast.error('Enter a repayment amount greater than zero.');
      return;
    }
    const applied = Math.min(amt, activeRepayingObligation.outstandingBalance);
    const isFull = applied >= activeRepayingObligation.outstandingBalance;

    setObligations((prev) =>
      prev.map((ob) =>
        ob.id === activeRepayingObligation.id
          ? {
              ...ob,
              repaidAmount: ob.repaidAmount + applied,
              lastPaymentDate: repaymentDateInput,
              lastPaymentChannel: repaymentChannelInput,
            }
          : ob,
      ),
    );
    toast.success(
      `${isFull ? 'Full repayment' : 'Part payment'} of ${formatCurrency(applied, activeCountry.currencySymbol, 0)} recorded for ${activeRepayingObligation.cooperativeName}.`,
    );
    setRepayingObligationId(null);
  };

  // New Fund Form + Phased Escrow Tranche Builder (CP-13)
  const [launchFundOpen, setLaunchFundOpen] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newModel, setNewModel] = React.useState<InterventionModel>(
    'Revolving Intervention Grant',
  );
  const [newPool, setNewPool] = React.useState('50000000');
  const [payoutPlanMode, setPayoutPlanMode] = React.useState<
    'PHASED' | 'EN_BLOC'
  >('PHASED');
  const [selectedRecipientCoopId, setSelectedRecipientCoopId] =
    React.useState<string>(cooperatives[0]?.id ?? '');
  const [draftTranches, setDraftTranches] = React.useState<DraftTrancheInput[]>([
    {
      id: 'dt-1',
      percentage: 40,
      milestoneLabel: 'Initial Procurement & KYC Verification',
    },
    {
      id: 'dt-2',
      percentage: 35,
      milestoneLabel: 'Mid-Cycle Field Inspection Sign-Off',
    },
    {
      id: 'dt-3',
      percentage: 25,
      milestoneLabel: 'Final Delivery & Outcome Report',
    },
  ]);

  // Milestone Evidence Gate State
  const [evidenceTrancheId, setEvidenceTrancheId] = React.useState<
    string | null
  >(null);
  const [evidenceRefInput, setEvidenceRefInput] = React.useState('');
  const [evidenceNoteInput, setEvidenceNoteInput] = React.useState('');

  React.useEffect(() => {
    if (
      cooperatives.length > 0 &&
      !cooperatives.some((c) => c.id === selectedRecipientCoopId)
    ) {
      setSelectedRecipientCoopId(cooperatives[0].id);
    }
  }, [cooperatives, selectedRecipientCoopId]);

  const draftTrancheSum = draftTranches.reduce(
    (sum, item) => sum + (Number(item.percentage) || 0),
    0,
  );

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Enter an Intervention Program Title.');
      return;
    }
    const poolAmount = Math.max(0, Number(newPool) || 50000000);
    if (payoutPlanMode === 'PHASED') {
      if (draftTrancheSum !== 100) {
        toast.error(
          `Phased tranche percentages must total 100% (currently ${draftTrancheSum}%).`,
        );
        return;
      }
      if (draftTranches.some((t) => !t.milestoneLabel.trim())) {
        toast.error('Enter a milestone description for every tranche.');
        return;
      }
    }

    const selectedRegulatorPolicy =
      newModel === 'Revolving Intervention Grant'
        ? activeExternalPolicies.find((p) => p.id === selectedRegulatorPolicyId)
        : undefined;
    const nextSeq = programs.length + 1;
    const controlNumber = `FND-${activeCountry.isoCode}-2026-${String(nextSeq).padStart(3, '0')}`;
    const created: InterventionProgram = {
      id: `PRG-${nextSeq}-${Date.now()}`,
      controlNumber,
      title: newTitle.trim(),
      funderName: selectedRegulatorPolicy
        ? `State Cooperative Intervention Treasury · Policy: ${selectedRegulatorPolicy.name}`
        : 'State Cooperative Intervention Treasury',
      model: newModel,
      totalPoolNaira: poolAmount,
      interestRatePercent:
        newModel === 'Revolving Intervention Grant'
          ? (selectedRegulatorPolicy?.interestRatePercent ?? 5)
          : 0,
      minRating: 'Grade B',
      qualifyingCutoffYear: 2025,
      status: 'Active Escrow',
    };

    const recipientCoop =
      cooperatives.find((c) => c.id === selectedRecipientCoopId) ??
      cooperatives[0];
    const recipientName =
      recipientCoop?.name ?? 'Assigned Cooperative Recipient';

    const generatedTranches: EscrowTranche[] =
      payoutPlanMode === 'EN_BLOC'
        ? [
            {
              id: `TR-${Date.now()}-1`,
              programControlNumber: controlNumber,
              cooperativeName: recipientName,
              trancheNumber: 1,
              milestoneLabel: '100% En-Bloc Single Release',
              percentage: 100,
              amountNaira: poolAmount,
              status: 'Held in Escrow — Milestone Pending',
              evidenceSubmitted: false,
            },
          ]
        : draftTranches.map((dt, idx) => ({
            id: `TR-${Date.now()}-${idx + 1}`,
            programControlNumber: controlNumber,
            cooperativeName: recipientName,
            trancheNumber: idx + 1,
            milestoneLabel: `${dt.percentage}% ${dt.milestoneLabel.trim()}`,
            percentage: dt.percentage,
            amountNaira: Math.round((poolAmount * dt.percentage) / 100),
            status: 'Held in Escrow — Milestone Pending',
            evidenceSubmitted: false,
          }));

    setPrograms((prev) => [created, ...prev]);
    setTranches((prev) => [...generatedTranches, ...prev]);
    if (newModel === 'Direct Non-Repayable Grant') {
      addCooperativeGrant({
        programTitle: created.title,
        programControlNumber: created.controlNumber,
        funderName: created.funderName,
        recipientType: 'Cooperative',
        recipientName,
        amountNaira: poolAmount,
        purpose: `CooPay Direct Non-Repayable Grant (${created.controlNumber})`,
        milestoneLabels:
          payoutPlanMode === 'PHASED'
            ? draftTranches.map((t) => t.milestoneLabel)
            : ['Grant Receipt & Utilization Verification'],
      });
    }
    setNewTitle('');
    setLaunchFundOpen(false);
    toast.success(
      `Created ${created.model} (${created.controlNumber}) with ${generatedTranches.length} escrow tranche(s).`,
    );
  };

  const openEvidenceDialog = (tr: EscrowTranche) => {
    setEvidenceTrancheId(tr.id);
    setEvidenceRefInput(
      tr.evidenceReference ??
        `CAO-INSP-${activeCountry.isoCode}-${new Date().getFullYear()}-${String(tr.trancheNumber).padStart(2, '0')}`,
    );
    setEvidenceNoteInput(
      tr.evidenceNote ?? `Verified completion of: ${tr.milestoneLabel}`,
    );
  };

  const handleSubmitMilestoneEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceTrancheId) return;
    if (!evidenceRefInput.trim() || !evidenceNoteInput.trim()) {
      toast.error('Provide both an inspection reference and verification note.');
      return;
    }
    setTranches((prev) =>
      prev.map((t) =>
        t.id === evidenceTrancheId
          ? {
              ...t,
              evidenceSubmitted: true,
              evidenceReference: evidenceRefInput.trim(),
              evidenceNote: evidenceNoteInput.trim(),
              evidenceSubmittedBy: `${user.fullName} (${user.roleLabel})`,
              evidenceSubmittedAt: new Date().toISOString(),
            }
          : t,
      ),
    );
    toast.success(
      'Milestone evidence & inspection sign-off recorded. Tranche is now eligible for 2FA OTP release.',
    );
    setEvidenceTrancheId(null);
  };

  const handleReleaseTranche = () => {
    if (!pendingEscrowTrancheId) return;
    setTranches((prev) =>
      prev.map((t) =>
        t.id === pendingEscrowTrancheId
          ? {
              ...t,
              status: 'Released',
              releasedBy: `${user.fullName} (${user.roleLabel})`,
              releasedAt: new Date().toISOString(),
            }
          : t,
      ),
    );
    toast.success(
      '2FA OTP verified. Escrow tranche released to cooperative treasury account!',
    );
    setPendingEscrowTrancheId(null);
  };

  const totalEscrowHeld = tranches
    .filter((t) => t.status !== 'Released')
    .reduce((sum, t) => sum + t.amountNaira, 0);
  const totalReleased = tranches
    .filter((t) => t.status === 'Released')
    .reduce((sum, t) => sum + t.amountNaira, 0);
  const memberOnLentTotal = loans.reduce(
    (sum, l) => sum + l.principalAmountNaira,
    0,
  );
  const memberRepaidTotal = loans.reduce((sum, l) => sum + l.amountPaidNaira, 0);

  // Tab 5: Cooperative & Member Beneficiaries Rollup (CP-17 / IN-01..IN-02)
  const [onLendingCoopFilter, setOnLendingCoopFilter] = React.useState('ALL');
  const [onLendingTypeFilter, setOnLendingTypeFilter] = React.useState<
    'ALL' | 'Revolving Loan' | 'Direct Grant'
  >('ALL');
  const [onLendingSearch, setOnLendingSearch] = React.useState('');

  const beneficiaryRows = React.useMemo(() => {
    const memberById = new Map(members.map((m) => [m.id, m]));
    const defaultCoopName =
      cooperatives[0]?.name ??
      'Zazzau Sunrise Multipurpose Cooperative Society Ltd';

    const loanRows = loans.map((l) => {
      const m = memberById.get(l.memberId);
      const coop = m
        ? cooperatives.find((c) => c.lgaName === m.lgaName)
        : undefined;
      return {
        id: l.id,
        reference: l.loanNumber,
        memberNumber: l.memberNumber,
        memberName: l.memberName,
        wardLabel: m ? `${m.wardName} · ${m.lgaName}` : 'Kaduna North',
        cooperativeName: coop?.name ?? defaultCoopName,
        programControlNumber: 'FND-NG-KD-2026-001',
        benefitType: 'Revolving Loan' as const,
        facilityOrPurpose: `${l.productName} — ${l.purpose}`,
        disbursedNaira: l.principalAmountNaira,
        repaidNaira: l.amountPaidNaira,
        outstandingNaira: l.outstandingBalanceNaira,
        status: l.status,
      };
    });

    const grantCoopName =
      cooperatives[2]?.name ??
      cooperatives[0]?.name ??
      'Sabon Gari Women Agro-Processing Cooperative';
    const grantMembers = members.slice(0, 4);
    const grantRows = grantMembers.map((m, idx) => ({
      id: `GRT-BEN-${idx + 1}`,
      reference: `GRT-KD-2026-0${idx + 1}`,
      memberNumber: m.memberNumber,
      memberName: m.fullName,
      wardLabel: `${m.wardName} · ${m.lgaName}`,
      cooperativeName: grantCoopName,
      programControlNumber: 'FND-NG-KD-2026-002',
      benefitType: 'Direct Grant' as const,
      facilityOrPurpose:
        idx % 2 === 0
          ? 'Solar Cold-Chain Dryer & Shea Processing Kit'
          : 'Dairy Milk Chilling Cans & Hygiene Pack',
      disbursedNaira: 450000 + idx * 125000,
      repaidNaira: 0,
      outstandingNaira: 0,
      status: idx < 3 ? 'Grant Disbursed' : 'Milestone Pending',
    }));

    const distributedGrantRows = grants.flatMap((g) => {
      if (g.recipientType === 'Member') {
        const m = members.find((item) => item.id === g.memberId);
        return [
          {
            id: g.id,
            reference: g.grantNumber,
            memberNumber: m?.memberNumber ?? 'MEMBER',
            memberName: g.recipientName,
            wardLabel: m ? `${m.wardName} · ${m.lgaName}` : 'Kaduna North',
            cooperativeName:
              cooperatives[0]?.name ??
              'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
            programControlNumber: g.programControlNumber,
            benefitType: 'Direct Grant' as const,
            facilityOrPurpose: `${g.programTitle} — ${g.purpose}`,
            disbursedNaira: g.amountNaira,
            repaidNaira: 0,
            outstandingNaira: 0,
            status:
              g.status === 'Approved — Pending Collection'
                ? 'Pending Collection'
                : 'Grant Disbursed',
          },
        ];
      }
      return (g.memberDistributions ?? []).map((d) => {
        const m = members.find((item) => item.id === d.memberId);
        return {
          id: d.id,
          reference: g.grantNumber,
          memberNumber: d.memberNumber,
          memberName: d.memberName,
          wardLabel: m ? `${m.wardName} · ${m.lgaName}` : 'Kaduna North',
          cooperativeName: g.recipientName,
          programControlNumber: g.programControlNumber,
          benefitType: 'Direct Grant' as const,
          facilityOrPurpose: `${g.programTitle} — ${d.purpose}`,
          disbursedNaira: d.amountNaira,
          repaidNaira: 0,
          outstandingNaira: 0,
          status: 'Grant Disbursed',
        };
      });
    });

    return [...loanRows, ...distributedGrantRows, ...grantRows];
  }, [allCooperatives, cooperatives, grants, loans, members]);

  const coopRollups = React.useMemo(() => {
    const grouped = new Map<
      string,
      {
        cooperativeName: string;
        programControlNumber: string;
        fundingTypes: Set<string>;
        wholesaleReceivedNaira: number;
        onLentOrAllocatedNaira: number;
        repaidNaira: number;
        beneficiaryCount: number;
      }
    >();

    for (const ob of obligations) {
      const existing = grouped.get(ob.cooperativeName) ?? {
        cooperativeName: ob.cooperativeName,
        programControlNumber: ob.controlNumber,
        fundingTypes: new Set<string>(),
        wholesaleReceivedNaira: 0,
        onLentOrAllocatedNaira: 0,
        repaidNaira: 0,
        beneficiaryCount: 0,
      };
      existing.fundingTypes.add(
        ob.fundingType === 'Loan' ? 'Revolving Loan' : 'Direct Grant',
      );
      existing.wholesaleReceivedNaira += ob.issuedAmount;
      grouped.set(ob.cooperativeName, existing);
    }

    for (const row of beneficiaryRows) {
      const existing = grouped.get(row.cooperativeName) ?? {
        cooperativeName: row.cooperativeName,
        programControlNumber: row.programControlNumber,
        fundingTypes: new Set<string>(),
        wholesaleReceivedNaira: 0,
        onLentOrAllocatedNaira: 0,
        repaidNaira: 0,
        beneficiaryCount: 0,
      };
      existing.fundingTypes.add(row.benefitType);
      existing.onLentOrAllocatedNaira += row.disbursedNaira;
      existing.repaidNaira += row.repaidNaira;
      existing.beneficiaryCount += 1;
      grouped.set(row.cooperativeName, existing);
    }

    return Array.from(grouped.values()).map((g) => ({
      ...g,
      fundingTypeSummary: Array.from(g.fundingTypes).join(' + '),
    }));
  }, [beneficiaryRows, obligations]);

  const filteredBeneficiaries = React.useMemo(() => {
    const q = onLendingSearch.trim().toLowerCase();
    return beneficiaryRows.filter((row) => {
      if (
        onLendingCoopFilter !== 'ALL' &&
        row.cooperativeName !== onLendingCoopFilter
      ) {
        return false;
      }
      if (
        onLendingTypeFilter !== 'ALL' &&
        row.benefitType !== onLendingTypeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        row.memberName.toLowerCase().includes(q) ||
        row.memberNumber.toLowerCase().includes(q) ||
        row.reference.toLowerCase().includes(q) ||
        row.cooperativeName.toLowerCase().includes(q) ||
        row.facilityOrPurpose.toLowerCase().includes(q)
      );
    });
  }, [
    beneficiaryRows,
    onLendingCoopFilter,
    onLendingSearch,
    onLendingTypeFilter,
  ]);

  const beneficiariesPagination = usePagination(filteredBeneficiaries, 20);

  return (
    <RequirePermission
      anyPermissions={[
        'coopay.disbursements.manage',
        'coopay.escrow.release',
        'coopay.levies.pay',
      ]}
    >
      <div data-screen-id="CP-10" className="space-y-6">
        <PageHeader
          screenId="CP-18"
          title="CooPay Intervention Grants, Escrow & Member On-Lending"
          description="Manage Direct vs. Revolving Intervention Grants, run Grade A–D Rating & Qualifying Date eligibility gates, release phased escrow tranches via 2FA OTP, and track Coopatrix member on-lending repayments."
          statusLabel={`${formatCurrency(totalReleased, activeCountry.currencySymbol, 0)} Released`}
          statusTone="success"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coophub/coopay">
                <ArrowLeft className="me-1.5 h-3.5 w-3.5" />
                Back to CooPay Levies
              </Link>
            </Button>
          }
        />

        {/* KPI Strip */}
        <section
          aria-label="Intervention Fund and Escrow Summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-4"
        >
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs text-muted-foreground">
              Active Intervention Pools
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
              {programs.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs text-muted-foreground">
              Tranches Released
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(totalReleased, activeCountry.currencySymbol, 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs text-muted-foreground">
              Held in Escrow
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-amber-600">
              {formatCurrency(totalEscrowHeld, activeCountry.currencySymbol, 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <span className="text-xs text-muted-foreground">
              Coopatrix On-Lent to Members
            </span>
            <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-primary">
              {formatCurrency(memberOnLentTotal, activeCountry.currencySymbol, 0)}
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="rounded-2xl border border-border bg-card shadow-2xs">
          <div
            role="tablist"
            aria-label="CooPay disbursement and escrow sections"
            className="flex overflow-x-auto border-b border-border px-5"
          >
            {[
              { id: 'funds' as const, label: 'Revolving & Direct Grants' },
              { id: 'eligibility' as const, label: 'Rating & Eligibility Engine' },
              { id: 'escrow' as const, label: 'Phased Escrow Tranches' },
              {
                id: 'repayments' as const,
                label: 'Loan Repayments & Recovery',
              },
              {
                id: 'on-lending' as const,
                label: 'CooPHuB → Coopatrix On-Lending Rollup',
              },
              {
                id: 'loan-policies' as const,
                label: 'Loan Policies & Products',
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

          <div className="p-6 text-xs">
            {/* TAB 1: FUNDS */}
            {activeTab === 'funds' && (
              <div className="space-y-5">
                {canManageFunds && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground">
                        Configure new Revolving or Direct Intervention Grants with optional phased escrow tranches.
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant={launchFundOpen ? 'outline' : 'default'}
                        onClick={() => setLaunchFundOpen((prev) => !prev)}
                      >
                        <Plus className="me-1.5 h-3.5 w-3.5" />
                        {launchFundOpen
                          ? 'Close Launch Fund Form'
                          : 'Launch New Intervention Fund'}
                      </Button>
                    </div>

                    {launchFundOpen && (
                      <form
                        onSubmit={handleCreateProgram}
                        className="space-y-4 rounded-xl border border-dashed border-border p-4"
                      >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                      <div className="sm:col-span-5 space-y-1">
                        <Label htmlFor="new-fund-title">
                          Intervention Program Title *
                        </Label>
                        <Input
                          id="new-fund-title"
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Kaduna Maize Silo Revolving Facility"
                          className="h-9 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-3 space-y-1">
                        <Label htmlFor="new-fund-model">Treatment Model</Label>
                        <Select
                          value={newModel}
                          onValueChange={(v) =>
                            setNewModel(v as InterventionModel)
                          }
                        >
                          <SelectTrigger id="new-fund-model" className="h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Revolving Intervention Grant">
                              Revolving Grant (With Repayments)
                            </SelectItem>
                            <SelectItem value="Direct Non-Repayable Grant">
                              Direct Grant (Milestone Reporting)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <Label htmlFor="new-fund-pool">
                          Pool ({activeCountry.currencySymbol})
                        </Label>
                        <Input
                          id="new-fund-pool"
                          type="number"
                          value={newPool}
                          onChange={(e) => setNewPool(e.target.value)}
                          className="h-9 font-mono text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Button type="submit" size="sm" className="w-full h-9">
                          <Plus className="me-1 h-3.5 w-3.5" />
                          Launch Fund
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-3 sm:grid-cols-12">
                      <div className="sm:col-span-5 space-y-1">
                        <Label htmlFor="new-fund-recipient">
                          Primary Recipient Cooperative
                        </Label>
                        <Select
                          value={selectedRecipientCoopId}
                          onValueChange={setSelectedRecipientCoopId}
                        >
                          <SelectTrigger
                            id="new-fund-recipient"
                            aria-label="Primary Recipient Cooperative"
                            className="h-9 text-xs"
                          >
                            <SelectValue placeholder="Select cooperative" />
                          </SelectTrigger>
                          <SelectContent>
                            {cooperatives.map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="sm:col-span-4 space-y-1">
                        <Label htmlFor="new-fund-payout-mode">
                          Escrow Payout Plan
                        </Label>
                        <Select
                          value={payoutPlanMode}
                          onValueChange={(v) =>
                            setPayoutPlanMode(v as 'PHASED' | 'EN_BLOC')
                          }
                        >
                          <SelectTrigger
                            id="new-fund-payout-mode"
                            aria-label="Escrow Payout Plan"
                            className="h-9 text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PHASED">
                              Custom Phased Escrow Tranches
                            </SelectItem>
                            <SelectItem value="EN_BLOC">
                              En-Bloc (100% Single Release)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="sm:col-span-3 flex items-end justify-end">
                        {payoutPlanMode === 'PHASED' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 text-xs"
                            onClick={() =>
                              setDraftTranches((prev) => [
                                ...prev,
                                {
                                  id: `dt-${Date.now()}`,
                                  percentage: 0,
                                  milestoneLabel: `Milestone #${prev.length + 1} Verification`,
                                },
                              ])
                            }
                          >
                            <Plus className="me-1 h-3.5 w-3.5" />
                            Add Tranche
                          </Button>
                        )}
                      </div>
                    </div>

                    {newModel === 'Revolving Intervention Grant' && (
                      <div className="grid grid-cols-1 gap-3 border-t border-border/60 pt-3 sm:grid-cols-12">
                        <div className="sm:col-span-7 space-y-1">
                          <Label htmlFor="new-fund-policy">
                            Regulator Loan Interest Policy
                          </Label>
                          <Select
                            value={selectedRegulatorPolicyId}
                            onValueChange={setSelectedRegulatorPolicyId}
                          >
                            <SelectTrigger
                              id="new-fund-policy"
                              aria-label="Regulator Loan Interest Policy"
                              className="h-9 text-xs"
                            >
                              <SelectValue placeholder="Select regulator loan policy" />
                            </SelectTrigger>
                            <SelectContent>
                              {activeExternalPolicies.map((pol) => (
                                <SelectItem key={pol.id} value={pol.id}>
                                  {pol.name} ({pol.interestRatePercent}% p.a. ·{' '}
                                  {pol.interestMethod})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="sm:col-span-5 flex items-end text-[11px] text-muted-foreground pb-1.5">
                          Applies this regulator interest policy to the launched revolving facility. Manage policies &amp; external products in the Loan Policies &amp; Products tab.
                        </div>
                      </div>
                    )}

                    {payoutPlanMode === 'PHASED' && (
                      <div className="space-y-2 rounded-lg border border-border bg-card-subtle/40 p-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-foreground">
                            Phased Escrow Tranche Schedule
                          </span>
                          <span
                            className={`font-mono font-bold ${
                              draftTrancheSum === 100
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-destructive'
                            }`}
                          >
                            Total: {draftTrancheSum}% (must equal 100%)
                          </span>
                        </div>
                        <div className="space-y-2">
                          {draftTranches.map((dt, idx) => (
                            <div
                              key={dt.id}
                              className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                            >
                              <span className="sm:col-span-2 font-mono text-[11px] font-semibold text-primary">
                                Tranche #{idx + 1}
                              </span>
                              <div className="sm:col-span-2">
                                <Input
                                  type="number"
                                  min={1}
                                  max={100}
                                  aria-label={`Tranche ${idx + 1} percentage`}
                                  value={dt.percentage}
                                  onChange={(e) => {
                                    const val = Math.max(
                                      0,
                                      Math.min(100, Number(e.target.value) || 0),
                                    );
                                    setDraftTranches((prev) =>
                                      prev.map((item) =>
                                        item.id === dt.id
                                          ? { ...item, percentage: val }
                                          : item,
                                      ),
                                    );
                                  }}
                                  className="h-8 font-mono text-xs"
                                />
                              </div>
                              <div className="sm:col-span-7">
                                <Input
                                  aria-label={`Tranche ${idx + 1} milestone`}
                                  value={dt.milestoneLabel}
                                  onChange={(e) =>
                                    setDraftTranches((prev) =>
                                      prev.map((item) =>
                                        item.id === dt.id
                                          ? {
                                              ...item,
                                              milestoneLabel: e.target.value,
                                            }
                                          : item,
                                      ),
                                    )
                                  }
                                  placeholder="Milestone requirement before release"
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="sm:col-span-1 flex justify-end">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  disabled={draftTranches.length <= 1}
                                  aria-label={`Remove Tranche ${idx + 1}`}
                                  onClick={() =>
                                    setDraftTranches((prev) =>
                                      prev.filter((item) => item.id !== dt.id),
                                    )
                                  }
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                      </form>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {programs.map((prg) => (
                    <div
                      key={prg.id}
                      className="rounded-xl border border-border bg-card-subtle/30 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-primary">
                          {prg.controlNumber}
                        </span>
                        <StatusBadge
                          label={prg.model}
                          tone={
                            prg.model === 'Revolving Intervention Grant'
                              ? 'info'
                              : 'success'
                          }
                        />
                      </div>
                      <p className="text-sm font-bold text-foreground">
                        {prg.title}
                      </p>
                      <p className="text-muted-foreground">{prg.funderName}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
                        <span className="font-mono font-bold text-foreground">
                          Pool:{' '}
                          {formatCurrency(
                            prg.totalPoolNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </span>
                        <span className="text-muted-foreground">
                          {prg.model === 'Revolving Intervention Grant'
                            ? `${prg.interestRatePercent}% p.a. Revolving Schedule`
                            : 'Milestone Utilisation Tracking'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: RATING & ELIGIBILITY ENGINE */}
            {activeTab === 'eligibility' && (
              <div className="space-y-3">
                {cooperatives.map((coop) => {
                  const meta = deriveCooperativeGovernanceMeta(coop);
                  const isGradeEligible =
                    meta.ratingGrade === 'Grade A' ||
                    meta.ratingGrade === 'Grade B';
                  const isKycVerified = meta.kycStage === 'KYC Verified';
                  const isDateQualified = coop.foundedYear <= 2024;
                  const waivedReason = waivedCoopIds[coop.id];
                  const eligible =
                    (isGradeEligible && isKycVerified && isDateQualified) ||
                    Boolean(waivedReason);

                  return (
                    <div
                      key={coop.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-foreground">
                            {coop.name}
                          </span>
                          <StatusBadge label={meta.ratingGrade} tone="info" />
                          <StatusBadge label={meta.kycStage} tone="success" />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Founded {coop.foundedYear} (Cutoff ≤ 2024) ·{' '}
                          {coop.lgaName}
                          {waivedReason && ` · Waiver: ${waivedReason}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={eligible ? 'Eligible' : 'Ineligible'}
                          tone={eligible ? 'success' : 'danger'}
                        />
                        {!eligible && canManageFunds && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setWaivedCoopIds((prev) => ({
                                ...prev,
                                [coop.id]: 'State Director Exception Waiver',
                              }));
                              toast.success(
                                `Logged restricted eligibility waiver for ${coop.name}.`,
                              );
                            }}
                          >
                            Grant Restricted Waiver
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: PHASED ESCROW TRANCHES */}
            {activeTab === 'escrow' && (
              <div className="space-y-3">
                {tranches.map((tr) => {
                  const isReleased = tr.status === 'Released';
                  const hasEvidence = Boolean(tr.evidenceSubmitted);
                  return (
                    <div
                      key={tr.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-primary">
                            Tranche #{tr.trancheNumber} ({tr.percentage}%)
                          </span>
                          <span className="font-semibold text-foreground">
                            {tr.milestoneLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {tr.cooperativeName} · Control: {tr.programControlNumber}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <StatusBadge
                            label={
                              hasEvidence
                                ? `Milestone Verified (${tr.evidenceReference ?? 'Filed'})`
                                : 'Awaiting Milestone Evidence'
                            }
                            tone={hasEvidence ? 'success' : 'locked'}
                          />
                          {tr.evidenceNote && (
                            <span className="text-muted-foreground">
                              {tr.evidenceNote}
                            </span>
                          )}
                          {isReleased && tr.releasedBy && (
                            <span className="text-muted-foreground">
                              · Released by {tr.releasedBy}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-bold text-foreground">
                          {formatCurrency(
                            tr.amountNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </span>
                        <StatusBadge
                          label={
                            isReleased
                              ? 'Released'
                              : hasEvidence
                                ? 'Held in Escrow — Ready for 2FA Release'
                                : 'Held in Escrow — Milestone Pending'
                          }
                          tone={isReleased ? 'success' : 'warning'}
                        />
                        {!isReleased &&
                          !hasEvidence &&
                          (canManageFunds || canReleaseEscrow) && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEvidenceDialog(tr)}
                            >
                              <FileCheck2 className="me-1.5 h-3.5 w-3.5" />
                              Submit Milestone Evidence
                            </Button>
                          )}
                        {!isReleased && canReleaseEscrow && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={!hasEvidence}
                            title={
                              !hasEvidence
                                ? 'Submit milestone evidence / field inspection sign-off first'
                                : 'Verify OTP & release escrow tranche'
                            }
                            onClick={() => setPendingEscrowTrancheId(tr.id)}
                          >
                            <Unlock className="me-1.5 h-3.5 w-3.5" />
                            Release Escrow (2FA OTP)
                          </Button>
                        )}
                        {!isReleased && hasEvidence && !canReleaseEscrow && (
                          <StatusBadge
                            label="Awaiting Grant Desk Officer (2FA Release)"
                            tone="info"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: LOAN REPAYMENTS & RECOVERY (CP-19..CP-21) */}
            {activeTab === 'repayments' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-[11px] text-muted-foreground">
                      Total Loans Issued Out
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
                      {formatCurrency(
                        totalLoansIssued,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-[11px] text-muted-foreground">
                      Total Repaid to Date
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(
                        totalLoansRepaid,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-[11px] text-muted-foreground">
                      Total Outstanding Balance
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-700 dark:text-amber-400">
                      {formatCurrency(
                        totalLoansOutstanding,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-[11px] text-muted-foreground">
                      Delinquency &amp; Owing Breakdown
                    </span>
                    <p className="mt-1 font-mono text-sm font-bold tabular-nums text-foreground">
                      {owingCount} Owing · {partPaymentCount} Part Payment ·{' '}
                      <span className="text-destructive">
                        {overdueCount} Overdue
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      aria-label="Search loan repayments"
                      placeholder="Search by control number, cooperative, or fund..."
                      value={repaymentSearch}
                      onChange={(e) => setRepaymentSearch(e.target.value)}
                      className="h-9 ps-9 text-xs"
                    />
                  </div>
                  <Select
                    value={repaymentStatusFilter}
                    onValueChange={setRepaymentStatusFilter}
                  >
                    <SelectTrigger
                      aria-label="Filter by repayment status"
                      className="h-9 w-[180px] text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Repayment Statuses</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Part Payment">Part Payment</SelectItem>
                      <SelectItem value="Overdue">Overdue</SelectItem>
                      <SelectItem value="Fully Repaid">Fully Repaid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-start text-xs">
                    <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 text-start">
                          Control No. &amp; Fund
                        </th>
                        <th className="px-4 py-3 text-start">Cooperative</th>
                        <th className="px-4 py-3 text-end">Issued Out</th>
                        <th className="px-4 py-3 text-end">Repaid</th>
                        <th className="px-4 py-3 text-end">Outstanding</th>
                        <th className="px-4 py-3 text-start">Due Date</th>
                        <th className="px-4 py-3 text-start">Status</th>
                        <th className="px-4 py-3 text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {filteredObligations.map((row) => (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-muted/20"
                        >
                          <td className="px-4 py-3">
                            <p className="font-mono font-bold text-primary">
                              {row.controlNumber}
                            </p>
                            <p className="max-w-[210px] truncate text-[11px] text-muted-foreground">
                              {row.programTitle}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">
                            {row.cooperativeName}
                          </td>
                          <td className="px-4 py-3 text-end font-mono tabular-nums">
                            {formatCurrency(
                              row.issuedAmount,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="px-4 py-3 text-end font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                            {formatCurrency(
                              row.repaidAmount,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="px-4 py-3 text-end font-mono font-semibold tabular-nums">
                            {formatCurrency(
                              row.outstandingBalance,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums">
                            <p>{row.dueDate}</p>
                            {row.daysOverdue > 0 && (
                              <p className="text-[11px] font-semibold text-destructive">
                                {row.daysOverdue}d overdue
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {row.status === 'Fully Repaid' ? (
                              <Badge variant="success">Fully Repaid</Badge>
                            ) : row.status === 'Overdue' ? (
                              <Badge variant="danger">Overdue</Badge>
                            ) : row.status === 'Part Payment' ? (
                              <Badge variant="warning">Part Payment</Badge>
                            ) : (
                              <Badge variant="info">Pending</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-end">
                            {row.outstandingBalance > 0 ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-8 text-[11px]"
                                onClick={() => openRepayDialog(row)}
                              >
                                <Receipt className="me-1 h-3 w-3" />
                                Record Repayment
                              </Button>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">
                                Settled
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 5: COOPHUB -> COOPATRIX ON-LENDING ROLLUP */}
            {activeTab === 'on-lending' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-muted-foreground">
                      Wholesale Funds Received (CooPHuB)
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold text-foreground">
                      {formatCurrency(
                        totalReleased,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-muted-foreground">
                      On-Lent to Primary Members (Coopatrix)
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold text-primary">
                      {formatCurrency(
                        memberOnLentTotal,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-muted-foreground">
                      Member Repayments Synced Back
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(
                        memberRepaidTotal,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card-subtle/40 p-4">
                    <span className="text-muted-foreground">
                      Total Member Beneficiaries
                    </span>
                    <p className="mt-1 font-mono text-lg font-bold text-foreground">
                      {beneficiaryRows.length} Members
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-emerald-600" />
                    <span>
                      Live telemetry synced from{' '}
                      <strong>Coopatrix SACCO Loan Ledger</strong> ({loans.length}{' '}
                      active member loans &amp;{' '}
                      {beneficiaryRows.length - loans.length} direct grant
                      allocations).
                    </span>
                  </div>
                  {onLendingCoopFilter !== 'ALL' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setOnLendingCoopFilter('ALL')}
                    >
                      Show All Cooperatives
                    </Button>
                  )}
                </div>

                {/* High-Level Beneficiary Cooperatives Rollup */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground">
                      1. Beneficiary Cooperatives Overview
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      Click a cooperative to filter its member beneficiaries below
                    </span>
                  </div>
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Beneficiary cooperatives rollup"
                    className="overflow-x-auto rounded-xl border border-border"
                  >
                    <table className="w-full border-collapse text-start text-xs">
                      <thead>
                        <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                          <th className="py-2.5 px-3 text-start">
                            Cooperative Society
                          </th>
                          <th className="py-2.5 px-3 text-start">
                            Control No. &amp; Type
                          </th>
                          <th className="py-2.5 px-3 text-end">
                            Wholesale Issued
                          </th>
                          <th className="py-2.5 px-3 text-end">
                            On-Lent / Allocated
                          </th>
                          <th className="py-2.5 px-3 text-end">
                            Repaid
                          </th>
                          <th className="py-2.5 px-3 text-center">
                            Beneficiaries
                          </th>
                          <th className="py-2.5 px-3 text-end">Inspect</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {coopRollups.map((coop) => {
                          const isSelected =
                            onLendingCoopFilter === coop.cooperativeName;
                          return (
                            <tr
                              key={coop.cooperativeName}
                              className={
                                isSelected ? 'bg-primary/5' : 'hover:bg-muted/30'
                              }
                            >
                              <td className="py-2.5 px-3 font-semibold text-foreground">
                                {coop.cooperativeName}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="block font-mono text-[11px] text-primary">
                                  {coop.programControlNumber}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {coop.fundingTypeSummary}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                                {formatCurrency(
                                  coop.wholesaleReceivedNaira,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold">
                                {formatCurrency(
                                  coop.onLentOrAllocatedNaira,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                {formatCurrency(
                                  coop.repaidNaira,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <Badge variant="outline" className="font-mono">
                                  {coop.beneficiaryCount} Members
                                </Badge>
                              </td>
                              <td className="py-2.5 px-3 text-end">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={isSelected ? 'default' : 'outline'}
                                  className="h-7 px-2.5 text-[11px]"
                                  onClick={() =>
                                    setOnLendingCoopFilter(
                                      isSelected ? 'ALL' : coop.cooperativeName,
                                    )
                                  }
                                >
                                  {isSelected ? 'Filtered' : 'View Members'}
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Member-Level Loan & Grant Beneficiaries */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" />
                      <h3 className="text-sm font-bold text-foreground">
                        2. Cooperative Member Loan &amp; Grant Beneficiaries (
                        {filteredBeneficiaries.length})
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        value={onLendingCoopFilter}
                        onValueChange={setOnLendingCoopFilter}
                      >
                        <SelectTrigger
                          aria-label="Filter by cooperative"
                          className="h-8 w-64 text-xs"
                        >
                          <SelectValue placeholder="All Cooperatives" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ALL">All Cooperatives</SelectItem>
                          {coopRollups.map((coop) => (
                            <SelectItem
                              key={coop.cooperativeName}
                              value={coop.cooperativeName}
                            >
                              {coop.cooperativeName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="relative w-56">
                        <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          aria-label="Search member beneficiaries"
                          placeholder="Search member, ID, or facility..."
                          value={onLendingSearch}
                          onChange={(e) => setOnLendingSearch(e.target.value)}
                          className="h-8 ps-8 text-xs"
                        />
                      </div>
                      <Select
                        value={onLendingTypeFilter}
                        onValueChange={(v) =>
                          setOnLendingTypeFilter(
                            v as 'ALL' | 'Revolving Loan' | 'Direct Grant',
                          )
                        }
                      >
                        <SelectTrigger
                          aria-label="Filter by benefit type"
                          className="h-8 w-44 text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ALL">All Benefit Types</SelectItem>
                          <SelectItem value="Revolving Loan">
                            Revolving Loans
                          </SelectItem>
                          <SelectItem value="Direct Grant">
                            Direct Grants
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Member loan and grant beneficiaries"
                    className="overflow-x-auto rounded-xl border border-border"
                  >
                    <table className="w-full border-collapse text-start text-xs">
                      <thead>
                        <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase text-muted-foreground">
                          <th className="py-2.5 px-3 text-start">
                            Member &amp; Ward
                          </th>
                          <th className="py-2.5 px-3 text-start">
                            Cooperative &amp; Fund Ref
                          </th>
                          <th className="py-2.5 px-3 text-start">
                            Benefit Type &amp; Purpose
                          </th>
                          <th className="py-2.5 px-3 text-end">Disbursed</th>
                          <th className="py-2.5 px-3 text-end">Repaid</th>
                          <th className="py-2.5 px-3 text-end">Outstanding</th>
                          <th className="py-2.5 px-3 text-start">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredBeneficiaries.length === 0 ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="py-8 text-center text-muted-foreground"
                            >
                              No member beneficiaries match the selected cooperative or filter.
                            </td>
                          </tr>
                        ) : (
                          beneficiariesPagination.paginatedItems.map((b) => (
                            <tr key={b.id} className="hover:bg-muted/20">
                              <td className="py-2.5 px-3">
                                <span className="block font-semibold text-foreground">
                                  {b.memberName}
                                </span>
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {b.memberNumber} · {b.wardLabel}
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="block font-medium text-foreground">
                                  {b.cooperativeName}
                                </span>
                                <span className="font-mono text-[11px] text-primary">
                                  {b.reference} ({b.programControlNumber})
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <StatusBadge
                                  label={b.benefitType}
                                  tone={
                                    b.benefitType === 'Direct Grant'
                                      ? 'success'
                                      : 'info'
                                  }
                                />
                                <p className="mt-1 text-[11px] text-muted-foreground">
                                  {b.facilityOrPurpose}
                                </p>
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold">
                                {formatCurrency(
                                  b.disbursedNaira,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                                {b.benefitType === 'Direct Grant'
                                  ? 'Non-Repayable'
                                  : formatCurrency(
                                      b.repaidNaira,
                                      activeCountry.currencySymbol,
                                      0,
                                    )}
                              </td>
                              <td className="py-2.5 px-3 text-end font-mono tabular-nums">
                                {b.benefitType === 'Direct Grant'
                                  ? '—'
                                  : formatCurrency(
                                      b.outstandingNaira,
                                      activeCountry.currencySymbol,
                                      0,
                                    )}
                              </td>
                              <td className="py-2.5 px-3">
                                <StatusBadge
                                  label={b.status}
                                  tone={
                                    b.status === 'Fully Repaid' ||
                                    b.status === 'Grant Disbursed'
                                      ? 'success'
                                      : b.status === 'Disbursed & Active'
                                        ? 'info'
                                        : 'warning'
                                  }
                                />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  <TablePagination
                    page={beneficiariesPagination.page}
                    totalPages={beneficiariesPagination.totalPages}
                    totalItems={beneficiariesPagination.totalItems}
                    startIndex={beneficiariesPagination.startIndex}
                    endIndex={beneficiariesPagination.endIndex}
                    onPageChange={beneficiariesPagination.setPage}
                    itemLabel="beneficiaries"
                  />
                </div>
              </div>
            )}

            {/* TAB 6: REGULATOR LOAN POLICIES & EXTERNAL PRODUCTS */}
            {activeTab === 'loan-policies' && (
              <div className="space-y-6">
                <InternalLoanProductsPanel
                  scope="EXTERNAL"
                  internalLoanProducts={externalLoanProducts}
                  activeInternalPolicies={activeExternalPolicies}
                  internalLoanPolicies={externalLoanPolicies}
                  canManagePolicies={canManageFunds}
                  onAddProduct={addLoanProduct}
                  onUpdateProduct={updateLoanProduct}
                />
                <InternalLoanPoliciesPanel
                  scope="EXTERNAL"
                  internalLoanPolicies={externalLoanPolicies}
                  canManagePolicies={canManageFunds}
                  onAddPolicy={addExternalLoanPolicy}
                  onUpdatePolicy={updateExternalLoanPolicy}
                />
              </div>
            )}
          </div>
        </div>

        <OtpAuthorisationModal
          open={Boolean(pendingEscrowTrancheId)}
          onOpenChange={(open) => {
            if (!open) setPendingEscrowTrancheId(null);
          }}
          title="Authorize Escrow Tranche Release (2FA OTP)"
          recipientDescription="Intervention Fund Desk & State Director (+234 809 ••• 0404)"
          actionLabel="Verify OTP & Release Escrow Tranche"
          onAuthorised={handleReleaseTranche}
        />

        <Dialog
          open={Boolean(activeRepayingObligation)}
          onOpenChange={(open) => {
            if (!open) setRepayingObligationId(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Loan Repayment (Full or Part Payment)</DialogTitle>
              <DialogDescription>
                {activeRepayingObligation
                  ? `${activeRepayingObligation.cooperativeName} · ${activeRepayingObligation.controlNumber}`
                  : ''}
              </DialogDescription>
            </DialogHeader>
            {activeRepayingObligation && (
              <form onSubmit={handleRecordRepayment} className="space-y-4">
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/30 p-3 text-xs">
                  <div>
                    <span className="text-muted-foreground">Issued Out</span>
                    <p className="font-mono font-bold tabular-nums">
                      {formatCurrency(
                        activeRepayingObligation.issuedAmount,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Outstanding Balance
                    </span>
                    <p className="font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                      {formatCurrency(
                        activeRepayingObligation.outstandingBalance,
                        activeCountry.currencySymbol,
                        0,
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <Label
                      htmlFor="repayment-amount"
                      className="text-xs font-semibold"
                    >
                      Repayment Amount ({activeCountry.currencySymbol}) *
                    </Label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRepaymentAmountInput(
                            Math.round(
                              activeRepayingObligation.outstandingBalance / 2,
                            ),
                          )
                        }
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        50% Part Payment
                      </button>
                      <span className="text-muted-foreground">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRepaymentAmountInput(
                            activeRepayingObligation.outstandingBalance,
                          )
                        }
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        Full Balance
                      </button>
                    </div>
                  </div>
                  <Input
                    id="repayment-amount"
                    type="number"
                    min={1}
                    value={repaymentAmountInput}
                    onChange={(e) =>
                      setRepaymentAmountInput(Number(e.target.value))
                    }
                    className="h-10 font-mono text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 block text-xs font-semibold">
                      Payment Channel
                    </Label>
                    <Select
                      value={repaymentChannelInput}
                      onValueChange={setRepaymentChannelInput}
                    >
                      <SelectTrigger
                        aria-label="Repayment channel"
                        className="h-10 text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CooPay Online Instant Transfer">
                          CooPay Online Instant Transfer
                        </SelectItem>
                        <SelectItem value="Cooperative Wallet Debit">
                          Cooperative Wallet Debit
                        </SelectItem>
                        <SelectItem value="Bank Branch Teller Upload">
                          Bank Branch Teller Upload
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="repayment-date"
                      className="mb-1.5 block text-xs font-semibold"
                    >
                      Payment Date
                    </Label>
                    <DatePicker
                      id="repayment-date"
                      value={repaymentDateInput}
                      onChange={setRepaymentDateInput}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRepayingObligationId(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Post Repayment</Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Milestone Evidence & Field Inspection Sign-Off Dialog */}
        <Dialog
          open={Boolean(evidenceTrancheId)}
          onOpenChange={(open) => !open && setEvidenceTrancheId(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Milestone Evidence &amp; Inspection Sign-Off</DialogTitle>
              <DialogDescription>
                Record the field inspection report or delivery proof required before this escrow tranche can be unlocked via 2FA OTP.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitMilestoneEvidence} className="space-y-4">
              <div>
                <Label
                  htmlFor="milestone-evidence-ref"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Inspection / Delivery Reference *
                </Label>
                <Input
                  id="milestone-evidence-ref"
                  value={evidenceRefInput}
                  onChange={(e) => setEvidenceRefInput(e.target.value)}
                  placeholder="e.g. CAO-INSP-NG-2026-03"
                  className="h-10 font-mono text-xs"
                  required
                />
              </div>
              <div>
                <Label
                  htmlFor="milestone-evidence-note"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Verification Note *
                </Label>
                <Input
                  id="milestone-evidence-note"
                  value={evidenceNoteInput}
                  onChange={(e) => setEvidenceNoteInput(e.target.value)}
                  placeholder="Confirm milestone deliverables inspected and approved"
                  className="h-10 text-xs"
                  required
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEvidenceTrancheId(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  <FileCheck2 className="me-1.5 h-3.5 w-3.5" />
                  Verify Milestone
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </RequirePermission>
  );
}
