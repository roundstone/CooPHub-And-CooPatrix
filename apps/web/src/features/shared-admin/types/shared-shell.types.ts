import type {
  PlatformContext,
  SemanticStatusTone,
  UserRoleCode,
} from '@/types';

/**
 * Domain Contracts for SH-04 (Home Dashboard) and SH-05 (Notification Centre)
 */

export interface DashboardKpiTile {
  id: string;
  label: string;
  value: string;
  rawNumericValue: number;
  changeLabel: string;
  tone: SemanticStatusTone;
  targetHref: string;
  screenRef: string;
}

export interface DashboardCooperativeDistributionPoint {
  name: string;
  active: number;
  pending: number;
  inactive: number;
}

export interface DashboardDisbursementTrendPoint {
  period: string;
  disbursedMillions: number;
  repaidMillions: number;
}

export interface DashboardModuleShortcut {
  id: string;
  screenId: string;
  title: string;
  description: string;
  href: string;
  badgeText: string;
  platform: PlatformContext;
}

export interface HomeDashboardSummary {
  platform: PlatformContext;
  jurisdictionLabel: string;
  kpiTiles: DashboardKpiTile[];
  cooperativeDistribution: DashboardCooperativeDistributionPoint[];
  disbursementTrends: DashboardDisbursementTrendPoint[];
  shortcuts: DashboardModuleShortcut[];
  lastUpdatedIso: string;
}

export type NotificationCategory =
  | 'REGISTRATION'
  | 'ENUMERATION'
  | 'CERTIFICATION'
  | 'COOPAY'
  | 'ACCOUNT_SUBMISSION'
  | 'GOVERNANCE'
  | 'MAKER_CHECKER'
  | 'SACCO';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  platform: PlatformContext;
  createdAt: string;
  isRead: boolean;
  priorityTone: SemanticStatusTone;
  targetScreenId: string;
  targetHref: string;
  targetRecordRef: string;
  dispatchedChannels: Array<'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP'>;
  recipientRoles?: UserRoleCode[];
}
