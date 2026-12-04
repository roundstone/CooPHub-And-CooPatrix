'use client';

/**
 * Screen ID: SH-09 | Audit trail | Spec Document 1, Section 7
 * Archetype C: Immutable Security Ledger with Entry Diff Inspector
 * Purpose: Show who did what and when, across the system (Section 7: full audit trail of who did what).
 */

import * as React from 'react';
import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowRight, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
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
} from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useAuditTrail } from '../hooks/use-identity-audit';
import type {
  AuditModuleCode,
  AuditTrailEntry,
} from '../types/identity-audit.types';
import { AdminSectionNav } from './admin-section-nav';

export function AuditTrailScreen() {
  const { data: entries = [], isLoading, isError, refetch } = useAuditTrail();

  const [moduleFilter, setModuleFilter] = React.useState<
    AuditModuleCode | 'ALL'
  >('ALL');
  const [userFilter, setUserFilter] = React.useState<string>('ALL');
  const [dateFrom, setDateFrom] = React.useState<string>('');
  const [selectedEntry, setSelectedEntry] =
    React.useState<AuditTrailEntry | null>(null);

  const distinctActors = React.useMemo(() => {
    const map = new Map<string, string>();
    entries.forEach((e) => map.set(e.actorName, e.actorRole));
    return Array.from(map.entries());
  }, [entries]);

  const filteredEntries = React.useMemo(() => {
    return entries.filter((entry) => {
      if (moduleFilter !== 'ALL' && entry.module !== moduleFilter) return false;
      if (userFilter !== 'ALL' && entry.actorName !== userFilter) return false;
      if (dateFrom && entry.timestamp < dateFrom) return false;
      return true;
    });
  }, [entries, moduleFilter, userFilter, dateFrom]);

  const columns = React.useMemo<ColumnDef<AuditTrailEntry, unknown>[]>(
    () => [
      {
        accessorKey: 'timestamp',
        header: 'When (UTC)',
        cell: ({ row }) => (
          <div>
            <p className="font-tabular text-xs font-semibold text-foreground">
              {formatDisplayDate(row.original.timestamp, 'dd MMM yyyy · HH:mm:ss')}
            </p>
            <span className="font-tabular text-[11px] text-muted-foreground">
              {row.original.id}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'actorName',
        header: 'Who (Operator & Role)',
        cell: ({ row }) => (
          <div>
            <p className="text-xs font-semibold text-foreground">
              {row.original.actorName}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {row.original.actorRole}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'actionSummary',
        header: 'What (Action & Module)',
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="text-xs font-medium text-foreground">
              {row.original.actionSummary}
            </p>
            <div className="flex items-center gap-2">
              <StatusBadge
                label={row.original.module.replace('_', ' ')}
                tone={row.original.severityTone}
              />
              <span className="font-tabular text-[11px] text-primary">
                {row.original.targetEntityRef}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'jurisdictionLabel',
        header: 'Where (Jurisdiction / IP)',
        cell: ({ row }) => (
          <div>
            <p className="text-xs text-foreground">
              {row.original.jurisdictionLabel}
            </p>
            <span className="font-tabular text-[11px] text-muted-foreground">
              IP: {row.original.ipAddress}
            </span>
          </div>
        ),
      },
      {
        id: 'inspect',
        header: 'Detail',
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setSelectedEntry(row.original)}
          >
            Inspect Diff
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <RequirePermission permission="admin.audit.view">
      <div className="space-y-6">
        <AdminSectionNav />

        <PageHeader
          screenId="SH-09"
          title="System-Wide Security & Activity Audit Trail"
          description="Immutable cryptographic ledger recording every approval, OTP authorisation, levy verification, escrow release, and record modification across CooPHuB and Coopatrix."
          statusLabel={`${entries.length} Logged Events`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/users">
                <Users className="h-4 w-4" />
                <span>Users Directory</span>
              </Link>
            </Button>
          }
        />

        <DataTable
          caption="System-Wide Immutable Audit Trail"
          columns={columns}
          data={filteredEntries}
          isLoading={isLoading}
          errorMessage={
            isError ? 'Failed to retrieve audit trail logs.' : undefined
          }
          onRetry={() => refetch()}
          searchPlaceholder="Search by event ID, operator, control number, or action..."
          filterToolbarSlot={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={userFilter}
                onValueChange={setUserFilter}
              >
                <SelectTrigger
                  className="h-9 w-[195px] text-xs"
                  aria-label="Filter by User"
                >
                  <SelectValue placeholder="All Operators" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Operators (Who)</SelectItem>
                  {distinctActors.map(([name, role]) => (
                    <SelectItem key={name} value={name}>
                      {name} ({role.split(' ')[0]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={moduleFilter}
                onValueChange={(v) =>
                  setModuleFilter(v as AuditModuleCode | 'ALL')
                }
              >
                <SelectTrigger
                  className="h-9 w-[180px] text-xs"
                  aria-label="Filter by Module"
                >
                  <SelectValue placeholder="All Modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Modules (What)</SelectItem>
                  <SelectItem value="USERS_RBAC">Users & RBAC</SelectItem>
                  <SelectItem value="ENUMERATION">Enumeration</SelectItem>
                  <SelectItem value="CERTIFICATION">Certification</SelectItem>
                  <SelectItem value="REGISTRATION">
                    Registration (CoopReg)
                  </SelectItem>
                  <SelectItem value="DEREGISTRATION">
                    Statutory De-Registration
                  </SelectItem>
                  <SelectItem value="COOPAY">CooPay Levies & Escrow</SelectItem>
                  <SelectItem value="SACCO">SACCO Loans & Teller</SelectItem>
                  <SelectItem value="FINANCE">Financial Management</SelectItem>
                </SelectContent>
              </Select>

              <DatePicker
                value={dateFrom}
                onChange={setDateFrom}
                placeholder="Filter from date"
                clearable
                aria-label="Filter from date"
                className="h-9 w-[165px]"
              />
            </div>
          }
        />

        {/* Entry Detail & Before/After Field Diff Modal */}
        <Dialog
          open={Boolean(selectedEntry)}
          onOpenChange={(open) => !open && setSelectedEntry(null)}
        >
          {selectedEntry && (
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <div className="flex items-center justify-between pe-6">
                  <span className="font-tabular text-xs font-semibold text-primary">
                    {selectedEntry.id}
                  </span>
                  <StatusBadge
                    label={selectedEntry.module.replace('_', ' ')}
                    tone={selectedEntry.severityTone}
                  />
                </div>
                <DialogTitle className="mt-1">
                  {selectedEntry.actionSummary}
                </DialogTitle>
                <DialogDescription>
                  Executed by <strong>{selectedEntry.actorName}</strong> (
                  {selectedEntry.actorRole}) on{' '}
                  {formatDisplayDate(
                    selectedEntry.timestamp,
                    'dd MMM yyyy · HH:mm:ss',
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card-subtle p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-muted-foreground">Target Record</span>
                  <p className="mt-0.5 font-semibold text-foreground">
                    {selectedEntry.targetEntityName} (
                    <span className="font-tabular text-primary">
                      {selectedEntry.targetEntityRef}
                    </span>
                    )
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">
                    Jurisdiction & Client IP
                  </span>
                  <p className="mt-0.5 font-tabular text-foreground">
                    {selectedEntry.jurisdictionLabel} · {selectedEntry.ipAddress}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Before / After State Mutation Diff
                </h4>
                <div className="divide-y divide-border rounded-xl border border-border">
                  {selectedEntry.changesDiff.map((diff) => (
                    <div
                      key={diff.field}
                      className="flex flex-col gap-1.5 p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="font-semibold text-foreground">
                        {diff.field}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 font-tabular">
                        <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground line-through">
                          {diff.previousValue}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="rounded bg-primary-muted px-2 py-0.5 font-semibold text-primary">
                          {diff.newValue}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setSelectedEntry(null)}
                >
                  Close Inspector
                </Button>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </RequirePermission>
  );
}
