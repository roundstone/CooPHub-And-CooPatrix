import { apiClient, isMockApiMode } from '@/lib/api/client';
import {
  INITIAL_AUDIT_TRAIL,
  INITIAL_MANAGED_USERS,
  INITIAL_ROLE_GROUPS,
} from '../mocks/identity-audit.mock';
import type {
  AuditTrailEntry,
  ManagedUserRecord,
  RoleGroupDefinition,
  UserFormValues,
} from '../types/identity-audit.types';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';
import {
  SEED_AREA_OFFICES,
  SEED_COOPERATIVE_BRANCHES,
  SEED_COUNTRIES,
  SEED_STATES_OR_REGIONS,
} from '@/stores/use-context-scope-store';
import type { PermissionKey, UserRoleCode } from '@/types';

let mockUsersStore: ManagedUserRecord[] = [...INITIAL_MANAGED_USERS];
let mockRolesStore: RoleGroupDefinition[] = [...INITIAL_ROLE_GROUPS];
let mockAuditStore: AuditTrailEntry[] = [...INITIAL_AUDIT_TRAIL];

export const identityAuditService = {
  /**
   * SH-06: List all managed users
   */
  async getUsers(): Promise<ManagedUserRecord[]> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<ManagedUserRecord[]>('/admin/users');
      return data;
    }
    await new Promise((r) => setTimeout(r, 90));
    return [...mockUsersStore];
  },

  /**
   * SH-06 / SH-07: Fetch single user by ID
   */
  async getUserById(id: string): Promise<ManagedUserRecord | undefined> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<ManagedUserRecord>(`/admin/users/${id}`);
      return data;
    }
    await new Promise((r) => setTimeout(r, 60));
    return mockUsersStore.find((u) => u.id === id);
  },

  /**
   * SH-07: Create or update user.
   * Per Specification Section 6.2 & SH-06/SH-07:
   * A new Branch Administrator (`BRANCH_ADMIN`) enters `PENDING_APPROVAL` for Maker-Checker review first.
   */
  async saveUser(params: {
    id?: string;
    values: UserFormValues;
    actorName: string;
    actorRole: string;
    actorEmail: string;
  }): Promise<ManagedUserRecord> {
    const { id, values, actorName, actorRole, actorEmail } = params;
    if (!isMockApiMode()) {
      const { data } = id
        ? await apiClient.put<ManagedUserRecord>(`/admin/users/${id}`, values)
        : await apiClient.post<ManagedUserRecord>('/admin/users', values);
      return data;
    }

    await new Promise((r) => setTimeout(r, 150));

    const roleCode = values.role as UserRoleCode;
    const roleMeta =
      DEMO_ROLE_PERSONAS[roleCode] ?? DEMO_ROLE_PERSONAS.COOPERATIVE_ADMIN;
    const countryObj =
      SEED_COUNTRIES.find((c) => c.id === values.countryId) ?? SEED_COUNTRIES[0];
    const stateObj = SEED_STATES_OR_REGIONS.find((s) => s.id === values.stateId);
    const lgaObj = SEED_AREA_OFFICES.find((l) => l.id === values.lgaId);
    const branchObj = SEED_COOPERATIVE_BRANCHES.find(
      (b) => b.id === values.branchId,
    );

    const requiresMakerChecker = roleCode === 'BRANCH_ADMIN';
    const nextStatus = requiresMakerChecker ? 'PENDING_APPROVAL' : 'ACTIVE';
    const nowIso = new Date().toISOString();

    const recordId = id ?? `usr-${Date.now()}`;
    const existing = mockUsersStore.find((u) => u.id === id);

    const savedUser: ManagedUserRecord = {
      id: recordId,
      staffOrOfficialCode: values.staffOrOfficialCode,
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      role: roleCode,
      roleLabel: roleMeta.roleLabel,
      platform: values.platform,
      status: existing?.status === 'ACTIVE' && !requiresMakerChecker ? 'ACTIVE' : nextStatus,
      countryId: countryObj.id,
      countryName: countryObj.name,
      stateId: stateObj?.id,
      stateName: stateObj?.name,
      lgaId: lgaObj?.id,
      lgaName: lgaObj?.name,
      cooperativeId: values.cooperativeId,
      cooperativeName:
        values.cooperativeId === 'COOP-NG-LA-0001'
          ? 'Unity Staff Multipurpose & SACCO Society Ltd'
          : values.cooperativeId
            ? 'Kano Savannah Livestock & AMCU Marketing Union'
            : undefined,
      branchId: branchObj?.id,
      branchName: branchObj?.name,
      createdBy: existing?.createdBy ?? actorName,
      createdAt: existing?.createdAt ?? nowIso,
      makerCheckerInfo: requiresMakerChecker
        ? {
            makerId: 'maker-current',
            makerName: actorName,
            submittedAt: nowIso,
            decisionNotes:
              values.makerNotes ||
              'Submitted for Maker-Checker Branch Administrator verification.',
          }
        : undefined,
      approvalTimeline: [
        ...(existing?.approvalTimeline ?? []),
        {
          id: `tl-${Date.now()}`,
          status: nextStatus,
          statusLabel: requiresMakerChecker
            ? 'Submitted for Maker-Checker Branch Admin Approval'
            : id
              ? 'Updated User Profile & Scope'
              : 'Created & Activated User Account',
          tone: requiresMakerChecker ? 'warning' : 'success',
          actorName,
          actorRole,
          timestamp: nowIso,
          comment: values.makerNotes,
        },
      ],
    };

    if (existing) {
      mockUsersStore = mockUsersStore.map((u) =>
        u.id === existing.id ? savedUser : u,
      );
    } else {
      mockUsersStore = [savedUser, ...mockUsersStore];
    }

    // Append immutable audit trail entry (SH-09)
    mockAuditStore = [
      {
        id: `AUD-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        timestamp: nowIso,
        actorId: 'usr-current',
        actorName,
        actorRole,
        actorEmail,
        actionSummary: requiresMakerChecker
          ? `Submitted Branch Administrator (${savedUser.fullName}) for Maker-Checker Approval`
          : `${existing ? 'Updated' : 'Created'} User Account: ${savedUser.fullName}`,
        module: 'USERS_RBAC',
        screenId: 'SH-07',
        platform: savedUser.platform,
        targetEntityRef: savedUser.staffOrOfficialCode,
        targetEntityName: savedUser.fullName,
        jurisdictionLabel: `${savedUser.countryName}${savedUser.stateName ? ` › ${savedUser.stateName}` : ''}`,
        ipAddress: '102.89.34.118',
        severityTone: requiresMakerChecker ? 'warning' : 'success',
        changesDiff: [
          {
            field: 'Role & Status',
            previousValue: existing ? `${existing.roleLabel} (${existing.status})` : '—',
            newValue: `${savedUser.roleLabel} (${savedUser.status})`,
          },
        ],
      },
      ...mockAuditStore,
    ];

    return savedUser;
  },

  /**
   * SH-06 / CS-06: Maker-Checker approval or rejection of a pending Branch Administrator
   */
  async decideMakerCheckerUser(params: {
    userId: string;
    decision: 'APPROVE' | 'REJECT';
    checkerName: string;
    checkerRole: string;
    checkerEmail: string;
    notes?: string;
  }): Promise<ManagedUserRecord[]> {
    const { userId, decision, checkerName, checkerRole, checkerEmail, notes } =
      params;
    const nowIso = new Date().toISOString();
    const nextStatus = decision === 'APPROVE' ? 'ACTIVE' : 'DEACTIVATED';

    mockUsersStore = mockUsersStore.map((u) => {
      if (u.id !== userId) return u;
      return {
        ...u,
        status: nextStatus,
        makerCheckerInfo: u.makerCheckerInfo
          ? {
              ...u.makerCheckerInfo,
              checkerName,
              checkedAt: nowIso,
              decisionNotes: notes ?? u.makerCheckerInfo.decisionNotes,
            }
          : undefined,
        approvalTimeline: [
          ...u.approvalTimeline,
          {
            id: `tl-${Date.now()}`,
            status: nextStatus,
            statusLabel:
              decision === 'APPROVE'
                ? 'Maker-Checker Approved — Branch Administrator Activated'
                : 'Maker-Checker Rejected',
            tone: decision === 'APPROVE' ? 'success' : 'danger',
            actorName: checkerName,
            actorRole: `${checkerRole} (Checker)`,
            timestamp: nowIso,
            comment: notes,
          },
        ],
      };
    });

    const target = mockUsersStore.find((u) => u.id === userId);
    if (target) {
      mockAuditStore = [
        {
          id: `AUD-2026-${Math.floor(10000 + Math.random() * 89999)}`,
          timestamp: nowIso,
          actorId: 'usr-checker',
          actorName: checkerName,
          actorRole: checkerRole,
          actorEmail: checkerEmail,
          actionSummary: `Maker-Checker ${decision === 'APPROVE' ? 'Approved & Activated' : 'Rejected'} Branch Administrator: ${target.fullName}`,
          module: 'USERS_RBAC',
          screenId: 'SH-06',
          platform: target.platform,
          targetEntityRef: target.staffOrOfficialCode,
          targetEntityName: target.fullName,
          jurisdictionLabel: target.cooperativeName ?? target.countryName,
          ipAddress: '102.89.34.118',
          severityTone: decision === 'APPROVE' ? 'success' : 'danger',
          changesDiff: [
            {
              field: 'Account Status',
              previousValue: 'PENDING_APPROVAL',
              newValue: nextStatus,
            },
          ],
        },
        ...mockAuditStore,
      ];
    }

    return [...mockUsersStore];
  },

  /**
   * SH-06: Administrator-triggered password reset for a user
   */
  async adminResetUserPassword(params: {
    userId: string;
    actorName: string;
    actorRole: string;
    actorEmail: string;
  }): Promise<{ temporaryCode: string; dispatchedTo: string }> {
    const { userId, actorName, actorRole, actorEmail } = params;
    await new Promise((r) => setTimeout(r, 120));
    const target = mockUsersStore.find((u) => u.id === userId);
    const tempCode = `TMP-${Math.floor(100000 + Math.random() * 899999)}`;

    if (target) {
      mockAuditStore = [
        {
          id: `AUD-2026-${Math.floor(10000 + Math.random() * 89999)}`,
          timestamp: new Date().toISOString(),
          actorId: 'usr-admin',
          actorName,
          actorRole,
          actorEmail,
          actionSummary: `Administrator Triggered Password Reset for ${target.fullName}`,
          module: 'USERS_RBAC',
          screenId: 'SH-06',
          platform: target.platform,
          targetEntityRef: target.staffOrOfficialCode,
          targetEntityName: target.fullName,
          jurisdictionLabel: target.countryName,
          ipAddress: '102.89.34.118',
          severityTone: 'info',
          changesDiff: [
            {
              field: 'Credential State',
              previousValue: 'Standard Password',
              newValue: `One-Time Recovery Dispatched (${target.email})`,
            },
          ],
        },
        ...mockAuditStore,
      ];
    }

    return {
      temporaryCode: tempCode,
      dispatchedTo: target ? `${target.email} & ${target.phone}` : 'User contact',
    };
  },

  /**
   * SH-08: List all roles & permission matrices
   */
  async getRolesAndGroups(): Promise<RoleGroupDefinition[]> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<RoleGroupDefinition[]>('/admin/roles');
      return data;
    }
    await new Promise((r) => setTimeout(r, 70));
    return [...mockRolesStore];
  },

  /**
   * SH-08: Update permissions for a role
   */
  async updateRolePermissions(params: {
    role: UserRoleCode;
    permissions: PermissionKey[];
    actorName: string;
    actorRole: string;
    actorEmail: string;
  }): Promise<RoleGroupDefinition[]> {
    const { role, permissions, actorName, actorRole, actorEmail } = params;
    mockRolesStore = mockRolesStore.map((r) =>
      r.role === role ? { ...r, permissions } : r,
    );

    mockAuditStore = [
      {
        id: `AUD-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        timestamp: new Date().toISOString(),
        actorId: 'usr-admin',
        actorName,
        actorRole,
        actorEmail,
        actionSummary: `Updated Privilege Matrix for Role: ${role}`,
        module: 'USERS_RBAC',
        screenId: 'SH-08',
        platform: 'coophub',
        targetEntityRef: role,
        targetEntityName: role,
        jurisdictionLabel: 'System-Wide RBAC',
        ipAddress: '102.89.34.118',
        severityTone: 'info',
        changesDiff: [
          {
            field: 'Granted Permission Count',
            previousValue: 'Previous capability set',
            newValue: `${permissions.length} active capabilities`,
          },
        ],
      },
      ...mockAuditStore,
    ];

    return [...mockRolesStore];
  },

  /**
   * SH-09: Fetch system-wide Audit Trail
   */
  async getAuditTrail(): Promise<AuditTrailEntry[]> {
    if (!isMockApiMode()) {
      const { data } = await apiClient.get<AuditTrailEntry[]>('/admin/audit-trail');
      return data;
    }
    await new Promise((r) => setTimeout(r, 80));
    return [...mockAuditStore];
  },
};
