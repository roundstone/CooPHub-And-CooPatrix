'use client';

import * as React from 'react';
import {
  AlertTriangle,
  FileSearch,
  FolderOpen,
  Lock,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { usePermissions } from '@/lib/permissions/use-permissions';
import type { PermissionKey } from '@/types';

/**
 * 1. LOADING STATE — Structured shimmer matching page geometry (Doc 1, Section 8)
 */
export function LoadingSkeletonState({
  rows = 5,
  showKpiCards = true,
}: {
  rows?: number;
  showKpiCards?: boolean;
}) {
  return (
    <div className="space-y-5" role="status" aria-label="Loading content">
      {showKpiCards && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-4 space-y-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-36" />
              <Skeleton className="h-3 w-20" />
            </Card>
          ))}
        </div>
      )}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-4 pb-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full" />
        ))}
      </Card>
    </div>
  );
}

/**
 * 2. EMPTY STATE — Shown when a collection has zero records yet (Doc 1, Section 8)
 */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center p-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-muted text-primary">
        {icon ?? <FolderOpen className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-4" size="sm">
          {actionLabel}
        </Button>
      )}
    </Card>
  );
}

/**
 * 3. NO-RESULTS STATE — Shown when active search/filters match zero records (Doc 1, Section 8)
 */
export function NoResultsState({
  searchQuery,
  onResetFilters,
}: {
  searchQuery?: string;
  onResetFilters?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card-subtle/60 p-9 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <FileSearch className="h-5 w-5" />
      </div>
      <h4 className="text-sm font-semibold text-foreground">
        No matching records found
      </h4>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        {searchQuery
          ? `No records matched "${searchQuery}" under your current filters.`
          : 'No records matched the selected filter parameters.'}
      </p>
      {onResetFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onResetFilters}
          className="mt-3.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset filters
        </Button>
      )}
    </div>
  );
}

/**
 * 4. ERROR WITH RETRY STATE — Shown when a query or action fails (Doc 1, Section 8)
 */
export function ErrorRetryState({
  title = 'Unable to load records',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/40 p-6">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[var(--status-danger-bg)] p-2 text-[var(--status-danger-fg)]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">{title}</h4>
            <p className="mt-0.5 text-xs text-muted-foreground">{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        )}
      </div>
    </Card>
  );
}

/**
 * 5. NO-ACCESS STATE — Shown when a link is opened without RBAC or geographic permission (SH-03, Section 8)
 */
function formatPrivilegeLabel(raw?: string): string {
  if (!raw) return '';
  const labels: Record<string, string> = {
    'enumeration.field_builder.manage': 'Questionnaire Schema Management',
    'admin.configs.manage': 'Statutory Thresholds & Configuration',
    'admin.users.manage': 'User Account Administration',
    'admin.roles.manage': 'Roles & Privilege Matrix',
  };
  return raw
    .split(' or ')
    .map((part) => {
      const trimmed = part.trim();
      if (labels[trimmed]) return labels[trimmed];
      return trimmed
        .split('.')
        .map((seg) =>
          seg
            .split('_')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' '),
        )
        .join(' › ');
    })
    .join(' or ');
}

export function NoAccessState({
  requiredRoleOrPermission,
  onSwitchPersona,
}: {
  requiredRoleOrPermission?: string;
  onSwitchPersona?: () => void;
}) {
  const { user } = usePermissions();
  const readablePrivilege = formatPrivilegeLabel(requiredRoleOrPermission);

  return (
    <Card className="flex flex-col items-center justify-center border-[var(--status-locked-border)] bg-card p-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-locked-bg)] text-[var(--status-locked-fg)]">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-foreground">
        Access Restricted for Current Role or Jurisdiction
      </h3>
      <p className="mt-1 max-w-lg text-sm text-muted-foreground">
        You are currently signed in as{' '}
        <span className="font-medium text-foreground">{user.roleLabel}</span>.
        {readablePrivilege
          ? ` This screen requires ${readablePrivilege} privileges.`
          : ' Your active role does not have permission to view this screen.'}
      </p>
      {onSwitchPersona && (
        <Button variant="outline" size="sm" onClick={onSwitchPersona} className="mt-4">
          Switch Active Role Persona
        </Button>
      )}
    </Card>
  );
}

/**
 * Declarative RBAC boundary wrapper for screens and sections.
 */
export function RequirePermission({
  permission,
  anyPermissions,
  children,
}: {
  permission?: PermissionKey;
  anyPermissions?: PermissionKey[];
  children: React.ReactNode;
}) {
  const { hasPermission, hasAnyPermission } = usePermissions();
  if (anyPermissions && anyPermissions.length > 0) {
    if (!hasAnyPermission(anyPermissions)) {
      return (
        <NoAccessState
          requiredRoleOrPermission={anyPermissions.join(' or ')}
        />
      );
    }
    return <>{children}</>;
  }
  if (!hasPermission(permission)) {
    return <NoAccessState requiredRoleOrPermission={permission} />;
  }
  return <>{children}</>;
}
