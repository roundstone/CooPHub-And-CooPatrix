import Dexie, { type EntityTable } from 'dexie';
import type { DynamicQuestionnaireField, SupportedLanguageCode } from '@/types';

export interface OfflineFormDraftRecord {
  id: string; // e.g., "EN-04:coop-draft-1" or "RG-04:app-102:step-3"
  screenId: string;
  modulePrefix: string;
  title: string;
  payload: Record<string, unknown>;
  updatedAt: string;
}

export interface OfflineSyncQueueItem {
  id?: number;
  mutationKey: string; // e.g., "sacco.teller.postTransaction" or "enumeration.submitQuestionnaire"
  screenId: string;
  description: string;
  payload: Record<string, unknown>;
  status: 'PENDING' | 'SYNCING' | 'FAILED';
  errorMessage?: string;
  createdAt: string;
}

export interface TranslationOverrideRecord {
  id: string; // "${lang}:${key}"
  language: SupportedLanguageCode;
  translationKey: string;
  translatedText: string;
  status: 'DRAFT' | 'APPROVED';
  updatedBy: string;
  updatedAt: string;
}

export class AfricoopersOfflineDB extends Dexie {
  offlineDrafts!: EntityTable<OfflineFormDraftRecord, 'id'>;
  syncQueue!: EntityTable<OfflineSyncQueueItem, 'id'>;
  customFields!: EntityTable<DynamicQuestionnaireField, 'id'>;
  translationOverrides!: EntityTable<TranslationOverrideRecord, 'id'>;

  constructor() {
    super('AfricoopersPlatformDB');
    this.version(1).stores({
      offlineDrafts: 'id, screenId, modulePrefix, updatedAt',
      syncQueue: '++id, mutationKey, screenId, status, createdAt',
      customFields: 'id, countryId, stateId, position',
      translationOverrides: 'id, language, translationKey, status',
    });
  }
}

export const offlineDb = new AfricoopersOfflineDB();

/**
 * Helper to save or update a form draft in IndexedDB for offline resilience.
 */
export async function saveOfflineDraft(
  draft: Omit<OfflineFormDraftRecord, 'updatedAt'>,
): Promise<void> {
  await offlineDb.offlineDrafts.put({
    ...draft,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Helper to enqueue a transaction or submission when offline.
 */
export async function enqueueOfflineMutation(
  item: Omit<OfflineSyncQueueItem, 'id' | 'status' | 'createdAt'>,
): Promise<number | undefined> {
  return offlineDb.syncQueue.add({
    ...item,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  });
}
