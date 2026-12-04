'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Pencil,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  EmptyState,
  PageHeader,
  RequirePermission,
} from '@/components/shared';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  matchesContextScope,
  useContextScopeStore,
} from '@/stores/use-context-scope-store';
import {
  deriveCooperativeGovernanceMeta,
  useKadunaDemoStore,
  type KadunaCooperativeRecord,
  type KadunaCooperativeTrustee,
} from '@/stores/use-kaduna-demo-store';

type TenureStatus = 'Active' | 'Expiring Soon' | 'Expired';

interface OfficerTenureRow {
  cooperative: KadunaCooperativeRecord;
  trustee: KadunaCooperativeTrustee;
  tenureStartDate: string;
  tenureEndDate: string;
  daysRemaining: number;
  status: TenureStatus;
}

function subtractYearsIso(endIso: string, years: number): string {
  const d = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '2024-07-01';
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString().slice(0, 10);
}

function computeDaysRemaining(endIso: string): number {
  const end = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(end.getTime())) return 0;
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return Math.round((end.getTime() - todayUtc) / 86_400_000);
}

function classifyTenureStatus(daysRemaining: number): TenureStatus {
  if (daysRemaining < 0) return 'Expired';
  if (daysRemaining <= 60) return 'Expiring Soon';
  return 'Active';
}

/** Dedicated Executive Officers Tenure Register (entry, exit, countdown & renewal). */
export function ExecutiveTenureScreen() {
  const { activeCountry, activeStateId } = useContextScopeStore();
  const { cooperatives: allCooperatives, updateExecutiveTenure } =
    useKadunaDemoStore();

  const cooperatives = React.useMemo(
    () =>
      allCooperatives.filter((c) =>
        matchesContextScope(c.stateId, activeCountry.id, activeStateId),
      ),
    [allCooperatives, activeCountry.id, activeStateId],
  );

  const [searchQuery, setSearchQuery] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('ALL');
  const [statusFilter, setStatusFilter] = React.useState('ALL');

  const [editingRow, setEditingRow] = React.useState<OfficerTenureRow | null>(
    null,
  );
  const [editStartDate, setEditStartDate] = React.useState('');
  const [editEndDate, setEditEndDate] = React.useState('');

  const allOfficerRows = React.useMemo<OfficerTenureRow[]>(() => {
    return cooperatives.flatMap((coop) => {
      const meta = deriveCooperativeGovernanceMeta(coop);
      const fallbackEnd = meta.executiveTenureExpiry;
      const fallbackStart = subtractYearsIso(fallbackEnd, 3);

      return coop.trustees.map((trustee) => {
        const tenureEndDate = trustee.tenureEndDate || fallbackEnd;
        const tenureStartDate = trustee.tenureStartDate || fallbackStart;
        const daysRemaining = computeDaysRemaining(tenureEndDate);
        return {
          cooperative: coop,
          trustee,
          tenureStartDate,
          tenureEndDate,
          daysRemaining,
          status: classifyTenureStatus(daysRemaining),
        };
      });
    });
  }, [cooperatives]);

  const filteredRows = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allOfficerRows.filter((row) => {
      if (roleFilter !== 'ALL' && row.trustee.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.trustee.fullName.toLowerCase().includes(q) ||
        row.trustee.role.toLowerCase().includes(q) ||
        row.cooperative.name.toLowerCase().includes(q) ||
        row.cooperative.lgaName.toLowerCase().includes(q)
      );
    });
  }, [allOfficerRows, roleFilter, statusFilter, searchQuery]);

  const activeCount = allOfficerRows.filter(
    (r) => r.status === 'Active',
  ).length;
  const expiringSoonCount = allOfficerRows.filter(
    (r) => r.status === 'Expiring Soon',
  ).length;
  const expiredCount = allOfficerRows.filter(
    (r) => r.status === 'Expired',
  ).length;

  const openEditDialog = (row: OfficerTenureRow) => {
    setEditingRow(row);
    setEditStartDate(row.tenureStartDate);
    setEditEndDate(row.tenureEndDate);
  };

  const handleSaveTenure = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    if (!editStartDate || !editEndDate) {
      toast.error('Provide both tenure start and end dates.');
      return;
    }
    if (editEndDate <= editStartDate) {
      toast.error('Tenure end date must be after the start date.');
      return;
    }
    updateExecutiveTenure(
      editingRow.cooperative.id,
      editingRow.trustee.id,
      editStartDate,
      editEndDate,
    );
    toast.success(
      `Updated office tenure for ${editingRow.trustee.fullName} (${editingRow.trustee.role}).`,
    );
    setEditingRow(null);
  };

  return (
    <RequirePermission
      anyPermissions={['governance.view', 'governance.broadcast']}
    >
      <div className="space-y-6" data-screen-id="GV-07">
        <PageHeader
          screenId="GV-07"
          title="Principal Executive Officers Tenure"
          description={`Track when elected cooperative officers (President, General Secretary, and Treasurer) took office and when their tenure expires across ${activeCountry.name}.`}
          statusLabel={`${allOfficerRows.length} Officers · ${expiredCount} Expired`}
          statusTone={expiredCount > 0 ? 'warning' : 'success'}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/coophub/governance">
                  Back to Governance Dashboard
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/coophub/enumeration/questionnaire">
                  Onboard Cooperative Officers
                </Link>
              </Button>
            </div>
          }
        />

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Principal Officers</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
              {allOfficerRows.length}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Across {cooperatives.length} cooperative(s)
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Active in Office</span>
              <UserCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {activeCount}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              More than 60 days remaining
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Expiring Soon (&le; 60d)</span>
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
              {expiringSoonCount}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Prepare AGM &amp; election notice
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Tenure Expired</span>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-destructive">
              {expiredCount}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Mandatory handover or re-election due
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search officers or cooperatives"
              placeholder={`Search by officer name, cooperative, or ${activeCountry.addressLabels.level2}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 ps-9 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger
                aria-label="Filter by executive role"
                className="h-9 w-[170px] text-xs"
              >
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Officer Roles</SelectItem>
                <SelectItem value="President">President</SelectItem>
                <SelectItem value="General Secretary">
                  General Secretary
                </SelectItem>
                <SelectItem value="Treasurer">Treasurer</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                aria-label="Filter by tenure status"
                className="h-9 w-[160px] text-xs"
              >
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Expiring Soon">Expiring Soon</SelectItem>
                <SelectItem value="Expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Officer Tenure Table / Empty / No-Results */}
        {allOfficerRows.length === 0 ? (
          <EmptyState
            title="No Principal Executive Officers Recorded"
            description={`No executive officers are currently on record for ${activeCountry.name}. Onboard a cooperative society to record officer tenures.`}
            actionLabel="Onboard Cooperative"
            onAction={() => {
              window.location.href = '/coophub/enumeration/questionnaire';
            }}
          />
        ) : filteredRows.length === 0 ? (
          <EmptyState
            title="No Matching Officer Records"
            description="No executive officer records match your search or status filters."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearchQuery('');
              setRoleFilter('ALL');
              setStatusFilter('ALL');
            }}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start">Officer &amp; Role</th>
                    <th className="px-4 py-3 text-start">
                      Cooperative &amp; {activeCountry.addressLabels.level2}
                    </th>
                    <th className="px-4 py-3 text-start">
                      Came In (Start Date)
                    </th>
                    <th className="px-4 py-3 text-start">
                      Goes Out (End Date)
                    </th>
                    <th className="px-4 py-3 text-start">Time Remaining</th>
                    <th className="px-4 py-3 text-start">Status</th>
                    <th className="px-4 py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {filteredRows.map((row) => (
                    <tr
                      key={`${row.cooperative.id}-${row.trustee.id}`}
                      className="transition-colors hover:bg-muted/20"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-foreground">
                          {row.trustee.fullName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {row.trustee.role} · {row.trustee.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {row.cooperative.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {row.cooperative.lgaName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-foreground">
                        {row.tenureStartDate}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-foreground">
                        {row.tenureEndDate}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        {row.daysRemaining < 0 ? (
                          <span className="font-semibold text-destructive">
                            {Math.abs(row.daysRemaining)}d overdue
                          </span>
                        ) : (
                          <span className="text-foreground">
                            {row.daysRemaining}d left
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {row.status === 'Active' ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          >
                            <CheckCircle2 className="me-1 h-3 w-3" />
                            Active
                          </Badge>
                        ) : row.status === 'Expiring Soon' ? (
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          >
                            <CalendarClock className="me-1 h-3 w-3" />
                            Expiring Soon
                          </Badge>
                        ) : (
                          <Badge variant="danger">
                            <AlertTriangle className="me-1 h-3 w-3" />
                            Expired
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px]"
                          onClick={() => openEditDialog(row)}
                        >
                          <Pencil className="me-1 h-3 w-3" />
                          Update Tenure
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Update Officer Tenure Modal */}
        <Dialog
          open={Boolean(editingRow)}
          onOpenChange={(open) => {
            if (!open) setEditingRow(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Executive Officer Tenure</DialogTitle>
              <DialogDescription>
                {editingRow
                  ? `Set office entry and exit dates for ${editingRow.trustee.fullName} (${editingRow.trustee.role}) at ${editingRow.cooperative.name}.`
                  : ''}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveTenure} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-tenure-start"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Tenure Start Date (Came In) *
                </label>
                <DatePicker
                  id="edit-tenure-start"
                  value={editStartDate}
                  onChange={setEditStartDate}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-tenure-end"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Tenure End Date (Goes Out) *
                </label>
                <DatePicker
                  id="edit-tenure-end"
                  value={editEndDate}
                  onChange={setEditEndDate}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRow(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Tenure Dates</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </RequirePermission>
  );
}
