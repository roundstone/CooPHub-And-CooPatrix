'use client';

/**
 * Screen IDs: GS-05, IC-01, IN-01 & IN-02
 * Coopatrix Phase 10 — Hire Purchase Agreements, Insurance Cooperative Underwriting & Claims,
 * and CooPHuB Institutional Funds Received + On-Lending Repayment Rollup Sync.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Landmark,
  Plus,
  Receipt,
  RefreshCw,
  ShieldPlus,
  ShoppingCart,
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type ExtendedGsTab = 'hire-purchase' | 'insurance' | 'coophub-sync';

interface HirePurchaseContract {
  id: string;
  contractNo: string;
  memberName: string;
  assetDescription: string;
  totalPriceNaira: number;
  paidNaira: number;
  monthlyInstalmentNaira: number;
}

interface InsurancePolicy {
  id: string;
  policyNo: string;
  memberName: string;
  coverageType: 'Crop & Weather Index' | 'Livestock Mortality' | 'Credit Life';
  sumAssuredNaira: number;
  claimStatus: 'Active — No Claims' | 'Claim Pending Settlement' | 'Claim Settled';
}

interface CoophubPublicFund {
  id: string;
  controlNumber: string;
  title: string;
  funderName: string;
  fundingType: 'Revolving Loan' | 'Direct Grant';
  interestRatePercent: number;
  tenorLabel: string;
  maxPerMember: number;
  availableAllocation: number;
}

interface MemberPublicFundApplication {
  id: string;
  fundId: string;
  controlNumber: string;
  fundTitle: string;
  fundingType: 'Revolving Loan' | 'Direct Grant';
  memberName: string;
  requestedAmount: number;
  repaidAmount: number;
  purpose: string;
  status:
    | 'Submitted — Pending Committee'
    | 'Approved & Disbursed'
    | 'Part Payment'
    | 'Fully Repaid';
  submittedAt: string;
}

const INITIAL_PUBLIC_FUNDS: CoophubPublicFund[] = [
  {
    id: 'PF-01',
    controlNumber: 'FND-NG-KD-2026-001',
    title: 'Kaduna Dry-Season Irrigation & Agro-Inputs Revolving Fund',
    funderName: 'State Agro-Development Fund + AfDB',
    fundingType: 'Revolving Loan',
    interestRatePercent: 5,
    tenorLabel: '12 Months',
    maxPerMember: 1500000,
    availableAllocation: 25000000,
  },
  {
    id: 'PF-02',
    controlNumber: 'FND-NG-KD-2026-002',
    title: 'Women Shea & Dairy Cold-Chain Matching Grant',
    funderName: 'Ministry of Women Affairs / Donor Pool',
    fundingType: 'Direct Grant',
    interestRatePercent: 0,
    tenorLabel: 'Non-Repayable',
    maxPerMember: 500000,
    availableAllocation: 12000000,
  },
];

export function HirePurchaseInsuranceSyncScreen() {
  const { activeCountry } = useContextScopeStore();
  const { members, loans } = useKadunaDemoStore();

  const [activeTab, setActiveTab] =
    React.useState<ExtendedGsTab>('hire-purchase');

  const [contracts, setContracts] = React.useState<HirePurchaseContract[]>([
    {
      id: 'HP-01',
      contractNo: 'HPC-2026-014',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      assetDescription: 'Solar Irrigation Water Pump (3HP)',
      totalPriceNaira: 480000,
      paidNaira: 160000,
      monthlyInstalmentNaira: 40000,
    },
  ]);

  const [hpAsset, setHpAsset] = React.useState('');
  const [hpPrice, setHpPrice] = React.useState('360000');

  const [policies, setPolicies] = React.useState<InsurancePolicy[]>([
    {
      id: 'INS-01',
      policyNo: 'POL-KD-2026-881',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      coverageType: 'Crop & Weather Index',
      sumAssuredNaira: 1500000,
      claimStatus: 'Claim Pending Settlement',
    },
    {
      id: 'INS-02',
      policyNo: 'POL-KD-2026-882',
      memberName: members[1]?.fullName ?? 'Hajiya Fatima Sani',
      coverageType: 'Credit Life',
      sumAssuredNaira: 2000000,
      claimStatus: 'Active — No Claims',
    },
  ]);

  const [lastSyncedAt, setLastSyncedAt] = React.useState<string | null>(null);

  // CooPHuB Public Funds & Member Applications (IN-01..IN-02)
  const [publicFunds] =
    React.useState<CoophubPublicFund[]>(INITIAL_PUBLIC_FUNDS);
  const [fundApplications, setFundApplications] = React.useState<
    MemberPublicFundApplication[]
  >([
    {
      id: 'PFA-01',
      fundId: 'PF-01',
      controlNumber: 'FND-NG-KD-2026-001',
      fundTitle: 'Kaduna Dry-Season Irrigation & Agro-Inputs Revolving Fund',
      fundingType: 'Revolving Loan',
      memberName: members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
      requestedAmount: 750000,
      repaidAmount: 250000,
      purpose: 'Solar drip irrigation kit for 2-hectare maize farm',
      status: 'Part Payment',
      submittedAt: '2026-11-15',
    },
  ]);

  const [applyModalOpen, setApplyModalOpen] = React.useState(false);
  const [applyFundId, setApplyFundId] = React.useState(
    INITIAL_PUBLIC_FUNDS[0].id,
  );
  const [applyMemberName, setApplyMemberName] = React.useState(
    members[0]?.fullName ?? 'Alhaji Musa Abdullahi',
  );
  const [applyAmount, setApplyAmount] = React.useState<number>(500000);
  const [applyPurpose, setApplyPurpose] = React.useState('');

  const openApplyForFund = (fund: CoophubPublicFund) => {
    setApplyFundId(fund.id);
    setApplyAmount(Math.min(500000, fund.maxPerMember));
    setApplyPurpose('');
    setApplyModalOpen(true);
  };

  const handleSubmitPublicFundApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const fund =
      publicFunds.find((f) => f.id === applyFundId) ?? publicFunds[0];
    const amt = Math.max(1000, Number(applyAmount) || 0);
    if (amt > fund.maxPerMember) {
      toast.error(
        `Requested amount exceeds per-member limit of ${formatCurrency(fund.maxPerMember, activeCountry.currencySymbol, 0)}.`,
      );
      return;
    }
    if (!applyPurpose.trim()) {
      toast.error('Please enter the fund utilization purpose.');
      return;
    }
    const created: MemberPublicFundApplication = {
      id: `PFA-0${fundApplications.length + 1}`,
      fundId: fund.id,
      controlNumber: fund.controlNumber,
      fundTitle: fund.title,
      fundingType: fund.fundingType,
      memberName: applyMemberName,
      requestedAmount: amt,
      repaidAmount: 0,
      purpose: applyPurpose.trim(),
      status: 'Submitted — Pending Committee',
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setFundApplications((prev) => [created, ...prev]);
    setApplyModalOpen(false);
    toast.success(
      `Submitted ${fund.fundingType} application for ${applyMemberName} under ${fund.controlNumber}.`,
    );
  };

  const handleApproveApplication = (appId: string) => {
    setFundApplications((prev) =>
      prev.map((app) =>
        app.id === appId ? { ...app, status: 'Approved & Disbursed' } : app,
      ),
    );
    toast.success(
      'Application approved and disbursed from CooPHuB on-lending pool.',
    );
  };

  const handleRecordFundRepayment = (appId: string) => {
    setFundApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const remaining = Math.max(0, app.requestedAmount - app.repaidAmount);
        const instalment = Math.min(remaining, Math.round(app.requestedAmount / 2));
        const nextRepaid = app.repaidAmount + instalment;
        return {
          ...app,
          repaidAmount: nextRepaid,
          status:
            nextRepaid >= app.requestedAmount ? 'Fully Repaid' : 'Part Payment',
        };
      }),
    );
    toast.success('Member public fund repayment recorded.');
  };

  const handleCreateHirePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hpAsset.trim()) {
      toast.error('Please enter the hire-purchase asset description.');
      return;
    }
    const price = Math.max(10000, Number(hpPrice) || 10000);
    const created: HirePurchaseContract = {
      id: `HP-0${contracts.length + 1}`,
      contractNo: `HPC-2026-01${contracts.length + 4}`,
      memberName: members[0]?.fullName ?? 'Cooperative Member',
      assetDescription: hpAsset.trim(),
      totalPriceNaira: price,
      paidNaira: 0,
      monthlyInstalmentNaira: Math.round(price / 12),
    };
    setContracts((prev) => [created, ...prev]);
    setHpAsset('');
    toast.success(`Created Hire Purchase agreement ${created.contractNo}.`);
  };

  const handlePostInstalment = (id: string) => {
    setContracts((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              paidNaira: Math.min(
                c.totalPriceNaira,
                c.paidNaira + c.monthlyInstalmentNaira,
              ),
            }
          : c,
      ),
    );
    toast.success('Posted monthly hire-purchase instalment.');
  };

  const handleSettleClaim = (id: string) => {
    setPolicies((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, claimStatus: 'Claim Settled' } : p,
      ),
    );
    toast.success('Insurance claim approved and settled to member account.');
  };

  const totalRetailLoans = loans.reduce(
    (sum, l) => sum + l.principalAmountNaira,
    0,
  );

  return (
    <RequirePermission
      anyPermissions={['general_services.manage', 'finance.manage']}
    >
      <div className="space-y-6" data-screen-id="GS-05">
        <PageHeader
          screenId="GS-05"
          title="Hire Purchase, Insurance Underwriting & CooPHuB On-Lending Sync"
          description="Manage member hire-purchase instalment contracts, cooperative insurance underwriting and claims, and CooPHuB wholesale-to-retail on-lending reconciliation."
          statusLabel={`${contracts.length} HP Contracts · ${policies.length} Policies`}
          statusTone="info"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/mart-hub">Cooperators&apos; Mart Hub</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/coopatrix/general-services">
                  <ArrowLeft className="me-1.5 h-4 w-4" />
                  Dividends &amp; Surplus
                </Link>
              </Button>
            </div>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Extended general services tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hire-purchase'}
            onClick={() => setActiveTab('hire-purchase')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'hire-purchase'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Hire Purchase &amp; Instalments
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'insurance'}
            onClick={() => setActiveTab('insurance')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'insurance'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShieldPlus className="h-3.5 w-3.5" />
            Insurance Cooperative &amp; Claims
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'coophub-sync'}
            onClick={() => setActiveTab('coophub-sync')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'coophub-sync'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            CooPHuB Funds &amp; On-Lending Sync
          </button>
        </div>

        {/* Tab 1: Hire Purchase (GS-05) */}
        {activeTab === 'hire-purchase' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateHirePurchase}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                New Hire Purchase Agreement
              </h2>
              <div>
                <Label htmlFor="hp-asset" className="text-xs font-semibold">
                  Equipment / Asset Description *
                </Label>
                <Input
                  id="hp-asset"
                  placeholder="e.g., Motorized Maize Sheller"
                  value={hpAsset}
                  onChange={(e) => setHpAsset(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="hp-price" className="text-xs font-semibold">
                  Total Hire Purchase Price ({activeCountry.currencySymbol})
                </Label>
                <Input
                  id="hp-price"
                  type="number"
                  value={hpPrice}
                  onChange={(e) => setHpPrice(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                Create 12-Month HP Contract
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Active Hire Purchase Contracts
              </h2>
              <div className="space-y-3">
                {contracts.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary">
                          {c.contractNo}
                        </span>
                        <span className="font-bold text-foreground">
                          {c.assetDescription}
                        </span>
                      </div>
                      <p className="text-muted-foreground">
                        {c.memberName} · Paid:{' '}
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(
                            c.paidNaira,
                            activeCountry.currencySymbol,
                          )}
                        </span>{' '}
                        /{' '}
                        {formatCurrency(
                          c.totalPriceNaira,
                          activeCountry.currencySymbol,
                        )}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handlePostInstalment(c.id)}
                    >
                      Post Instalment (
                      {formatCurrency(
                        c.monthlyInstalmentNaira,
                        activeCountry.currencySymbol,
                      )}
                      )
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Insurance Cooperative (IC-01) */}
        {activeTab === 'insurance' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-bold text-foreground">
              Insurance Cooperative Policies &amp; Claims Workbench
            </h2>
            <div className="space-y-3">
              {policies.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary">
                        {p.policyNo}
                      </span>
                      <span className="font-bold text-foreground">
                        {p.memberName}
                      </span>
                      <StatusBadge label={p.coverageType} tone="info" />
                      <StatusBadge
                        label={p.claimStatus}
                        tone={
                          p.claimStatus === 'Claim Pending Settlement'
                            ? 'warning'
                            : 'success'
                        }
                      />
                    </div>
                    <p className="text-muted-foreground">
                      Sum Assured:{' '}
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(
                          p.sumAssuredNaira,
                          activeCountry.currencySymbol,
                        )}
                      </span>
                    </p>
                  </div>
                  {p.claimStatus === 'Claim Pending Settlement' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSettleClaim(p.id)}
                    >
                      <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                      Approve &amp; Settle Claim
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: CooPHuB Funds & On-Lending Sync (IN-01..IN-02) */}
        {activeTab === 'coophub-sync' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    CooPHuB Institutional Funds Received &amp; On-Lending Rollup
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Browse open CooPHuB public funds, submit member applications, approve disbursements, and sync member repayments back to CooPHuB.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openApplyForFund(publicFunds[0])}
                  >
                    <Plus className="me-1.5 h-3.5 w-3.5" />
                    Apply for CooPHuB Public Fund
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setLastSyncedAt(new Date().toLocaleTimeString());
                      toast.success(
                        'Synchronized Coopatrix member repayment rollup to CooPHuB.',
                      );
                    }}
                  >
                    <RefreshCw className="me-1.5 h-3.5 w-3.5" />
                    Sync Rollup to CooPHuB
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-muted-foreground">
                    Wholesale Tranches Received
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
                    {formatCurrency(60000000, activeCountry.currencySymbol)}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-muted-foreground">
                    Retail Member Loans Disbursed
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-700">
                    {formatCurrency(
                      totalRetailLoans +
                        fundApplications
                          .filter((a) => a.status !== 'Submitted — Pending Committee')
                          .reduce((s, a) => s + a.requestedAmount, 0),
                      activeCountry.currencySymbol,
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background p-4">
                  <span className="text-muted-foreground">
                    Last CooPHuB Telemetry Sync
                  </span>
                  <p className="mt-1 font-mono text-sm font-bold text-primary">
                    {lastSyncedAt ?? 'Ready to Sync'}
                  </p>
                </div>
              </div>
            </div>

            {/* Open CooPHuB Public Funds Directory (IN-01) */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Open CooPHuB Public Funds Available to Members
                </h3>
                <p className="text-xs text-muted-foreground">
                  Select an active government or donor intervention fund below to submit a member application.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {publicFunds.map((fund) => (
                  <div
                    key={fund.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card-subtle/30 p-4 text-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-primary">
                          {fund.controlNumber}
                        </span>
                        <Badge
                          variant={
                            fund.fundingType === 'Direct Grant'
                              ? 'success'
                              : 'info'
                          }
                        >
                          {fund.fundingType}
                        </Badge>
                      </div>
                      <p className="font-semibold text-foreground">
                        {fund.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Source: {fund.funderName} · {fund.interestRatePercent}% p.a. ·{' '}
                        {fund.tenorLabel}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                      <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        Max/Member:{' '}
                        <strong className="text-foreground">
                          {formatCurrency(
                            fund.maxPerMember,
                            activeCountry.currencySymbol,
                            0,
                          )}
                        </strong>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => openApplyForFund(fund)}
                      >
                        Apply for Fund
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Member Applications & Repayment Tracker (IN-02) */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Member Public Fund Applications &amp; Repayments
                </h3>
                <p className="text-xs text-muted-foreground">
                  Track member applications submitted against CooPHuB public funds, approve disbursements, and record loan repayments.
                </p>
              </div>
              <div className="space-y-3">
                {fundApplications.map((app) => {
                  const outstanding = Math.max(
                    0,
                    app.requestedAmount - app.repaidAmount,
                  );
                  return (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {app.memberName}
                          </span>
                          <Badge variant="outline">{app.fundingType}</Badge>
                          <span className="font-mono text-[11px] text-primary">
                            {app.controlNumber}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {app.fundTitle} — {app.purpose}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          Requested:{' '}
                          <strong className="text-foreground">
                            {formatCurrency(
                              app.requestedAmount,
                              activeCountry.currencySymbol,
                              0,
                            )}
                          </strong>
                          {app.fundingType === 'Revolving Loan' && (
                            <>
                              {' '}
                              · Repaid:{' '}
                              <strong className="text-emerald-700 dark:text-emerald-400">
                                {formatCurrency(
                                  app.repaidAmount,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </strong>{' '}
                              · Outstanding:{' '}
                              <strong className="text-amber-700 dark:text-amber-400">
                                {formatCurrency(
                                  outstanding,
                                  activeCountry.currencySymbol,
                                  0,
                                )}
                              </strong>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          label={app.status}
                          tone={
                            app.status === 'Fully Repaid' ||
                            app.status === 'Approved & Disbursed'
                              ? 'success'
                              : app.status === 'Part Payment'
                                ? 'warning'
                                : 'info'
                          }
                        />
                        {app.status === 'Submitted — Pending Committee' && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleApproveApplication(app.id)}
                          >
                            <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                            Approve &amp; Disburse
                          </Button>
                        )}
                        {app.fundingType === 'Revolving Loan' &&
                          app.status !== 'Submitted — Pending Committee' &&
                          outstanding > 0 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleRecordFundRepayment(app.id)}
                            >
                              <Receipt className="me-1.5 h-3.5 w-3.5" />
                              Record Repayment
                            </Button>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <Dialog open={applyModalOpen} onOpenChange={setApplyModalOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Apply for CooPHuB Public Fund</DialogTitle>
              <DialogDescription>
                Submit a member application for an open CooPHuB grant or revolving intervention loan.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={handleSubmitPublicFundApplication}
              className="min-w-0 space-y-4"
            >
              <div>
                <Label className="mb-1.5 block text-xs font-semibold">
                  CooPHuB Public Fund *
                </Label>
                <Select value={applyFundId} onValueChange={setApplyFundId}>
                  <SelectTrigger
                    aria-label="Select CooPHuB public fund"
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {publicFunds.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.controlNumber} — {f.title} ({f.fundingType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-1.5 block text-xs font-semibold">
                  Cooperative Member *
                </Label>
                <Select
                  value={applyMemberName}
                  onValueChange={setApplyMemberName}
                >
                  <SelectTrigger
                    aria-label="Select applicant member"
                    className="h-10 text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(members.length > 0
                      ? members.map((m) => m.fullName)
                      : ['Alhaji Musa Abdullahi', 'Hajiya Fatima Sani']
                    ).map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label
                  htmlFor="public-fund-amount"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Requested Amount ({activeCountry.currencySymbol}) *
                </Label>
                <Input
                  id="public-fund-amount"
                  type="number"
                  min={1000}
                  value={applyAmount}
                  onChange={(e) => setApplyAmount(Number(e.target.value))}
                  className="h-10 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <Label
                  htmlFor="public-fund-purpose"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Utilization Purpose *
                </Label>
                <Input
                  id="public-fund-purpose"
                  value={applyPurpose}
                  onChange={(e) => setApplyPurpose(e.target.value)}
                  placeholder="e.g. Solar drip irrigation kit & improved seeds"
                  className="h-10 text-xs"
                  required
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setApplyModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Submit Fund Application</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </RequirePermission>
  );
}
