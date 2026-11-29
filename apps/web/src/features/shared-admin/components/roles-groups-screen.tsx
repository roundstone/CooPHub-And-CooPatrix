'use client';

/**
 * Screen ID: SH-08 | Roles and groups | Spec Document 1, Section 7
 * Archetype D: Master-Detail Interactive RBAC Capability Matrix
 * Purpose: Show and manage the privileges of each user or group across CooPHuB and Coopatrix (Section 7).
 */

import * as React from 'react';
import Link from 'next/link';
import { Lock, Save, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  ErrorRetryState,
  LoadingSkeletonState,
  PageHeader,
  RequirePermission,
  StatusBadge,
} from '@/components/shared';
import type { PermissionKey, UserRoleCode } from '@/types';
import {
  useRolesAndGroups,
  useUpdateRolePermissionsMutation,
} from '../hooks/use-identity-audit';
import { AdminSectionNav } from './admin-section-nav';

interface PermissionGroupCatalog {
  groupTitle: string;
  platformTag: string;
  items: Array<{
    key: PermissionKey;
    label: string;
    description: string;
  }>;
}

const PERMISSION_CATALOG: PermissionGroupCatalog[] = [
  {
    groupTitle: 'Shared Administration, Countries, Geographies & Audit',
    platformTag: 'SH-06..18',
    items: [
      {
        key: 'admin.users.manage',
        label: 'Manage Users & Password Recovery',
        description: 'Provision users, reset credentials, and inspect Maker-Checker queues.',
      },
      {
        key: 'admin.roles.manage',
        label: 'Manage Role Privilege Matrix',
        description: 'Configure granular capabilities across system roles.',
      },
      {
        key: 'admin.audit.view',
        label: 'Inspect Immutable Audit Trail',
        description: 'View full security log of who did what and when across modules.',
      },
      {
        key: 'admin.countries.manage',
        label: 'Configure Countries & Currencies',
        description: 'Maintain ICA Africa member countries, currencies, and address labels.',
      },
      {
        key: 'admin.geographies.manage',
        label: 'Maintain Regions/States, LGAs & Area Offices',
        description: 'Manage registration units and assign CAO & Apex LGA officers.',
      },
      {
        key: 'admin.banks.manage',
        label: 'Manage Country Bank Directory',
        description: 'Add or update receiving and disbursement banks.',
      },
      {
        key: 'admin.configs.manage',
        label: 'Set Configurable Statutory Thresholds',
        description: 'Configure minimum founding members, meetings, fees, and supervision periods.',
      },
      {
        key: 'admin.languages.manage',
        label: 'Manage Languages & Approve Translations',
        description: 'Edit and approve translations across the 7 launch languages.',
      },
      {
        key: 'reports.build',
        label: 'Run & Build Multi-Parameter Reports',
        description: 'Query historical, current, and projected datasets in the Report Builder.',
      },
      {
        key: 'reports.export',
        label: 'Export Official Reports (PDF, Excel, Word, CSV)',
        description: 'Trigger multi-format report downloads.',
      },
    ],
  },
  {
    groupTitle: 'CooPHuB: Enumeration, Certification & Registration (CoopReg)',
    platformTag: 'EN / CE / RG',
    items: [
      {
        key: 'enumeration.view',
        label: 'Browse Electronic Cooperative Register',
        description: 'View working 1st database and verified 2nd database within jurisdiction.',
      },
      {
        key: 'enumeration.entry',
        label: 'Submit & Import Enumeration Records',
        description: 'Enter questionnaires and run the 5-step Excel/CSV import wizard.',
      },
      {
        key: 'enumeration.ocr.review',
        label: 'Side-by-Side OCR & Duplicate Resolution',
        description: 'Process 4-channel intake, log follow-up calls, and resolve duplicate flags.',
      },
      {
        key: 'enumeration.field_builder.manage',
        label: 'Dynamic Questionnaire Field Builder',
        description: 'Add custom questionnaire fields per country or state without code changes.',
      },
      {
        key: 'enumeration.database.freeze',
        label: 'Freeze First Electronic Database (Read-Only)',
        description: 'Lock the 1st register once superseded by the verified 2nd database.',
      },
      {
        key: 'certification.issue',
        label: 'Issue & Revalidate Unique Certificates',
        description: 'Issue serial & control-numbered certificates individually, in batch, or bulk.',
      },
      {
        key: 'registration.review.cao',
        label: 'CAO First-Tier Application Review (LGA Area Office)',
        description: 'Assess CoopReg applications at the local Area Office level.',
      },
      {
        key: 'registration.review.director',
        label: 'State/Federal Director Final Registration Approval',
        description: 'Grant final registration approval and promote to verified register.',
      },
      {
        key: 'deregistration.authorise_otp',
        label: 'Statutory De-Registration & Phone OTP Authorisation',
        description: 'Nullify certificates for proven gross misconduct under the Cooperative Act.',
      },
    ],
  },
  {
    groupTitle: 'CooPHuB: CooPay, Annual Accounts & Governance',
    platformTag: 'CP / AS / GV',
    items: [
      {
        key: 'coopay.levies.configure',
        label: 'Configure Prescribed Levy Types & State Fees',
        description: 'Publish official fee schedules and manage receiving bank accounts.',
      },
      {
        key: 'coopay.payments.verify',
        label: 'Verify External Bank Payment Evidence',
        description: 'Review uploaded bank deposit slips against prescribed levies.',
      },
      {
        key: 'coopay.disbursements.manage',
        label: 'Create & Track Government/Donor Disbursements',
        description: 'Set up grants/loans, rating eligibility, phased payouts, and A2 biodata.',
      },
      {
        key: 'coopay.escrow.release',
        label: 'Release Escrow Fund Tranches',
        description: 'Authorise phased escrow releases to primary, union, and league cooperatives.',
      },
      {
        key: 'accounts.review',
        label: 'Review Audited Annual Accounts & Grant AGM Clearance',
        description: 'Approve submitted annual accounts within turnaround time (TAT).',
      },
      {
        key: 'governance.broadcast',
        label: 'Broadcast Governance Policies & Monitor Infractions',
        description: 'Publish Cooperative Act policies and track weekly due-date ageing.',
      },
    ],
  },
  {
    groupTitle: 'Coopatrix ERP: Setup, Membership, SACCO, Finance, HR & Sectors',
    platformTag: 'CS / MB / SC / FM / HR / NF',
    items: [
      {
        key: 'coopatrix.setup.manage',
        label: 'Configure Cooperative Type, Branches & Units',
        description: 'Profile cooperative hierarchy, branches, and countable/uncountable units.',
      },
      {
        key: 'coopatrix.branches.checker',
        label: 'Maker-Checker Branch Administrator Approval',
        description: 'Act as Checker to approve or reject new Branch Administrators.',
      },
      {
        key: 'membership.manage',
        label: 'Manage Members Register, Digital Passbooks & Exits',
        description: 'Onboard members, issue sequential numbers, and compute exit/nominee settlements.',
      },
      {
        key: 'sacco.teller.post',
        label: 'SACCO Front-Office Teller Posting & Reconciliation',
        description: 'Post deposits/withdrawals (with 1:1 loan ratio guard) and reconcile passbooks.',
      },
      {
        key: 'sacco.loans.committee',
        label: 'Credit Committee Ordinary Loan Decisions',
        description: 'Assess eligibility and decide ordinary and community-based SACCO loans.',
      },
      {
        key: 'sacco.loans.manager',
        label: 'SACCO Manager Emergency Loan & EFT Authorisation',
        description: 'Approve quick/emergency loans and authorise EFT disbursements.',
      },
      {
        key: 'finance.manage',
        label: 'Financial Management & 7-Dimension IFRS GL',
        description: 'Manage Chart of Accounts, Fixed Assets, Procurement, Stores GRN, AP/AR, and Budgets.',
      },
      {
        key: 'hr.manage',
        label: 'HR Records & 15 HR Process Workbenches',
        description: 'Maintain 10-section employee master files and HR workflows.',
      },
      {
        key: 'payroll.run',
        label: 'Run Monthly Payroll, Payslips & Statutory Deductions',
        description: 'Execute monthly payroll runs, staff loan deductions, and payslip generation.',
      },
      {
        key: 'non_financial.manage',
        label: 'Non-Financial Sector Operations (Livestock, Dairy, POS, Consultancy)',
        description: 'Operate AMCU/Meat Commission LPFs, dairy collection, supermarket POS, and produce sales.',
      },
    ],
  },
];

export function RolesGroupsScreen() {
  const { data: roles = [], isLoading, isError, refetch } = useRolesAndGroups();
  const updatePermissionsMutation = useUpdateRolePermissionsMutation();

  const [selectedRoleCode, setSelectedRoleCode] =
    React.useState<UserRoleCode>('STATE_DIRECTOR');
  const [draftPermissions, setDraftPermissions] = React.useState<
    PermissionKey[]
  >([]);

  const selectedRole = React.useMemo(
    () =>
      roles.find((r) => r.role === selectedRoleCode) ?? roles[0],
    [roles, selectedRoleCode],
  );

  React.useEffect(() => {
    if (selectedRole) {
      setDraftPermissions(selectedRole.permissions);
    }
  }, [selectedRole]);

  const handleTogglePermission = (perm: PermissionKey) => {
    if (selectedRole?.isSystemProtected) return;
    setDraftPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const handleSaveMatrix = async () => {
    if (!selectedRole) return;
    await updatePermissionsMutation.mutateAsync({
      role: selectedRole.role,
      permissions: draftPermissions,
    });
    toast.success(`Saved privilege matrix for ${selectedRole.label}`, {
      description: `${draftPermissions.length} active capabilities granted and logged to Audit Trail (SH-09).`,
    });
  };

  if (isLoading) {
    return <LoadingSkeletonState rows={6} showKpiCards={false} />;
  }

  if (isError || !selectedRole) {
    return (
      <ErrorRetryState
        message="Could not load RBAC roles and permission matrix."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <RequirePermission permission="admin.roles.manage">
      <div className="space-y-6">
        <AdminSectionNav />

        <PageHeader
          screenId="SH-08"
          title="Roles, Groups & Privilege Matrix"
          description="Inspect and manage the module capabilities and geographic jurisdiction rules for all 17 CooPHuB and Coopatrix roles."
          statusLabel={`${roles.length} Configured Roles`}
          statusTone="info"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/users">
                <Users className="h-4 w-4" />
                <span>Manage Users</span>
              </Link>
            </Button>
          }
        />

        {/* Master-Detail Split Workbench (4 cols Role Selector Rail + 8 cols Capability Matrix) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail: Role Directory */}
          <div className="rounded-2xl border border-border bg-card shadow-2xs lg:col-span-4 overflow-hidden">
            <div className="border-b border-border bg-card-subtle/50 px-4 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Role Directory
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Select a Role or Group ({roles.length})
              </h2>
            </div>

            <div className="max-h-[680px] overflow-y-auto divide-y divide-border">
              {roles.map((roleItem) => {
                const isSelected = roleItem.role === selectedRole.role;
                return (
                  <button
                    key={roleItem.role}
                    type="button"
                    onClick={() => setSelectedRoleCode(roleItem.role)}
                    className={`w-full p-4 text-start transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary-muted/35 font-semibold'
                        : 'hover:bg-card-subtle/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {roleItem.label}
                      </span>
                      <span className="font-tabular text-[11px] text-primary">
                        {roleItem.permissions.length} perms
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{roleItem.hierarchyScopeLabel}</span>
                      <span className="font-tabular">
                        {roleItem.activeUserCount} users
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detail: Capability Matrix for Selected Role */}
          <div className="rounded-2xl border border-border bg-card shadow-2xs lg:col-span-8 flex flex-col justify-between">
            <div className="border-b border-border p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
                    {selectedRole.hierarchyScopeLabel}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold tracking-tight text-foreground">
                    {selectedRole.label}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {selectedRole.isSystemProtected ? (
                    <StatusBadge
                      label="Root System Protected"
                      tone="locked"
                    />
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSaveMatrix}
                      disabled={updatePermissionsMutation.isPending}
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Privilege Matrix</span>
                    </Button>
                  )}
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {selectedRole.description}
              </p>

              {selectedRole.isSystemProtected && (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-card-subtle px-3 py-2 text-xs text-muted-foreground">
                  <Lock className="h-3.5 w-3.5 text-primary" />
                  <span>
                    The Africoopers Super Administrator role holds all continental capabilities and cannot be restricted.
                  </span>
                </div>
              )}
            </div>

            {/* Grouped Capability Switches */}
            <div className="divide-y divide-border p-6 space-y-6">
              {PERMISSION_CATALOG.map((group) => (
                <div key={group.groupTitle} className="pt-6 first:pt-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.07em] text-muted-foreground">
                      {group.groupTitle}
                    </h3>
                    <span className="font-tabular text-[11px] text-muted-foreground">
                      {group.platformTag}
                    </span>
                  </div>

                  <div className="divide-y divide-border rounded-xl border border-border bg-card-subtle/25">
                    {group.items.map((perm) => {
                      const isChecked = draftPermissions.includes(perm.key);
                      return (
                        <div
                          key={perm.key}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground">
                                {perm.label}
                              </span>
                              <code className="rounded bg-muted px-1.5 py-0.5 font-tabular text-[10px] text-muted-foreground">
                                {perm.key}
                              </code>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {perm.description}
                            </p>
                          </div>

                          <Switch
                            checked={isChecked}
                            disabled={selectedRole.isSystemProtected}
                            onCheckedChange={() =>
                              handleTogglePermission(perm.key)
                            }
                            aria-label={`Toggle ${perm.label}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </RequirePermission>
  );
}
