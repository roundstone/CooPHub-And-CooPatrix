import { create } from 'zustand';

export interface OfflineSyncConflict {
  id: string;
  moduleLabel: string;
  recordRef: string;
  localSummary: string;
  serverSummary: string;
  status: 'Pending Conflict' | 'Resolved (Keep Local)' | 'Resolved (Keep Server)';
}

export interface OfflineSyncState {
  isOnline: boolean;
  pendingQueueCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  conflicts: OfflineSyncConflict[];
  setOnlineStatus: (isOnline: boolean) => void;
  setPendingQueueCount: (count: number) => void;
  resolveConflict: (
    id: string,
    resolution: 'Resolved (Keep Local)' | 'Resolved (Keep Server)',
  ) => void;
  triggerManualSync: () => Promise<void>;
}

const INITIAL_CONFLICTS: OfflineSyncConflict[] = [
  {
    id: 'CNF-01',
    moduleLabel: 'Field Enumeration',
    recordRef: 'EN-KD-2026-089',
    localSummary: '196 Verified Members · Updated GPS coordinates offline',
    serverSummary: '194 Verified Members · Synced 2 hours ago',
    status: 'Pending Conflict',
  },
];

export const useOfflineSyncStore = create<OfflineSyncState>((set, get) => ({
  isOnline: true,
  pendingQueueCount: 0,
  isSyncing: false,
  lastSyncedAt: new Date().toISOString(),
  conflicts: INITIAL_CONFLICTS,

  setOnlineStatus: (isOnline) => set({ isOnline }),
  setPendingQueueCount: (count) => set({ pendingQueueCount: count }),

  resolveConflict: (id, resolution) =>
    set((state) => ({
      conflicts: state.conflicts.map((c) =>
        c.id === id ? { ...c, status: resolution } : c,
      ),
    })),

  triggerManualSync: async () => {
    if (get().isSyncing) return;
    set({ isSyncing: true });
    await new Promise((resolve) => setTimeout(resolve, 450));
    set({
      isSyncing: false,
      pendingQueueCount: 0,
      lastSyncedAt: new Date().toISOString(),
    });
  },
}));
