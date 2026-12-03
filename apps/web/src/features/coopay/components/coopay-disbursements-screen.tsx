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
  Landmark,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Unlock,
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
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
} from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type DisbursementTab = 'funds' | 'eligibility' | 'escrow' | 'on-lending';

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
  releasedAt?: string;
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
  },
];

export function CoopayDisbursementsScreen() {
  const { hasPermission } = usePermissions();
  const canManageFunds = hasPermission('coopay.disbursements.manage');
  const canReleaseEscrow = hasPermission('coopay.escrow.release');
  const { activeCountry } = useContextScopeStore();
  const { cooperatives, loans } = useKadunaDemoStore();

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

  // New Fund Form
  const [newTitle, setNewTitle] = React.useState('');
  const [newModel, setNewModel] = React.useState<InterventionModel>(
    'Revolving Intervention Grant',
  );
  const [newPool, setNewPool] = React.useState('50000000');

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created: InterventionProgram = {
      id: `PRG-KD-0${programs.length + 1}`,
      controlNumber: `FND-NG-KD-2026-00${programs.length + 1}`,
      title: newTitle.trim(),
      funderName: 'State Cooperative Intervention Treasury',
      model: newModel,
      totalPoolNaira: Number(newPool) || 50000000,
      interestRatePercent:
        newModel === 'Revolving Intervention Grant' ? 5 : 0,
      minRating: 'Grade B',
      qualifyingCutoffYear: 2025,
      status: 'Active Escrow',
    };
    setPrograms((prev) => [created, ...prev]);
    setNewTitle('');
    toast.success(`Created ${created.model} (${created.controlNumber})`);
  };

  const handleReleaseTranche = () => {
    if (!pendingEscrowTrancheId) return;
    setTranches((prev) =>
      prev.map((t) =>
        t.id === pendingEscrowTrancheId
          ? {
              ...t,
              status: 'Released',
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
                id: 'on-lending' as const,
                label: 'CooPHuB → Coopatrix On-Lending Rollup',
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
                  <form
                    onSubmit={handleCreateProgram}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-border p-4 sm:grid-cols-12 sm:items-end"
                  >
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
                  </form>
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
                  return (
                    <div
                      key={tr.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-4"
                    >
                      <div className="space-y-1">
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
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-foreground">
                          {formatCurrency(
                            tr.amountNaira,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </span>
                        <StatusBadge
                          label={tr.status}
                          tone={isReleased ? 'success' : 'warning'}
                        />
                        {!isReleased && canReleaseEscrow && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setPendingEscrowTrancheId(tr.id)}
                          >
                            <Unlock className="me-1.5 h-3.5 w-3.5" />
                            Release Escrow (2FA OTP)
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: COOPHUB -> COOPATRIX ON-LENDING ROLLUP */}
            {activeTab === 'on-lending' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                </div>

                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-emerald-600" />
                    <span>
                      Live telemetry synced from{' '}
                      <strong>Coopatrix SACCO Loan Ledger</strong> ({loans.length}{' '}
                      active member loans).
                    </span>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/coopatrix/sacco/loans">
                      Inspect Member Loans in Coopatrix →
                    </Link>
                  </Button>
                </div>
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
      </div>
    </RequirePermission>
  );
}
