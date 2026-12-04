/**
 * Universal API, Workflow Status History, Duplicate Detection & UI State Contracts
 * Spec Ref: Document 1, Section 8 (Behaviours applied to every screen)
 */

export type StandardScreenUiState =
  | 'loading'
  | 'empty'
  | 'no-results'
  | 'error'
  | 'no-access'
  | 'ready';

export type SemanticStatusTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'locked'
  | 'offline';

export interface WorkflowTimelineEntry {
  id: string;
  status: string;
  statusLabel: string;
  tone: SemanticStatusTone;
  actorName: string;
  actorRole: string;
  timestamp: string;
  comment?: string;
}

export interface DuplicateMatchCandidate {
  recordId: string;
  recordNumber: string; // Registration number, Control number, or Membership number
  primaryName: string;
  matchedFields: Array<{
    fieldLabel: string;
    incomingValue: string;
    existingValue: string;
    similarityPercent: number;
  }>;
  locationLabel: string;
  statusLabel: string;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type SupportedLanguageCode =
  | 'en'
  | 'fr'
  | 'sw'
  | 'ar'
  | 'ha'
  | 'yo'
  | 'ig'
  | 'st'
  | 'tn'
  | 'ak'
  | 'rw';

export interface LanguageMetadata {
  code: SupportedLanguageCode;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  isDefault?: boolean;
}
