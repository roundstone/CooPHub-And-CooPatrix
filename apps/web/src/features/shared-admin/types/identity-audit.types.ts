import { z } from 'zod';
import type {
  PermissionKey,
  PlatformContext,
  SemanticStatusTone,
  UserRoleCode,
  WorkflowTimelineEntry,
} from '@/types';

/**
 * Domain Types & Zod Schemas for Chunk 1.2:
 * - SH-06 Users
 * - SH-07 User form
 * - SH-08 Roles and groups
 * - SH-09 Audit trail
 */

export type ManagedUserStatus =
  | 'ACTIVE'
  | 'PENDING_APPROVAL' // Branch Administrator awaiting Maker-Checker approval
  | 'SUSPENDED'
  | 'DEACTIVATED';

export interface ManagedUserRecord extends Record<string, unknown> {
  id: string;
  staffOrOfficialCode: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRoleCode;
  roleLabel: string;
  platform: PlatformContext;
  status: ManagedUserStatus;
  countryId: string;
  countryName: string;
  stateId?: string;
  stateName?: string;
  lgaId?: string;
  lgaName?: string;
  cooperativeId?: string;
  cooperativeName?: string;
  branchId?: string;
  branchName?: string;
  createdBy: string;
  createdAt: string;
  lastSignInAt?: string;
  makerCheckerInfo?: {
    makerId: string;
    makerName: string;
    submittedAt: string;
    checkerName?: string;
    checkedAt?: string;
    decisionNotes?: string;
  };
  approvalTimeline: WorkflowTimelineEntry[];
}

export const userFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Enter the user’s full official name (minimum 3 characters)'),
  email: z
    .string()
    .trim()
    .email('Enter a valid official email address'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid mobile phone number with country code'),
  staffOrOfficialCode: z
    .string()
    .trim()
    .min(2, 'Enter a valid staff, regulator, or officer reference ID'),
  role: z.string().min(2, 'Select a role for this user'),
  platform: z.enum(['coophub', 'coopatrix']),
  countryId: z.string().min(2, 'Select a country jurisdiction'),
  stateId: z.string().optional(),
  lgaId: z.string().optional(),
  cooperativeId: z.string().optional(),
  branchId: z.string().optional(),
  makerNotes: z.string().optional(),
});

export type UserFormValues = z.infer<typeof userFormSchema>;

export interface RoleGroupDefinition {
  role: UserRoleCode;
  label: string;
  platform: PlatformContext | 'both';
  hierarchyScopeLabel: string;
  description: string;
  activeUserCount: number;
  isSystemProtected: boolean;
  permissions: PermissionKey[];
}

export type AuditModuleCode =
  | 'AUTH'
  | 'USERS_RBAC'
  | 'ENUMERATION'
  | 'CERTIFICATION'
  | 'REGISTRATION'
  | 'DEREGISTRATION'
  | 'COOPAY'
  | 'ACCOUNT_SUBMISSION'
  | 'GOVERNANCE'
  | 'COOPATRIX_SETUP'
  | 'MEMBERSHIP'
  | 'SACCO'
  | 'FINANCE'
  | 'HR_PAYROLL'
  | 'NON_FINANCIAL';

export interface AuditTrailEntry extends Record<string, unknown> {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  actorEmail: string;
  actionSummary: string;
  module: AuditModuleCode;
  screenId: string;
  platform: PlatformContext;
  targetEntityRef: string;
  targetEntityName: string;
  jurisdictionLabel: string;
  ipAddress: string;
  severityTone: SemanticStatusTone;
  changesDiff: Array<{
    field: string;
    previousValue: string;
    newValue: string;
  }>;
}
