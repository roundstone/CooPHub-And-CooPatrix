'use client';

/**
 * Screen ID: PWA-SYNC
 * Phase 12 — Offline PWA Queue Monitor & Sync Conflict Resolution UI
 */

import * as React from 'react';
import {
  CheckCircle2,
  CloudOff,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader, StatusBadge } from '@/components/shared';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { useOfflineSyncStore } from '@/stores/use-offline-sync-store';
import { toast } from 'sonner';

export function OfflineSyncScreen() {
  const {
    isOnline,
    pendingQueueCount,
    isSyncing,
    lastSyncedAt,
    conflicts,
    setOnlineStatus,
    setPendingQueueCount,
    resolveConflict,
    triggerManualSync,
  } = useOfflineSyncStore();

  const pendingConflicts = conflicts.filter(
    (c) => c.status === 'Pending Conflict',
  ).length;

  return (
    <div className="space-y-6" data-screen-id="PWA-SYNC">
      <PageHeader
        screenId="PWA-SYNC"
        title="Offline PWA Sync Queue & Conflict Resolution"
        description="Inspect locally queued field enumeration, teller, and POS records, simulate offline mode, and resolve sync conflicts cleanly."
        statusLabel={isOnline ? 'Online & Ready' : 'Offline Mode Active'}
        statusTone={isOnline ? 'success' : 'warning'}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                const next = !isOnline;
                setOnlineStatus(next);
                if (!next) setPendingQueueCount(pendingQueueCount + 2);
                toast.info(
                  next
                    ? 'Switched to Online mode.'
                    : 'Switched to Offline simulation mode (+2 queued drafts).',
                );
              }}
            >
              {isOnline ? (
                <>
                  <WifiOff className="me-1.5 h-4 w-4" />
                  Simulate Offline
                </>
              ) : (
                <>
                  <Wifi className="me-1.5 h-4 w-4" />
                  Go Online
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!isOnline || isSyncing}
              onClick={async () => {
                await triggerManualSync();
                toast.success('All offline drafts synchronized.');
              }}
            >
              <RefreshCw className="me-1.5 h-4 w-4" />
              {isSyncing ? 'Syncing...' : 'Sync Queue Now'}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
        <div className="rounded-2xl border border-border bg-card p-5">
          <span className="text-muted-foreground">Queued Offline Drafts</span>
          <p className="mt-1 font-mono text-2xl font-bold text-foreground">
            {pendingQueueCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <span className="text-muted-foreground">Pending Sync Conflicts</span>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700">
            {pendingConflicts}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <span className="text-muted-foreground">Last Successful Sync</span>
          <p className="mt-1 font-mono text-sm font-semibold text-foreground">
            {lastSyncedAt ? formatDisplayDate(lastSyncedAt) : 'Never'}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <CloudOff className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-foreground">
            Offline Sync Conflict Resolution Queue
          </h2>
        </div>
        <div className="space-y-3">
          {conflicts.map((conflict) => (
            <div
              key={conflict.id}
              className="flex flex-col gap-3 rounded-xl border border-border/70 bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-primary">
                    {conflict.recordRef}
                  </span>
                  <StatusBadge label={conflict.moduleLabel} tone="info" />
                  <StatusBadge
                    label={conflict.status}
                    tone={
                      conflict.status === 'Pending Conflict'
                        ? 'warning'
                        : 'success'
                    }
                  />
                </div>
                <p className="text-muted-foreground">
                  <strong>Local:</strong> {conflict.localSummary}
                </p>
                <p className="text-muted-foreground">
                  <strong>Server:</strong> {conflict.serverSummary}
                </p>
              </div>
              {conflict.status === 'Pending Conflict' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      resolveConflict(conflict.id, 'Resolved (Keep Local)');
                      toast.success('Resolved conflict keeping local draft.');
                    }}
                  >
                    <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                    Keep Local Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      resolveConflict(conflict.id, 'Resolved (Keep Server)');
                      toast.success('Resolved conflict accepting server copy.');
                    }}
                  >
                    Accept Server Record
                  </Button>
                </div>
              ) : (
                <span className="text-xs font-semibold text-emerald-700">
                  Resolved
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
