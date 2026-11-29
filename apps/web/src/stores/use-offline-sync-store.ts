import { create } from 'zustand';

export interface OfflineSyncState {
  isOnline: boolean;
  pendingQueueCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  setOnlineStatus: (isOnline: boolean) => void;
  setPendingQueueCount: (count: number) => void;
  triggerManualSync: () => Promise<void>;
}

export const useOfflineSyncStore = create<OfflineSyncState>((set, get) => ({
  isOnline: true,
  pendingQueueCount: 0,
  isSyncing: false,
  lastSyncedAt: new Date().toISOString(),

  setOnlineStatus: (isOnline) => set({ isOnline }),
  setPendingQueueCount: (count) => set({ pendingQueueCount: count }),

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
