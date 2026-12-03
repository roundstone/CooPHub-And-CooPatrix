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
  RefreshCw,
  ShieldPlus,
  ShoppingCart,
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
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  CooPHuB Institutional Funds Received &amp; On-Lending Rollup
                </h2>
                <p className="text-xs text-muted-foreground">
                  Mirrors wholesale tranches received from CooPHuB and syncs member retail loan repayments back to the regulator escrow monitor.
                </p>
              </div>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-border/70 bg-background p-4">
                <span className="text-muted-foreground">
                  Wholesale Tranches Received
                </span>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  {formatCurrency(60000000, activeCountry.currencySymbol)}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-background p-4">
                <span className="text-muted-foreground">
                  Retail Member Loans Disbursed
                </span>
                <p className="mt-1 font-mono text-lg font-bold text-emerald-700">
                  {formatCurrency(totalRetailLoans, activeCountry.currencySymbol)}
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
        )}
      </div>
    </RequirePermission>
  );
}
