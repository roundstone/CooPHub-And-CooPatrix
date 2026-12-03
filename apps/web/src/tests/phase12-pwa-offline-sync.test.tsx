import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { OfflineSyncScreen } from '@/features/shared-admin';
import { useOfflineSyncStore } from '@/stores/use-offline-sync-store';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Phase 12 — Offline PWA Sync Queue & Conflict Resolution', () => {
  beforeEach(() => {
    useOfflineSyncStore.setState({
      isOnline: true,
      pendingQueueCount: 0,
      isSyncing: false,
      lastSyncedAt: new Date().toISOString(),
      conflicts: [
        {
          id: 'CNF-01',
          moduleLabel: 'Field Enumeration',
          recordRef: 'EN-KD-2026-089',
          localSummary: '196 Verified Members · Updated GPS coordinates offline',
          serverSummary: '194 Verified Members · Synced 2 hours ago',
          status: 'Pending Conflict',
        },
      ],
    });
  });

  it('simulates offline queueing and resolves sync conflicts', () => {
    render(<OfflineSyncScreen />);
    expect(
      screen.getByText(/Offline PWA Sync Queue & Conflict Resolution/i),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Simulate Offline/i }),
    );
    expect(screen.getByText('Offline Mode Active')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Keep Local Draft/i }),
    );
    expect(screen.getByText('Resolved (Keep Local)')).toBeInTheDocument();
  });
});
