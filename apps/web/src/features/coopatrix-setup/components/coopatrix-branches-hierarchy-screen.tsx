'use client';

/**
 * Screen IDs: CS-01..CS-10
 * CooPHuB/Coopatrix Phase 6 — 4-Tier Cooperative Hierarchy,
 * Branches & Operational Units, and Maker-Checker Branch Admin Activation.
 */

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  GitBranch,
  Layers,
  Plus,
  ShieldCheck,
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
import { PageHeader, RequirePermission, StatusBadge } from '@/components/shared';
import { usePermissions } from '@/lib/permissions/use-permissions';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useContextScopeStore } from '@/stores/use-context-scope-store';
import { useKadunaDemoStore } from '@/stores/use-kaduna-demo-store';
import { toast } from 'sonner';

type SetupBranchTab = 'hierarchy' | 'branches' | 'maker-checker';

interface CooperativeBranch {
  id: string;
  code: string;
  name: string;
  unitType: 'Head Office' | 'Branch' | 'Operational Unit';
  location: string;
  adminName: string;
  adminEmail: string;
  status: 'Active' | 'Pending Checker Approval' | 'Rejected';
  createdBy: string;
  createdAt: string;
}

const INITIAL_BRANCHES: CooperativeBranch[] = [
  {
    id: 'BR-01',
    code: 'HQ-001',
    name: 'Kaduna Central Head Office',
    unitType: 'Head Office',
    location: 'Unguwan Rimi, Kaduna North',
    adminName: 'Mallam Ibrahim Musa',
    adminEmail: 'i.musa@zazzausunrise.coop',
    status: 'Active',
    createdBy: 'System Setup',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'BR-02',
    code: 'UNT-002',
    name: 'Zaria Agro-Input & Produce Desk',
    unitType: 'Operational Unit',
    location: 'Sabon Gari, Zaria',
    adminName: 'Hajiya Amina Bello',
    adminEmail: 'a.bello@zazzausunrise.coop',
    status: 'Pending Checker Approval',
    createdBy: 'Cooperative Manager (Maker)',
    createdAt: '2026-03-18T11:30:00Z',
  },
];

export function CoopatrixBranchesHierarchyScreen() {
  const { activeCooperativeName, activeCountry } = useContextScopeStore();
  const { cooperatives, goldenCooperativeId } = useKadunaDemoStore();
  const { hasAnyPermission } = usePermissions();

  const activeCoop = React.useMemo(
    () =>
      cooperatives.find((c) => c.id === goldenCooperativeId) ?? cooperatives[0],
    [cooperatives, goldenCooperativeId],
  );

  const canCheckBranches = hasAnyPermission([
    'coopatrix.branches.checker',
    'coopatrix.branches.activate',
    'coopatrix.setup.manage',
  ]);

  const [activeTab, setActiveTab] =
    React.useState<SetupBranchTab>('branches');
  const [branches, setBranches] =
    React.useState<CooperativeBranch[]>(INITIAL_BRANCHES);

  // Fiscal year & cut-off settings (CS-07..CS-10)
  const [fiscalStartMonth, setFiscalStartMonth] = React.useState('January');
  const [memberCodePrefix, setMemberCodePrefix] = React.useState('ZSM-2026-');

  // New branch Maker form
  const [branchName, setBranchName] = React.useState('');
  const [unitType, setUnitType] = React.useState<
    'Branch' | 'Operational Unit'
  >('Branch');
  const [location, setLocation] = React.useState('');
  const [adminName, setAdminName] = React.useState('');
  const [adminEmail, setAdminEmail] = React.useState('');

  const pendingCount = branches.filter(
    (b) => b.status === 'Pending Checker Approval',
  ).length;
  const activeCount = branches.filter((b) => b.status === 'Active').length;

  const handleCreateBranchRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim() || !adminName.trim()) {
      toast.error('Please enter both the branch name and assigned branch admin.');
      return;
    }

    const newBranch: CooperativeBranch = {
      id: `BR-0${branches.length + 1}`,
      code: `BR-00${branches.length + 1}`,
      name: branchName.trim(),
      unitType,
      location: location.trim() || activeCoop?.lgaName || 'Kaduna North',
      adminName: adminName.trim(),
      adminEmail: adminEmail.trim() || 'branch.admin@cooperative.ng',
      status: 'Pending Checker Approval',
      createdBy: 'Cooperative Administrator (Maker)',
      createdAt: new Date().toISOString(),
    };

    setBranches((prev) => [newBranch, ...prev]);
    setBranchName('');
    setLocation('');
    setAdminName('');
    setAdminEmail('');
    toast.success(
      `Submitted "${newBranch.name}" for Maker-Checker activation.`,
    );
  };

  const handleCheckerDecision = (
    id: string,
    decision: 'Active' | 'Rejected',
  ) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: decision } : b)),
    );
    toast.success(
      decision === 'Active'
        ? 'Branch & Branch Admin activated by Checker.'
        : 'Branch activation request rejected.',
    );
  };

  const handleSaveFiscalConfig = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      `Saved fiscal year (${fiscalStartMonth}) and member prefix (${memberCodePrefix}).`,
    );
  };

  return (
    <RequirePermission
      anyPermissions={[
        'coopatrix.setup.manage',
        'coopatrix.branches.activate',
        'coopatrix.branches.checker',
      ]}
    >
      <div className="space-y-6" data-screen-id="CS-01">
        <PageHeader
          screenId="CS-01"
          title="Cooperative Hierarchy, Branches & Maker-Checker Admin"
          description="Inspect the 4-tier cooperative federation structure, create branches or operational units, and approve branch administrators via Maker-Checker control."
          statusLabel={`${activeCount} Active Branches · ${pendingCount} Pending Checker`}
          statusTone={pendingCount > 0 ? 'warning' : 'success'}
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/coopatrix/setup">
                <ArrowLeft className="me-1.5 h-4 w-4" />
                Back to Cooperative Setup
              </Link>
            </Button>
          }
        />

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Coopatrix hierarchy and branches tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'branches'}
            onClick={() => setActiveTab('branches')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'branches'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Branches &amp; Operational Units
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'maker-checker'}
            onClick={() => setActiveTab('maker-checker')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'maker-checker'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Maker-Checker Activation Queue ({pendingCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hierarchy'}
            onClick={() => setActiveTab('hierarchy')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'hierarchy'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            4-Tier Hierarchy &amp; Fiscal Settings
          </button>
        </div>

        {/* Tab 1: Branches & Operational Units (CS-04..CS-05) */}
        {activeTab === 'branches' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreateBranchRequest}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  Create Branch / Unit (Maker)
                </h2>
              </div>
              <div>
                <Label htmlFor="branch-name" className="text-xs font-semibold">
                  Branch or Unit Name *
                </Label>
                <Input
                  id="branch-name"
                  placeholder="e.g., Barnawa Teller & Savings Branch"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Unit Tier</Label>
                <Select
                  value={unitType}
                  onValueChange={(v) =>
                    setUnitType(v as 'Branch' | 'Operational Unit')
                  }
                >
                  <SelectTrigger aria-label="Select unit tier" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Branch">Branch</SelectItem>
                    <SelectItem value="Operational Unit">
                      Operational Unit
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="branch-location"
                  className="text-xs font-semibold"
                >
                  {activeCountry.addressLabels.level2} / Address
                </Label>
                <Input
                  id="branch-location"
                  placeholder="e.g., Kaduna South"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label
                  htmlFor="branch-admin-name"
                  className="text-xs font-semibold"
                >
                  Assigned Branch Administrator *
                </Label>
                <Input
                  id="branch-admin-name"
                  placeholder="Full Name"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label
                  htmlFor="branch-admin-email"
                  className="text-xs font-semibold"
                >
                  Administrator Email
                </Label>
                <Input
                  id="branch-admin-email"
                  type="email"
                  placeholder="admin@cooperative.ng"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="w-full">
                Submit Branch for Checker Approval
              </Button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  Registered Branches &amp; Sub-Units (
                  {activeCoop?.name ?? activeCooperativeName})
                </h2>
                <StatusBadge
                  label={`${branches.length} Total`}
                  tone="info"
                />
              </div>
              <div className="space-y-3">
                {branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="flex flex-col gap-2 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-primary">
                          {branch.code}
                        </span>
                        <span className="text-xs font-bold text-foreground">
                          {branch.name}
                        </span>
                        <StatusBadge label={branch.unitType} tone="info" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {branch.location} · Admin: {branch.adminName} (
                        {branch.adminEmail})
                      </p>
                    </div>
                    <StatusBadge
                      label={branch.status}
                      tone={
                        branch.status === 'Active'
                          ? 'success'
                          : branch.status === 'Rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Maker-Checker Activation Queue (CS-06) */}
        {activeTab === 'maker-checker' && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Maker-Checker Branch &amp; Admin Activation Queue
              </h2>
              <p className="text-xs text-muted-foreground">
                Second-person Checker verification is required before newly created branches and their administrators can post live transactions.
              </p>
            </div>
            <div className="space-y-3">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {branch.name}
                      </span>
                      <StatusBadge
                        label={branch.status}
                        tone={
                          branch.status === 'Active'
                            ? 'success'
                            : branch.status === 'Rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                    </div>
                    <p className="text-muted-foreground">
                      Maker: {branch.createdBy} · Assigned Admin:{' '}
                      {branch.adminName} · Submitted:{' '}
                      {formatDisplayDate(branch.createdAt)}
                    </p>
                  </div>
                  {branch.status === 'Pending Checker Approval' &&
                    canCheckBranches && (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            handleCheckerDecision(branch.id, 'Active')
                          }
                        >
                          <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                          Approve &amp; Activate
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleCheckerDecision(branch.id, 'Rejected')
                          }
                        >
                          <XCircle className="me-1.5 h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: 4-Tier Cooperative Hierarchy & Fiscal Settings (CS-01..CS-02, CS-07..CS-10) */}
        {activeTab === 'hierarchy' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">
                  4-Tier Cooperative Federation Structure
                </h2>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl border border-border bg-background p-3">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Tier 1 — Apex / National Federation
                  </span>
                  <p className="font-semibold text-foreground">
                    Cooperative Federation of {activeCountry.name}
                  </p>
                </div>
                <div className="ms-4 rounded-xl border border-border bg-background p-3">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Tier 2 — {activeCountry.addressLabels.level1} Union
                  </span>
                  <p className="font-semibold text-foreground">
                    Kaduna State Cooperative Federation (KADCOFED)
                  </p>
                </div>
                <div className="ms-8 rounded-xl border border-primary/40 bg-primary/5 p-3">
                  <span className="text-[10px] font-bold uppercase text-primary">
                    Tier 3 — Active Primary Cooperative Society
                  </span>
                  <p className="font-bold text-foreground">
                    {activeCoop?.name ?? activeCooperativeName}
                  </p>
                </div>
                <div className="ms-12 rounded-xl border border-border bg-background p-3">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground">
                    Tier 4 — Active Branches &amp; Operational Units
                  </span>
                  <p className="font-semibold text-foreground">
                    {activeCount} Active Branch(es) · {pendingCount} Pending
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSaveFiscalConfig}
              className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4"
            >
              <h2 className="text-sm font-bold text-foreground">
                Fiscal Year &amp; Auto-Numbering Prefix Settings
              </h2>
              <div>
                <Label className="text-xs font-semibold">
                  Financial Year Start Month
                </Label>
                <Select
                  value={fiscalStartMonth}
                  onValueChange={setFiscalStartMonth}
                >
                  <SelectTrigger
                    aria-label="Financial year start month"
                    className="mt-1"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="January">January (Jan – Dec)</SelectItem>
                    <SelectItem value="April">April (Apr – Mar)</SelectItem>
                    <SelectItem value="July">July (Jul – Jun)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="member-prefix"
                  className="text-xs font-semibold"
                >
                  Member Numbering Prefix
                </Label>
                <Input
                  id="member-prefix"
                  value={memberCodePrefix}
                  onChange={(e) => setMemberCodePrefix(e.target.value)}
                  className="mt-1 h-9 font-mono text-xs"
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  Save Fiscal &amp; Numbering Policy
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </RequirePermission>
  );
}
