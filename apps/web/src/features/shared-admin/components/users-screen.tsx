'use client';

/**
 * Screen ID: SH-06 | Users | Spec Document 1, Section 7
 * Archetype B + C: Executive Bento Summary Strip + Unified Surface User Register & Maker-Checker Queue
 * Purpose: Manage the people who can sign in, including helping them change/reset passwords and
 * approving Branch Administrators via Maker-Checker governance.
 */

import * as React from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Check,
  KeyRound,
  Plus,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DataTable,
  PageHeader,
  RequirePermission,
  StatusBadge,
  WorkflowStatusTimeline,
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';
import {
  useAdminResetPasswordMutation,
  useDecideMakerCheckerUserMutation,
  useManagedUsers,
} from '../hooks/use-identity-audit';
import type {
  ManagedUserRecord,
  ManagedUserStatus,
} from '../types/identity-audit.types';
import { AdminSectionNav } from './admin-section-nav';

export function UsersScreen() {
  const { data: users = [], isLoading, isError, refetch } = useManagedUsers();
  const decideMakerChecker = useDecideMakerCheckerUserMutation();
  const resetPasswordMutation = useAdminResetPasswordMutation();

  const [statusFilter, setStatusFilter] = React.useState<
    ManagedUserStatus | 'ALL'
  >('ALL');
  const [roleFilter, setRoleFilter] = React.useState<string>('ALL');
  const [platformFilter, setPlatformFilter] = React.useState<
    'ALL' | 'coophub' | 'coopatrix'
  >('ALL');
  const [inspectedUser, setInspectedUser] =
    React.useState<ManagedUserRecord | null>(null);
  const [resetResult, setResetResult] = React.useState<{
    userName: string;
    temporaryCode: string;
    dispatchedTo: string;
  } | null>(null);

  const pendingMakerCheckerUsers = React.useMemo(
    () => users.filter((u) => u.status === 'PENDING_APPROVAL'),
    [users],
  );

  const filteredUsers = React.useMemo(() => {
    return users.filter((u) => {
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (platformFilter !== 'ALL' && u.platform !== platformFilter) {
        return false;
      }
      return true;
    });
  }, [users, statusFilter, roleFilter, platformFilter]);

  const handleMakerCheckerDecision = async (
    user: ManagedUserRecord,
    decision: 'APPROVE' | 'REJECT',
  ) => {
    await decideMakerChecker.mutateAsync({
      userId: user.id,
      decision,
      notes:
        decision === 'APPROVE'
          ? 'Verified branch assignment and activated Branch Administrator access.'
          : 'Rejected by Checker during branch administrator review.',
    });
    toast.success(
      decision === 'APPROVE'
        ? `Activated Branch Administrator: ${user.fullName}`
        : `Rejected Branch Administrator request for ${user.fullName}`,
    );
  };

  const handlePasswordReset = async (user: ManagedUserRecord) => {
    const res = await resetPasswordMutation.mutateAsync(user.id);
    setResetResult({
      userName: user.fullName,
      temporaryCode: res.temporaryCode,
      dispatchedTo: res.dispatchedTo,
    });
    toast.success(`Password recovery dispatched for ${user.fullName}`);
  };

  const columns = React.useMemo<ColumnDef<ManagedUserRecord, unknown>[]>(
    () => [
      {
        accessorKey: 'staffOrOfficialCode',
        header: 'Official ID',
        cell: ({ row }) => (
          <span className="font-tabular text-xs font-semibold text-primary">
            {row.original.staffOrOfficialCode}
          </span>
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Operator & Contact',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-foreground">
              {row.original.fullName}
            </p>
            <p className="font-tabular text-xs text-muted-foreground">
              {row.original.email} · {row.original.phone}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'roleLabel',
        header: 'Role & Platform',
        cell: ({ row }) => (
          <div>
            <p className="text-xs font-medium text-foreground">
              {row.original.roleLabel}
            </p>
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {row.original.platform === 'coophub'
                ? 'CooPHuB Regulator'
                : 'Coopatrix ERP'}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'countryName',
        header: 'Jurisdiction / Branch Scope',
        cell: ({ row }) => {
          const u = row.original;
          const scopeParts =
            u.platform === 'coophub'
              ? [u.countryName, u.stateName, u.lgaName].filter(Boolean)
              : [u.cooperativeName ?? u.countryName, u.branchName].filter(
                  Boolean,
                );
          return (
            <span className="text-xs text-muted-foreground">
              {scopeParts.join(' › ')}
            </span>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const s = row.original.status;
          if (s === 'ACTIVE') return <StatusBadge label="Active" tone="success" />;
          if (s === 'PENDING_APPROVAL')
            return (
              <StatusBadge
                label="Pending Maker-Checker"
                tone="warning"
              />
            );
          if (s === 'SUSPENDED')
            return <StatusBadge label="Suspended" tone="danger" />;
          return <StatusBadge label="Deactivated" tone="locked" />;
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => {
          const u = row.original;
          return (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setInspectedUser(u)}
              >
                Inspect
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
              >
                <Link href={`/admin/users/${u.id}/edit`}>Edit</Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-primary"
                onClick={() => handlePasswordReset(u)}
                title="Administrator Assisted Password Reset"
              >
                Reset Key
              </Button>
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <RequirePermission permission="admin.users.manage">
      <div className="space-y-6">
        <AdminSectionNav />

        <PageHeader
          screenId="SH-06"
          title="Users & Maker-Checker Governance"
          description="Provision regulator officers, cooperative administrators, branch administrators, and front-office staff across jurisdictions, and assist with credential recovery."
          statusLabel={`${users.length} Provisioned Accounts`}
          statusTone="success"
          actions={
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/roles">Privilege Matrix</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/admin/users/new">
                  <Plus className="h-4 w-4" />
                  <span>Create User</span>
                </Link>
              </Button>
            </>
          }
        />

        {/* Unified 4-Column Hairline Bento Summary Strip */}
        <section
          aria-label="User Directory Metrics"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
        >
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Total Provisioned Users
              </span>
              <p className="mt-2 font-tabular text-2xl font-bold text-foreground">
                {users.length}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Across CooPHuB & Coopatrix
              </p>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Active Authenticated Accounts
              </span>
              <p className="mt-2 font-tabular text-2xl font-bold text-foreground">
                {users.filter((u) => u.status === 'ACTIVE').length}
              </p>
              <div className="mt-2">
                <StatusBadge label="Verified & Active" tone="success" />
              </div>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                Awaiting Maker-Checker Approval
              </span>
              <p className="mt-2 font-tabular text-2xl font-bold text-foreground">
                {pendingMakerCheckerUsers.length}
              </p>
              <div className="mt-2">
                <StatusBadge
                  label="Branch Admin Dual-Control"
                  tone={pendingMakerCheckerUsers.length > 0 ? 'warning' : 'success'}
                />
              </div>
            </div>

            <div className="p-5">
              <span className="text-xs font-medium text-muted-foreground">
                CooPHuB vs. Coopatrix Split
              </span>
              <p className="mt-2 font-tabular text-2xl font-bold text-foreground">
                {users.filter((u) => u.platform === 'coophub').length} /{' '}
                {users.filter((u) => u.platform === 'coopatrix').length}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Regulators vs. Cooperative Staff
              </p>
            </div>
          </div>
        </section>

        {/* Maker-Checker Approval Queue for Pending Branch Administrators (Section 6.2 & SH-06) */}
        {pendingMakerCheckerUsers.length > 0 && (
          <section
            aria-label="Maker-Checker Approval Queue"
            className="rounded-2xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]/50 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--status-warning-fg)]">
                  Dual-Control Governance Queue · Section 6.2
                </span>
                <h2 className="mt-0.5 text-base font-semibold text-foreground">
                  New Branch Administrators Awaiting Checker Approval (
                  {pendingMakerCheckerUsers.length})
                </h2>
              </div>
              <StatusBadge
                label="Maker-Checker Required Before Activation"
                tone="warning"
              />
            </div>

            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {pendingMakerCheckerUsers.map((pending) => (
                <div
                  key={pending.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-tabular text-xs font-semibold text-primary">
                        {pending.staffOrOfficialCode}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {pending.fullName}
                      </span>
                      <StatusBadge label={pending.roleLabel} tone="warning" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Scope: <strong>{pending.cooperativeName}</strong> ›{' '}
                      <strong>{pending.branchName}</strong> · Created by Maker:{' '}
                      {pending.makerCheckerInfo?.makerName ?? pending.createdBy}
                    </p>
                    {pending.makerCheckerInfo?.decisionNotes && (
                      <p className="text-xs text-muted-foreground italic">
                        “{pending.makerCheckerInfo.decisionNotes}”
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleMakerCheckerDecision(pending, 'REJECT')
                      }
                      disabled={decideMakerChecker.isPending}
                    >
                      <X className="h-3.5 w-3.5 text-destructive" />
                      <span>Reject</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        handleMakerCheckerDecision(pending, 'APPROVE')
                      }
                      disabled={decideMakerChecker.isPending}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve & Activate</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Unified User Register Table */}
        <DataTable
          caption="System Users and Jurisdiction Assignments"
          columns={columns}
          data={filteredUsers}
          isLoading={isLoading}
          errorMessage={
            isError ? 'Failed to load user directory records.' : undefined
          }
          onRetry={() => refetch()}
          searchPlaceholder="Search by name, email, official ID, or branch..."
          filterToolbarSlot={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={statusFilter}
                onValueChange={(v) =>
                  setStatusFilter(v as ManagedUserStatus | 'ALL')
                }
              >
                <SelectTrigger
                  className="h-9 w-[165px] text-xs"
                  aria-label="Filter by User Status"
                >
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Account Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active Accounts</SelectItem>
                  <SelectItem value="PENDING_APPROVAL">
                    Pending Maker-Checker
                  </SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                  <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={platformFilter}
                onValueChange={(v) =>
                  setPlatformFilter(v as 'ALL' | 'coophub' | 'coopatrix')
                }
              >
                <SelectTrigger
                  className="h-9 w-[160px] text-xs"
                  aria-label="Filter by Platform"
                >
                  <SelectValue placeholder="All Platforms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Both Platforms</SelectItem>
                  <SelectItem value="coophub">CooPHuB Regulators</SelectItem>
                  <SelectItem value="coopatrix">Coopatrix Operators</SelectItem>
                </SelectContent>
              </Select>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger
                  className="h-9 w-[190px] text-xs"
                  aria-label="Filter by Role"
                >
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All 17 Specification Roles</SelectItem>
                  {Object.values(DEMO_ROLE_PERSONAS).map((p) => (
                    <SelectItem key={p.role} value={p.role}>
                      {p.roleLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          }
        />

        {/* User Detail & Approval Timeline Inspector Modal */}
        <Dialog
          open={Boolean(inspectedUser)}
          onOpenChange={(open) => !open && setInspectedUser(null)}
        >
          {inspectedUser && (
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <div className="flex items-center justify-between pe-6">
                  <div>
                    <span className="font-tabular text-xs font-semibold text-primary">
                      {inspectedUser.staffOrOfficialCode}
                    </span>
                    <DialogTitle className="mt-0.5">
                      {inspectedUser.fullName}
                    </DialogTitle>
                  </div>
                  <StatusBadge
                    label={
                      inspectedUser.status === 'PENDING_APPROVAL'
                        ? 'Pending Maker-Checker'
                        : inspectedUser.status
                    }
                    tone={
                      inspectedUser.status === 'ACTIVE'
                        ? 'success'
                        : inspectedUser.status === 'PENDING_APPROVAL'
                          ? 'warning'
                          : 'locked'
                    }
                  />
                </div>
                <DialogDescription>
                  {inspectedUser.roleLabel} · Provisioned by{' '}
                  {inspectedUser.createdBy} on{' '}
                  {formatDisplayDate(inspectedUser.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card-subtle p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-muted-foreground">Email Address</span>
                  <p className="mt-0.5 font-tabular font-semibold text-foreground">
                    {inspectedUser.email}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Phone Number</span>
                  <p className="mt-0.5 font-tabular font-semibold text-foreground">
                    {inspectedUser.phone}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Geographic Jurisdiction
                  </span>
                  <p className="mt-0.5 font-medium text-foreground">
                    {[
                      inspectedUser.countryName,
                      inspectedUser.stateName,
                      inspectedUser.lgaName,
                    ]
                      .filter(Boolean)
                      .join(' › ')}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Cooperative & Branch Scope
                  </span>
                  <p className="mt-0.5 font-medium text-foreground">
                    {inspectedUser.cooperativeName
                      ? `${inspectedUser.cooperativeName} › ${inspectedUser.branchName ?? 'Head Office'}`
                      : 'Regulatory / Cross-Cooperative Scope'}
                  </p>
                </div>
              </div>

              <WorkflowStatusTimeline
                title="Account Provisioning & Maker-Checker History"
                entries={inspectedUser.approvalTimeline}
              />

              <DialogFooter className="flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePasswordReset(inspectedUser)}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Reset User Password</span>
                </Button>
                <Button asChild size="sm">
                  <Link href={`/admin/users/${inspectedUser.id}/edit`}>
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Edit User & Scope (SH-07)</span>
                  </Link>
                </Button>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>

        {/* Password Reset Confirmation Dialog */}
        <Dialog
          open={Boolean(resetResult)}
          onOpenChange={(open) => !open && setResetResult(null)}
        >
          {resetResult && (
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Password Recovery Dispatched</DialogTitle>
                <DialogDescription>
                  Administrator-assisted password reset completed for{' '}
                  <strong>{resetResult.userName}</strong>.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-xl border border-border bg-card-subtle p-4 text-xs space-y-2">
                <div>
                  <span className="text-muted-foreground">
                    Temporary One-Time Recovery Code
                  </span>
                  <p className="mt-0.5 font-tabular text-base font-bold text-primary">
                    {resetResult.temporaryCode}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Dispatched To</span>
                  <p className="mt-0.5 font-tabular text-foreground">
                    {resetResult.dispatchedTo}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setResetResult(null)}>Done</Button>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </RequirePermission>
  );
}
