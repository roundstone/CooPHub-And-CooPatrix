'use client';

/**
 * Screen ID: MB-01, MB-04 & MB-08 | Cooperative Membership Register, KYC Onboarding & Member 360° Profile
 * - Lists all cooperative members with Member Number, Ward/LGA, KYC Verification Status, Share Capital,
 *   Regular Savings, Target Savings, and Active Loan Balance in Naira (₦)
 * - Interactive Member 360° Profile Dossier showing consolidated Share Equity, Regular & Target Savings progress,
 *   Active Loan obligations, Next-of-Kin, and Printable Digital Passbook
 * - Collapsible New Member Onboarding Form enforcing the cooperative's configured Entrance Fee and Minimum Share Subscription
 */

import * as React from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Coins,
  CreditCard,
  Phone,
  PiggyBank,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  DuplicateWarningBanner,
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
import {
  SEED_AREA_OFFICES,
  SEED_LEVEL3_UNITS,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  type KadunaCooperativeMember,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import type { DuplicateMatchCandidate } from '@/types';
import { toast } from 'sonner';

interface KycChecklistItem {
  id: string;
  label: string;
  isCompulsory: boolean;
}

function getCountryKycChecklist(countryId: string): KycChecklistItem[] {
  const base: KycChecklistItem[] = [
    {
      id: 'req-app',
      label: '1. Completed Membership Application Form',
      isCompulsory: true,
    },
    {
      id: 'req-shares',
      label: '2. Minimum Shares Subscription & Entrance Fee Payment',
      isCompulsory: true,
    },
  ];
  if (countryId === 'KE') {
    return [
      ...base,
      {
        id: 'req-ke-id',
        label: '3. Kenyan Huduma / National ID + KRA PIN Certificate',
        isCompulsory: true,
      },
      {
        id: 'req-ke-crb',
        label: '4. Credit Reference Bureau (CRB) Clearance',
        isCompulsory: false,
      },
    ];
  }
  return [
    ...base,
    {
      id: 'req-ng-nin',
      label: '3. National Identification Number (NIN) / Voter Card / Passport',
      isCompulsory: true,
    },
    {
      id: 'req-ng-bvn',
      label: '4. Bank Verification Number (BVN) for SACCO & CooPay Settlement',
      isCompulsory: false,
    },
    {
      id: 'req-ng-payslip',
      label: '5. Recent Employer Payslip (Institutional Stop-Order SACCOs)',
      isCompulsory: false,
    },
  ];
}

export function MembershipDirectoryScreen() {
  const { hasAnyPermission } = usePermissions();
  const canOnboardMember = hasAnyPermission([
    'membership.manage',
    'membership.teller',
  ]);
  const { activeCountry, activeStateId, activeCooperativeName } =
    useContextScopeStore();
  const {
    cooperatives,
    goldenCooperativeId,
    coopatrixSetup,
    members,
    savingsTransactions,
    loans,
    addMember,
    verifyMemberKyc,
  } = useKadunaDemoStore();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) || cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const [searchQuery, setSearchQuery] = React.useState('');
  const [genderFilter, setGenderFilter] = React.useState<string>('ALL');
  const [selectedMemberId, setSelectedMemberId] = React.useState<string>(
    members[0]?.id ?? '',
  );
  const [showOnboardingForm, setShowOnboardingForm] = React.useState(false);
  const [passbookModalOpen, setPassbookModalOpen] = React.useState(false);
  const [dismissedDuplicate, setDismissedDuplicate] = React.useState(false);

  // New Member Onboarding State (initialized from CoopatrixSetupConfig)
  const [fullName, setFullName] = React.useState('Hajiya Fatima Suleiman');
  const [gender, setGender] = React.useState<'Male' | 'Female'>('Female');
  const [phone, setPhone] = React.useState('+234 803 614 9201');
  const [email, setEmail] = React.useState(
    'fatima.suleiman@zazzausunrise.org.ng',
  );
  const [lgaName, setLgaName] = React.useState('Kaduna North LGA');
  const [wardName, setWardName] = React.useState('Unguwan Rimi Ward');
  const [occupation, setOccupation] = React.useState(
    'Irrigated Vegetable & Rice Agronomist',
  );
  const [nationalIdNin, setNationalIdNin] = React.useState('63918273645');
  const [bvnMasked, setBvnMasked] = React.useState('2274••••318');
  const [sharesCount, setSharesCount] = React.useState<number>(
    Math.max(50, coopatrixSetup.minimumOrdinaryShares),
  );
  const [targetGoalName, setTargetGoalName] = React.useState(
    'Dry-Season Solar Drip Irrigation Target Savings',
  );
  const [targetGoalAmount, setTargetGoalAmount] = React.useState<number>(450000);
  const [nextOfKinList, setNextOfKinList] = React.useState<
    Array<{ id: string; fullName: string; relationship: string; phone: string }>
  >([
    {
      id: 'NOK-1',
      fullName: 'Alhaji Suleiman Musa',
      relationship: 'Spouse',
      phone: '+234 803 719 5502',
    },
  ]);

  const handleAddNextOfKin = () => {
    setNextOfKinList((prev) => [
      ...prev,
      {
        id: `NOK-${Date.now()}-${prev.length + 1}`,
        fullName: '',
        relationship: '',
        phone: '',
      },
    ]);
  };

  const handleUpdateNextOfKin = (
    id: string,
    field: 'fullName' | 'relationship' | 'phone',
    value: string,
  ) => {
    setNextOfKinList((prev) =>
      prev.map((nok) => (nok.id === id ? { ...nok, [field]: value } : nok)),
    );
  };

  const handleRemoveNextOfKin = (id: string) => {
    setNextOfKinList((prev) =>
      prev.length > 1 ? prev.filter((nok) => nok.id !== id) : prev,
    );
  };

  const [kycModalOpen, setKycModalOpen] = React.useState(false);
  const [kycDocRef, setKycDocRef] = React.useState('');
  const [kycVerificationNote, setKycVerificationNote] = React.useState('');
  const [kycChecklistState, setKycChecklistState] = React.useState<
    Record<string, boolean>
  >({});

  const openKycVerificationModal = (member: (typeof members)[number]) => {
    const reqs = getCountryKycChecklist(activeCountry.id);
    const initialChecks: Record<string, boolean> = {};
    for (const req of reqs) {
      initialChecks[req.id] = req.isCompulsory;
    }
    setKycChecklistState(initialChecks);
    setKycDocRef(`KYC-${member.memberNumber}-${member.nationalIdNin.slice(-4)}`);
    setKycVerificationNote(
      'Physical ID and membership application form sighted and verified by Cooperative Officer.',
    );
    setKycModalOpen(true);
  };

  const handleConfirmKycVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    const reqs = getCountryKycChecklist(activeCountry.id);
    const missingCompulsory = reqs.filter(
      (req) => req.isCompulsory && !kycChecklistState[req.id],
    );
    if (missingCompulsory.length > 0) {
      toast.error(
        `Confirm all compulsory ${activeCountry.name} KYC items before verifying (${missingCompulsory[0].label}).`,
      );
      return;
    }
    if (!kycDocRef.trim()) {
      toast.error('Enter the sighted ID / KYC document reference.');
      return;
    }
    verifyMemberKyc(selectedMember.id);
    setKycModalOpen(false);
    toast.success(
      `KYC Verified for ${selectedMember.fullName} (${selectedMember.memberNumber})`,
      {
        description: `Ref ${kycDocRef.trim()} · Member is now cleared for full loan disbursements, dividends, and AGM voting.`,
      },
    );
  };

  const computedShareCapitalNaira =
    sharesCount * coopatrixSetup.ordinaryShareParValueNaira;
  const computedTotalInitialPayment =
    computedShareCapitalNaira + coopatrixSetup.entranceFeeNaira;

  const kadunaLgas = React.useMemo(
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

  const kadunaWards = React.useMemo(() => {
    const selectedLga = kadunaLgas.find((l) => l.name === lgaName);
    if (!selectedLga) return SEED_LEVEL3_UNITS.slice(0, 6);
    return SEED_LEVEL3_UNITS.filter((w) => w.level2Id === selectedLga.id);
  }, [kadunaLgas, lgaName]);

  React.useEffect(() => {
    if (kadunaLgas.length === 0) return;
    if (!kadunaLgas.some((l) => l.name === lgaName)) {
      const nextLga = kadunaLgas[0];
      setLgaName(nextLga.name);
      const firstLevel3 = SEED_LEVEL3_UNITS.find(
        (w) => w.level2Id === nextLga.id,
      );
      if (firstLevel3) setWardName(firstLevel3.name);
    }
  }, [kadunaLgas, lgaName]);

  const duplicateCandidates = React.useMemo<DuplicateMatchCandidate[]>(() => {
    if (
      !showOnboardingForm ||
      dismissedDuplicate ||
      fullName.trim().length < 5
    ) {
      return [];
    }
    const q = fullName.toLowerCase().trim();
    return members
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.nationalIdNin === nationalIdNin,
      )
      .map((match) => ({
        recordId: match.id,
        recordNumber: match.memberNumber,
        primaryName: match.fullName,
        locationLabel: `${match.lgaName} · ${match.wardName}`,
        statusLabel: `Active Member (${match.kycStatus})`,
        matchedFields: [
          {
            fieldLabel: 'Member Full Name',
            incomingValue: fullName,
            existingValue: match.fullName,
            similarityPercent: 98,
          },
          {
            fieldLabel: 'National ID (NIN)',
            incomingValue: nationalIdNin,
            existingValue: match.nationalIdNin,
            similarityPercent: 100,
          },
        ],
      }));
  }, [
    showOnboardingForm,
    dismissedDuplicate,
    fullName,
    nationalIdNin,
    members,
  ]);

  const filteredMembers = React.useMemo(() => {
    return members.filter((m) => {
      if (genderFilter !== 'ALL' && m.gender !== genderFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.fullName.toLowerCase().includes(q) ||
          m.memberNumber.toLowerCase().includes(q) ||
          m.wardName.toLowerCase().includes(q) ||
          m.lgaName.toLowerCase().includes(q) ||
          m.occupation.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [members, genderFilter, searchQuery]);

  const membersPagination = usePagination(filteredMembers, 20);

  const selectedMember: KadunaCooperativeMember | undefined = React.useMemo(
    () =>
      members.find((m) => m.id === selectedMemberId) ||
      filteredMembers[0] ||
      members[0],
    [members, filteredMembers, selectedMemberId],
  );

  const memberRecentSavings = React.useMemo(
    () =>
      savingsTransactions
        .filter((tx) => tx.memberId === selectedMember?.id)
        .slice(0, 4),
    [savingsTransactions, selectedMember?.id],
  );

  const memberLoans = React.useMemo(
    () => loans.filter((ln) => ln.memberId === selectedMember?.id),
    [loans, selectedMember?.id],
  );

  const totalShareEquity = members.reduce(
    (sum, m) => sum + m.shareCapitalNaira,
    0,
  );
  const totalRegularSavings = members.reduce(
    (sum, m) => sum + m.regularSavingsBalanceNaira,
    0,
  );
  const totalTargetSavings = members.reduce(
    (sum, m) => sum + m.targetSavingsBalanceNaira,
    0,
  );

  const handleOnboardMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (sharesCount < coopatrixSetup.minimumOrdinaryShares) {
      toast.error(
        `Minimum share subscription is ${coopatrixSetup.minimumOrdinaryShares} ordinary shares.`,
      );
      return;
    }

    const created = addMember({
      fullName,
      gender,
      phone,
      email,
      wardName,
      lgaName,
      occupation,
      nationalIdNin,
      bvnMasked,
      kycStatus: 'KYC Registered',
      entranceFeePaidNaira: coopatrixSetup.entranceFeeNaira,
      sharesSubscribedCount: Number(sharesCount),
      shareCapitalNaira: computedShareCapitalNaira,
      targetSavingsGoalName: targetGoalName,
      targetSavingsGoalAmountNaira: Number(targetGoalAmount),
      nextOfKinName: nextOfKinList[0]?.fullName || 'Not Specified',
      nextOfKinRelationship: nextOfKinList[0]?.relationship || 'Next of Kin',
      nextOfKinPhone: nextOfKinList[0]?.phone || '',
      nextOfKinList: nextOfKinList.filter((n) => n.fullName.trim().length > 0),
    });

    setSelectedMemberId(created.id);
    setShowOnboardingForm(false);
    toast.success(
      `Enrolled ${created.fullName} (${created.memberNumber}) with ${created.sharesSubscribedCount} shares (${formatCurrency(created.shareCapitalNaira, activeCountry.currencySymbol, 0)}) and entrance fee (${formatCurrency(created.entranceFeePaidNaira, activeCountry.currencySymbol, 0)}).`,
    );
  };

  const passbookArtifact: PrintableArtifactMetadata | null =
    React.useMemo(() => {
      if (!selectedMember) return null;
      return {
        documentType: 'DIGITAL_PASSBOOK',
        title: 'COOPERATOR DIGITAL PASSBOOK & 360° EQUITY EXTRACT',
        subtitle: `Official Member Shareholding, Compulsory Savings & Credit Standing Statement`,
        serialNumber: selectedMember.memberNumber,
        controlNumber: `PSB-${selectedMember.memberNumber}`,
        recipientName: selectedMember.fullName,
        issuedBy: activeCoop?.name ?? activeCooperativeName,
        issuedDate: formatDisplayDate(new Date().toISOString(), 'dd MMMM yyyy'),
        fields: [
          {
            label: 'Cooperator Membership Number',
            value: selectedMember.memberNumber,
            isMono: true,
          },
          {
            label: 'KYC & National Identity (NIN)',
            value: `${selectedMember.kycStatus} · NIN ${selectedMember.nationalIdNin}`,
            isMono: true,
          },
          {
            label: 'Subscribed Ordinary Shares',
            value: `${selectedMember.sharesSubscribedCount} Shares (${formatCurrency(selectedMember.shareCapitalNaira, activeCountry.currencySymbol, 0)})`,
            isMono: true,
          },
          {
            label: 'Regular Compulsory Savings Balance',
            value: formatCurrency(
              selectedMember.regularSavingsBalanceNaira,
              activeCountry.currencySymbol,
              2,
            ),
            isMono: true,
          },
          {
            label: `Target Savings (${selectedMember.targetSavingsGoalName})`,
            value: `${formatCurrency(selectedMember.targetSavingsBalanceNaira, activeCountry.currencySymbol, 0)} of ${formatCurrency(selectedMember.targetSavingsGoalAmountNaira, activeCountry.currencySymbol, 0)}`,
            isMono: true,
          },
          {
            label: 'Active Loan Balance',
            value: formatCurrency(
              selectedMember.activeLoanBalanceNaira,
              activeCountry.currencySymbol,
              2,
            ),
            isMono: true,
          },
        ],
        footerSignatoryName: 'Alhaji Kabiru Bello',
        footerSignatoryTitle: `President — ${activeCoop?.name ?? activeCooperativeName}`,
      };
    }, [
      selectedMember,
      activeCoop?.name,
      activeCooperativeName,
      activeCountry.currencySymbol,
    ]);

  return (
    <RequirePermission
      anyPermissions={[
        'membership.manage',
        'membership.assess',
        'membership.teller',
      ]}
    >
      <div className="space-y-6" data-screen-id="MB-01">
        <PageHeader
          screenId="MB-01"
          title="Cooperative Membership Registry, KYC Onboarding & Member 360° Profile"
          description="Onboard new cooperators with NIN/BVN KYC verification, entrance fee, and minimum share subscription, and inspect any member's 360° equity, savings, and loan standing."
          statusLabel={`${members.length} Active Ledger Profiles`}
          statusTone="success"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canOnboardMember && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowOnboardingForm((prev) => !prev)}
                >
                  <UserPlus className="me-1.5 h-4 w-4" />
                  {showOnboardingForm
                    ? 'Close Onboarding Form'
                    : 'Register New Member'}
                </Button>
              )}
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/membership/operations">
                  Assessments, Passbook &amp; Exit
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/sacco">
                  <PiggyBank className="me-1.5 h-4 w-4 text-primary" />
                  Savings & Deposits Desk →
                </Link>
              </Button>
            </div>
          }
        />

        {/* Real-time Duplicate Member Warning */}
        <DuplicateWarningBanner
          candidates={duplicateCandidates}
          onConfirmDistinct={() => setDismissedDuplicate(true)}
        />

        {/* Collapsible New Member KYC & Share Subscription Onboarding Form */}
        {showOnboardingForm && (
          <form
            onSubmit={handleOnboardMember}
            aria-label="Register New Cooperative Member Form"
            className="rounded-2xl border border-primary/30 bg-primary/5 p-6 shadow-2xs space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                  Member Onboarding & Share Subscription Desk
                </span>
                <h2 className="text-base font-bold text-foreground">
                  Enroll New Cooperator with KYC, Entrance Fee & Minimum Shares
                </h2>
              </div>
              <StatusBadge
                label={`Min ${coopatrixSetup.minimumOrdinaryShares} Shares (${formatCurrency(coopatrixSetup.ordinaryShareParValueNaira, activeCountry.currencySymbol, 0)}/share) + ${formatCurrency(coopatrixSetup.entranceFeeNaira, activeCountry.currencySymbol, 0)} Entrance Fee`}
                tone="info"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="member-fullname"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Member Full Name *
                </label>
                <Input
                  id="member-fullname"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setDismissedDuplicate(false);
                  }}
                  className="h-9 bg-card text-xs"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  Gender *
                </label>
                <Select
                  value={gender}
                  onValueChange={(val) => setGender(val as 'Male' | 'Female')}
                >
                  <SelectTrigger
                    aria-label="Member Gender"
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="member-phone"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Mobile Phone Number *
                </label>
                <Input
                  id="member-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="member-nin"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  11-Digit National ID (NIN) *
                </label>
                <Input
                  id="member-nin"
                  value={nationalIdNin}
                  onChange={(e) => setNationalIdNin(e.target.value)}
                  maxLength={11}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="member-bvn"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Bank Verification Number (BVN) *
                </label>
                <Input
                  id="member-bvn"
                  value={bvnMasked}
                  onChange={(e) => setBvnMasked(e.target.value)}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="member-occupation"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Primary Livelihood / Occupation *
                </label>
                <Input
                  id="member-occupation"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="h-9 bg-card text-xs"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  {activeCountry.addressLabels.level2} *
                </label>
                <Select
                  value={lgaName}
                  onValueChange={(val) => setLgaName(val)}
                >
                  <SelectTrigger
                    aria-label={activeCountry.addressLabels.level2}
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {kadunaLgas.map((l) => (
                      <SelectItem key={l.id} value={l.name}>
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-foreground">
                  {activeCountry.addressLabels.level3} *
                </label>
                <Select
                  value={wardName}
                  onValueChange={(val) => setWardName(val)}
                >
                  <SelectTrigger
                    aria-label={activeCountry.addressLabels.level3}
                    className="h-9 bg-card text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {kadunaWards.map((w) => (
                      <SelectItem key={w.id} value={w.name}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label
                  htmlFor="member-shares-count"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Ordinary Shares Subscribed (Min{' '}
                  {coopatrixSetup.minimumOrdinaryShares}) *
                </label>
                <Input
                  id="member-shares-count"
                  type="number"
                  min={coopatrixSetup.minimumOrdinaryShares}
                  value={sharesCount}
                  onChange={(e) => setSharesCount(Number(e.target.value))}
                  className="h-9 bg-card font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="member-target-goal"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Initial Target Savings Goal Name
                </label>
                <Input
                  id="member-target-goal"
                  value={targetGoalName}
                  onChange={(e) => setTargetGoalName(e.target.value)}
                  className="h-9 bg-card text-xs"
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Next of Kin / Nominees ({nextOfKinList.length})
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Add one or more Next of Kin contacts for member benefits and succession.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddNextOfKin}
                  className="h-8 text-xs"
                >
                  <Plus className="me-1 h-3.5 w-3.5" />
                  Add Next of Kin
                </Button>
              </div>

              <div className="space-y-3">
                {nextOfKinList.map((nok, index) => (
                  <div
                    key={nok.id}
                    className="grid grid-cols-1 gap-3 rounded-lg border border-border/70 bg-card p-3 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-4">
                      <label
                        htmlFor={`member-nok-name-${index}`}
                        className="mb-1 block text-[11px] font-semibold text-foreground"
                      >
                        Next of Kin #{index + 1} Full Name *
                      </label>
                      <Input
                        id={`member-nok-name-${index}`}
                        value={nok.fullName}
                        onChange={(e) =>
                          handleUpdateNextOfKin(
                            nok.id,
                            'fullName',
                            e.target.value,
                          )
                        }
                        placeholder="Full name"
                        className="h-9 bg-card text-xs"
                        required
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`member-nok-rel-${index}`}
                        className="mb-1 block text-[11px] font-semibold text-foreground"
                      >
                        Relationship *
                      </label>
                      <Input
                        id={`member-nok-rel-${index}`}
                        value={nok.relationship}
                        onChange={(e) =>
                          handleUpdateNextOfKin(
                            nok.id,
                            'relationship',
                            e.target.value,
                          )
                        }
                        placeholder="e.g. Spouse, Child"
                        className="h-9 bg-card text-xs"
                        required
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label
                        htmlFor={`member-nok-phone-${index}`}
                        className="mb-1 block text-[11px] font-semibold text-foreground"
                      >
                        Mobile Phone *
                      </label>
                      <Input
                        id={`member-nok-phone-${index}`}
                        value={nok.phone}
                        onChange={(e) =>
                          handleUpdateNextOfKin(nok.id, 'phone', e.target.value)
                        }
                        placeholder="+234 ..."
                        className="h-9 bg-card font-mono text-xs"
                        required
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Remove Next of Kin #${index + 1}`}
                        disabled={nextOfKinList.length <= 1}
                        onClick={() => handleRemoveNextOfKin(nok.id)}
                        className="h-9 w-9 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span>
                  Entrance Fee:{' '}
                  <strong className="font-mono text-foreground">
                    {formatCurrency(
                      coopatrixSetup.entranceFeeNaira,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </strong>
                </span>
                <span>
                  Share Capital ({sharesCount} shares):{' '}
                  <strong className="font-mono text-foreground">
                    {formatCurrency(
                      computedShareCapitalNaira,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </strong>
                </span>
                <span>
                  Total Onboarding Receipt:{' '}
                  <strong className="font-mono text-sm text-primary">
                    {formatCurrency(
                      computedTotalInitialPayment,
                      activeCountry.currencySymbol,
                      0,
                    )}
                  </strong>
                </span>
              </div>

              <Button type="submit" size="sm">
                <Plus className="me-1.5 h-4 w-4" />
                Complete Enrollment & Issue Member ID
              </Button>
            </div>
          </form>
        )}

        {/* 4-Column Hairline KPI Strip */}
        <section
          aria-label="Membership Equity and Savings Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Active Member Profiles
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {members.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {members.filter((m) => m.gender === 'Female').length} Female ·{' '}
                {members.filter((m) => m.gender === 'Male').length} Male (100%
                NIN Verified)
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Subscribed Share Capital
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalShareEquity,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Par value:{' '}
                <span className="font-mono font-semibold text-foreground">
                  {formatCurrency(
                    coopatrixSetup.ordinaryShareParValueNaira,
                    activeCountry.currencySymbol,
                    0,
                  )}
                </span>{' '}
                per share
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Regular Compulsory Savings
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(
                  totalRegularSavings,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Eligible for {coopatrixSetup.maxLoanToSavingsMultiplier}× loan
                leverage
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Target Savings Mobilized
              </span>
              <p className="mt-2 font-mono tabular-nums text-2xl font-bold text-foreground">
                {formatCurrency(
                  totalTargetSavings,
                  activeCountry.currencySymbol,
                  0,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Dry-season farm input & equipment goals
              </p>
            </div>
          </div>
        </section>

        {/* Search & Filter Toolbar */}
        <search
          aria-label="Filter Cooperative Members"
          className="rounded-2xl border border-border bg-card p-4 shadow-2xs"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-12">
            <div className="relative lg:col-span-8">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search member name, membership number (ZSM-2026-...), ward, or occupation..."
                className="h-9 ps-9 text-xs"
              />
            </div>

            <div className="lg:col-span-4">
              <Select
                value={genderFilter}
                onValueChange={(val) => setGenderFilter(val)}
              >
                <SelectTrigger
                  aria-label="Filter by Gender"
                  className="h-9 text-xs"
                >
                  <SelectValue placeholder="All Genders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Genders</SelectItem>
                  <SelectItem value="Female">Female Cooperators</SelectItem>
                  <SelectItem value="Male">Male Cooperators</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </search>

        {/* Main Split Workbench: Left Members Register Table + Right Member 360° Profile Dossier */}
        {filteredMembers.length === 0 ? (
          <NoResultsState
            searchQuery={searchQuery || genderFilter}
            onResetFilters={() => {
              setSearchQuery('');
              setGenderFilter('ALL');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 6 Columns: Members Directory Table */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Member Directory ({filteredMembers.length})
                </h2>
                <span className="text-xs text-muted-foreground">
                  Select a member to open 360° profile
                </span>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-label="Cooperative Members Directory"
                className="overflow-x-auto"
              >
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-border bg-card-subtle/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="py-3 ps-3 pe-2 text-start">
                        Cooperator & Member ID
                      </th>
                      <th className="px-2.5 py-3 text-end">Shares</th>
                      <th className="px-2.5 py-3 text-end">Total Savings</th>
                      <th className="py-3 ps-2 pe-3 text-end">Loan Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {membersPagination.paginatedItems.map((member) => {
                      const isSelected = selectedMember?.id === member.id;
                      const totalMemberSavings =
                        member.regularSavingsBalanceNaira +
                        member.targetSavingsBalanceNaira;
                      return (
                        <tr
                          key={member.id}
                          onClick={() => setSelectedMemberId(member.id)}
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
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold">
                                  {member.fullName}
                                </span>
                                <StatusBadge
                                  label={
                                    member.kycStatus === 'Verified' ||
                                    member.kycStatus === 'KYC Verified'
                                      ? 'KYC Verified'
                                      : 'KYC Registered'
                                  }
                                  tone={
                                    member.kycStatus === 'Verified' ||
                                    member.kycStatus === 'KYC Verified'
                                      ? 'success'
                                      : 'warning'
                                  }
                                />
                              </div>
                              <p className="mt-0.5 font-mono text-[11px] text-primary">
                                {member.memberNumber} · {member.wardName}
                              </p>
                            </div>
                          </th>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums">
                            <span className="font-bold text-foreground">
                              {member.sharesSubscribedCount}
                            </span>
                            <p className="text-[10px] text-muted-foreground">
                              {formatCurrency(
                                member.shareCapitalNaira,
                                activeCountry.currencySymbol,
                                0,
                              )}
                            </p>
                          </td>
                          <td className="px-2.5 py-3.5 text-end font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                            {formatCurrency(
                              totalMemberSavings,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                          <td className="py-3.5 ps-2 pe-3 text-end font-mono tabular-nums font-semibold">
                            {formatCurrency(
                              member.activeLoanBalanceNaira,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={membersPagination.page}
                totalPages={membersPagination.totalPages}
                totalItems={membersPagination.totalItems}
                startIndex={membersPagination.startIndex}
                endIndex={membersPagination.endIndex}
                onPageChange={membersPagination.setPage}
                itemLabel="members"
              />
            </div>

            {/* Right 6 Columns: Member 360° Profile Dossier (Shares, Savings, Target Savings & Loans) */}
            <div className="lg:col-span-6 sticky">
              {selectedMember ? (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
                  {/* Profile Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {selectedMember.memberNumber}
                        </span>
                        <StatusBadge
                          label={
                            selectedMember.kycStatus === 'Verified' ||
                            selectedMember.kycStatus === 'KYC Verified'
                              ? 'KYC Verified'
                              : 'KYC Registered (Pending Verification)'
                          }
                          tone={
                            selectedMember.kycStatus === 'Verified' ||
                            selectedMember.kycStatus === 'KYC Verified'
                              ? 'success'
                              : 'warning'
                          }
                        />
                        <span className="text-xs text-muted-foreground">
                          Joined{' '}
                          {formatDisplayDate(
                            selectedMember.joinedDate,
                            'dd MMM yyyy',
                          )}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-foreground">
                        {selectedMember.fullName}
                      </h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-primary" />
                          {selectedMember.occupation}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Phone className="h-3.5 w-3.5 text-primary" />
                          {selectedMember.phone}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {selectedMember.kycStatus !== 'Verified' &&
                        selectedMember.kycStatus !== 'KYC Verified' &&
                        canOnboardMember && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                              openKycVerificationModal(selectedMember)
                            }
                          >
                            <ShieldCheck className="me-1.5 h-3.5 w-3.5" />
                            Complete KYC Verification
                          </Button>
                        )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPassbookModalOpen(true)}
                      >
                        <Printer className="me-1.5 h-3.5 w-3.5" />
                        Digital Passbook
                      </Button>
                    </div>
                  </div>

                  {/* 4-Tile Member 360° Financial Position */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Coins className="h-3.5 w-3.5 text-primary" />
                        Share Capital
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-foreground">
                        {formatCurrency(
                          selectedMember.shareCapitalNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {selectedMember.sharesSubscribedCount} Ordinary Shares
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <PiggyBank className="h-3.5 w-3.5 text-emerald-600" />
                        Regular Savings
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(
                          selectedMember.regularSavingsBalanceNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Compulsory Thrift
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Target className="h-3.5 w-3.5 text-primary" />
                        Target Savings
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-foreground">
                        {formatCurrency(
                          selectedMember.targetSavingsBalanceNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Goal:{' '}
                        {formatCurrency(
                          selectedMember.targetSavingsGoalAmountNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-border/80 bg-card-subtle/40 p-3">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <CreditCard className="h-3.5 w-3.5 text-amber-600" />
                        Active Loan
                      </span>
                      <p className="mt-1 font-mono text-sm font-bold text-foreground">
                        {formatCurrency(
                          selectedMember.activeLoanBalanceNaira,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Max Eligible:{' '}
                        {formatCurrency(
                          selectedMember.regularSavingsBalanceNaira *
                            coopatrixSetup.maxLoanToSavingsMultiplier,
                          activeCountry.currencySymbol,
                          0,
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Target Savings Progress Bar */}
                  <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {selectedMember.targetSavingsGoalName}
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {Math.min(
                          100,
                          Math.round(
                            (selectedMember.targetSavingsBalanceNaira /
                              Math.max(
                                1,
                                selectedMember.targetSavingsGoalAmountNaira,
                              )) *
                              100,
                          ),
                        )}
                        % Achieved
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (selectedMember.targetSavingsBalanceNaira /
                                Math.max(
                                  1,
                                  selectedMember.targetSavingsGoalAmountNaira,
                                )) *
                                100,
                            ),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* KYC Identity & Next of Kin Grid */}
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-border/80 bg-card-subtle/30 p-3.5 sm:grid-cols-2 text-xs">
                    <div>
                      <span className="text-[11px] text-muted-foreground">
                        Verified KYC Identifiers
                      </span>
                      <p className="mt-0.5 font-mono font-semibold text-foreground">
                        NIN: {selectedMember.nationalIdNin} · BVN:{' '}
                        {selectedMember.bvnMasked}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Residence: {selectedMember.lgaName} ·{' '}
                        {selectedMember.wardName}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-muted-foreground">
                        Registered Next of Kin
                      </span>
                      <div className="mt-1 space-y-1.5">
                        {(selectedMember.nextOfKinList &&
                        selectedMember.nextOfKinList.length > 0
                          ? selectedMember.nextOfKinList
                          : [
                              {
                                id: 'primary-nok',
                                fullName: selectedMember.nextOfKinName,
                                relationship:
                                  selectedMember.nextOfKinRelationship,
                                phone: selectedMember.nextOfKinPhone,
                              },
                            ]
                        ).map((nok) => (
                          <div key={nok.id}>
                            <p className="font-semibold text-foreground">
                              {nok.fullName} ({nok.relationship})
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {nok.phone}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Member Recent Savings & Active Loans Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        Recent Ledger Activity ({memberRecentSavings.length}{' '}
                        Deposits · {memberLoans.length} Loans)
                      </span>
                      <Link
                        href={`/coopatrix/sacco?memberId=${selectedMember.id}`}
                        className="font-semibold text-primary hover:underline"
                      >
                        Post Deposit or View Full Statement →
                      </Link>
                    </div>

                    <div className="divide-y divide-border rounded-xl border border-border/80 text-xs">
                      {memberRecentSavings.length === 0 ? (
                        <p className="p-3 text-muted-foreground">
                          Initial share capital & entrance fee posted on
                          enrollment.
                        </p>
                      ) : (
                        memberRecentSavings.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between px-3 py-2"
                          >
                            <div>
                              <p className="font-medium text-foreground">
                                {tx.accountType} ({tx.channel})
                              </p>
                              <p className="font-mono text-[10px] text-muted-foreground">
                                {tx.reference} ·{' '}
                                {formatDisplayDate(tx.postedAt, 'dd MMM yyyy')}
                              </p>
                            </div>
                            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                              +
                              {formatCurrency(
                                tx.amountNaira,
                                activeCountry.currencySymbol,
                                0,
                              )}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                    <Button asChild size="sm" className="w-full">
                      <Link
                        href={`/coopatrix/sacco?memberId=${selectedMember.id}`}
                      >
                        <PiggyBank className="me-1.5 h-4 w-4" />
                        Post Savings Deposit →
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Link
                        href={`/coopatrix/sacco/loans?memberId=${selectedMember.id}`}
                      >
                        <CreditCard className="me-1.5 h-4 w-4 text-primary" />
                        Apply for or Inspect Loan →
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {passbookArtifact && (
          <PrintableDocumentModal
            open={passbookModalOpen}
            onOpenChange={setPassbookModalOpen}
            artifact={passbookArtifact}
          />
        )}

        {/* Cooperative-Assisted KYC Verification & Document Review Modal */}
        <Dialog open={kycModalOpen} onOpenChange={setKycModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                Complete Member KYC Verification
              </DialogTitle>
              <DialogDescription>
                Submitted and verified by the Cooperative Secretary / Officer on
                behalf of{' '}
                <strong className="text-foreground">
                  {selectedMember?.fullName}
                </strong>{' '}
                ({selectedMember?.memberNumber}).
              </DialogDescription>
            </DialogHeader>

            {selectedMember && (
              <form
                onSubmit={handleConfirmKycVerification}
                className="space-y-4"
              >
                <div className="rounded-xl border border-border bg-card-subtle/40 p-3 text-xs space-y-1">
                  <p className="font-semibold text-foreground">
                    Captured Identity Identifiers
                  </p>
                  <p className="font-mono text-muted-foreground">
                    National ID / NIN: {selectedMember.nationalIdNin} · BVN:{' '}
                    {selectedMember.bvnMasked}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    {activeCountry.name} Statutory KYC Checklist
                  </Label>
                  <div className="space-y-2 rounded-xl border border-border p-3">
                    {getCountryKycChecklist(activeCountry.id).map((req) => (
                      <label
                        key={req.id}
                        className="flex items-start justify-between gap-3 text-xs cursor-pointer"
                      >
                        <span className="flex items-start gap-2 text-foreground">
                          <input
                            type="checkbox"
                            checked={Boolean(kycChecklistState[req.id])}
                            onChange={(e) =>
                              setKycChecklistState((prev) => ({
                                ...prev,
                                [req.id]: e.target.checked,
                              }))
                            }
                            className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                          />
                          <span>{req.label}</span>
                        </span>
                        <Badge
                          variant={req.isCompulsory ? 'success' : 'outline'}
                          className="shrink-0 text-[10px]"
                        >
                          {req.isCompulsory ? 'Compulsory' : 'Optional'}
                        </Badge>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="kyc-doc-ref"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Sighted ID / Document Reference *
                  </Label>
                  <Input
                    id="kyc-doc-ref"
                    value={kycDocRef}
                    onChange={(e) => setKycDocRef(e.target.value)}
                    placeholder="e.g. NIN-SLIP-2026-0412"
                    className="h-9 font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <Label
                    htmlFor="kyc-verify-note"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Officer Verification Note
                  </Label>
                  <Input
                    id="kyc-verify-note"
                    value={kycVerificationNote}
                    onChange={(e) => setKycVerificationNote(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setKycModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    <ShieldCheck className="me-1.5 h-4 w-4" />
                    Verify &amp; Approve KYC
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </RequirePermission>
  );
}
