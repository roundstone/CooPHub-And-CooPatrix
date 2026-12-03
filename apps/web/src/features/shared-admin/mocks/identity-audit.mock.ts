import type {
  AuditTrailEntry,
  ManagedUserRecord,
  RoleGroupDefinition,
} from '../types/identity-audit.types';
import { DEMO_ROLE_PERSONAS } from '@/stores/use-auth-store';

/**
 * Deterministic Seed Data for SH-06 (Users), SH-08 (Roles & Groups), and SH-09 (Audit Trail)
 */

export const INITIAL_MANAGED_USERS: ManagedUserRecord[] = [
  {
    id: 'usr-super-01',
    staffOrOfficialCode: 'AFC-SUP-001',
    fullName: 'Dr. Opeoluwa Adeyemi',
    email: 'superadmin@africoopers.org',
    phone: '+234 803 000 0001',
    role: 'SUPER_ADMIN',
    roleLabel: 'Super Administrator (Africoopers)',
    platform: 'coophub',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria (All 34 ICA Africa Countries)',
    createdBy: 'System Bootstrap',
    createdAt: '2026-01-10T08:00:00Z',
    lastSignInAt: '2026-11-28T05:30:00Z',
    approvalTimeline: [
      {
        id: 'utl-1',
        status: 'ACTIVE',
        statusLabel: 'Provisioned Continental Super Admin Account',
        tone: 'success',
        actorName: 'Africoopers Root Security',
        actorRole: 'Platform Owner',
        timestamp: '2026-01-10T08:00:00Z',
      },
    ],
  },
  {
    id: 'usr-nat-01',
    staffOrOfficialCode: 'FMAFS-FDC-002',
    fullName: 'Alhaji Ibrahim Danjuma',
    email: 'fed.director@coophub.gov.ng',
    phone: '+234 803 100 0002',
    role: 'NATIONAL_REGULATOR',
    roleLabel: 'Federal Director / National Registrar',
    platform: 'coophub',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-FED',
    stateName: 'Federal Department of Cooperatives (Abuja)',
    createdBy: 'Dr. Opeoluwa Adeyemi',
    createdAt: '2026-03-14T10:15:00Z',
    lastSignInAt: '2026-11-27T17:40:00Z',
    approvalTimeline: [
      {
        id: 'utl-2',
        status: 'ACTIVE',
        statusLabel: 'Activated National Regulator Account',
        tone: 'success',
        actorName: 'Dr. Opeoluwa Adeyemi',
        actorRole: 'Super Administrator',
        timestamp: '2026-03-14T10:15:00Z',
      },
    ],
  },
  {
    id: 'usr-state-01',
    staffOrOfficialCode: 'LASG-DIR-014',
    fullName: 'Mrs. Folake Balogun',
    email: 'director.lagos@coophub.gov.ng',
    phone: '+234 802 222 0101',
    role: 'STATE_DIRECTOR',
    roleLabel: 'State Director of Cooperatives',
    platform: 'coophub',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    createdBy: 'Alhaji Ibrahim Danjuma',
    createdAt: '2026-04-02T09:00:00Z',
    lastSignInAt: '2026-11-28T04:12:00Z',
    approvalTimeline: [
      {
        id: 'utl-3',
        status: 'ACTIVE',
        statusLabel: 'Assigned State Director Jurisdiction (Lagos State)',
        tone: 'success',
        actorName: 'Alhaji Ibrahim Danjuma',
        actorRole: 'Federal Director of Cooperatives',
        timestamp: '2026-04-02T09:00:00Z',
      },
    ],
  },
  {
    id: 'usr-cao-01',
    staffOrOfficialCode: 'LASG-CAO-IKJ',
    fullName: 'Mr. Segun Adebayo',
    email: 'cao.ikeja@coophub.gov.ng',
    phone: '+234 805 333 0202',
    role: 'LOCAL_CAO',
    roleLabel: 'Cooperative Area Officer (CAO)',
    platform: 'coophub',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    lgaId: 'NG-LA-IKEJA',
    lgaName: 'Ikeja LGA (Alausa Area Office)',
    createdBy: 'Mrs. Folake Balogun',
    createdAt: '2026-05-19T11:30:00Z',
    lastSignInAt: '2026-11-28T03:05:00Z',
    approvalTimeline: [
      {
        id: 'utl-4',
        status: 'ACTIVE',
        statusLabel: 'Assigned CAO to Ikeja Area Office',
        tone: 'success',
        actorName: 'Mrs. Folake Balogun',
        actorRole: 'State Director of Cooperatives',
        timestamp: '2026-05-19T11:30:00Z',
      },
    ],
  },
  {
    id: 'usr-clerk-01',
    staffOrOfficialCode: 'LASG-CLK-088',
    fullName: 'Chinedu Eze',
    email: 'clerk.eze@coophub.gov.ng',
    phone: '+234 806 444 0303',
    role: 'DATA_CLERK',
    roleLabel: 'Enumeration Data Clerk',
    platform: 'coophub',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    createdBy: 'Mrs. Folake Balogun',
    createdAt: '2026-06-01T08:45:00Z',
    lastSignInAt: '2026-11-27T19:10:00Z',
    approvalTimeline: [
      {
        id: 'utl-5',
        status: 'ACTIVE',
        statusLabel: 'Authorized for 4-Channel Enumeration & OCR Intake',
        tone: 'success',
        actorName: 'Mrs. Folake Balogun',
        actorRole: 'State Director of Cooperatives',
        timestamp: '2026-06-01T08:45:00Z',
      },
    ],
  },
  {
    id: 'usr-coopadmin-01',
    staffOrOfficialCode: 'UNITY-ADM-001',
    fullName: 'Engr. Babatunde Dosunmu',
    email: 'admin@unitycoop.ng',
    phone: '+234 803 777 0505',
    role: 'COOPERATIVE_ADMIN',
    roleLabel: 'Cooperative Administrator & Trustee',
    platform: 'coopatrix',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    lgaId: 'NG-LA-IKEJA',
    lgaName: 'Ikeja LGA',
    cooperativeId: 'COOP-NG-LA-0001',
    cooperativeName: 'Unity Staff Multipurpose & SACCO Society Ltd',
    branchId: 'BR-HO-01',
    branchName: 'Head Office',
    createdBy: 'Dr. Opeoluwa Adeyemi',
    createdAt: '2026-04-15T12:00:00Z',
    lastSignInAt: '2026-11-28T05:10:00Z',
    approvalTimeline: [
      {
        id: 'utl-6',
        status: 'ACTIVE',
        statusLabel: 'Provisioned Cooperative Administrator',
        tone: 'success',
        actorName: 'Dr. Opeoluwa Adeyemi',
        actorRole: 'Super Administrator',
        timestamp: '2026-04-15T12:00:00Z',
      },
    ],
  },
  {
    id: 'usr-branch-pending-01',
    staffOrOfficialCode: 'UNITY-BR-LEK',
    fullName: 'Mr. Adewale Ogunbiyi',
    email: 'lekki.admin@unitycoop.ng',
    phone: '+234 803 777 0588',
    role: 'BRANCH_ADMIN',
    roleLabel: 'Branch Administrator',
    platform: 'coopatrix',
    status: 'PENDING_APPROVAL',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    cooperativeId: 'COOP-NG-LA-0001',
    cooperativeName: 'Unity Staff Multipurpose & SACCO Society Ltd',
    branchId: 'BR-LEK-03',
    branchName: 'Lekki Agro & Mart Branch',
    createdBy: 'Engr. Babatunde Dosunmu',
    createdAt: '2026-11-27T14:10:00Z',
    makerCheckerInfo: {
      makerId: 'usr-coopadmin-01',
      makerName: 'Engr. Babatunde Dosunmu',
      submittedAt: '2026-11-27T14:10:00Z',
      decisionNotes:
        'Nominated as Branch Administrator for the newly created Lekki Agro & Mart Branch. Requires second-administrator verification.',
    },
    approvalTimeline: [
      {
        id: 'utl-7',
        status: 'PENDING_APPROVAL',
        statusLabel: 'Submitted for Branch Administrator Approval',
        tone: 'warning',
        actorName: 'Engr. Babatunde Dosunmu',
        actorRole: 'Cooperative Administrator (Maker)',
        timestamp: '2026-11-27T14:10:00Z',
        comment:
          'Awaiting second administrator or Super Admin verification before login access is activated.',
      },
    ],
  },
  {
    id: 'usr-branch-pending-02',
    staffOrOfficialCode: 'AMCU-BR-KANO',
    fullName: 'Mallam SaniDanladi',
    email: 'kano.union@amcu.coop.ng',
    phone: '+234 803 444 9120',
    role: 'BRANCH_ADMIN',
    roleLabel: 'Branch Administrator (Union Member Primary)',
    platform: 'coopatrix',
    status: 'PENDING_APPROVAL',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-KN',
    stateName: 'Kano State',
    cooperativeId: 'COOP-NG-KN-0891',
    cooperativeName: 'Kano Savannah Livestock & AMCU Marketing Union',
    branchId: 'BR-KN-04',
    branchName: 'Dambatta Cattle Collection Branch',
    createdBy: 'Engr. Babatunde Dosunmu',
    createdAt: '2026-11-28T01:20:00Z',
    makerCheckerInfo: {
      makerId: 'usr-coopadmin-01',
      makerName: 'Engr. Babatunde Dosunmu',
      submittedAt: '2026-11-28T01:20:00Z',
      decisionNotes:
        'Primary livestock society onboarded as a Union branch under Section 6.2.',
    },
    approvalTimeline: [
      {
        id: 'utl-8',
        status: 'PENDING_APPROVAL',
        statusLabel: 'Awaiting Checker Sign-Off',
        tone: 'warning',
        actorName: 'Engr. Babatunde Dosunmu',
        actorRole: 'Cooperative Administrator (Maker)',
        timestamp: '2026-11-28T01:20:00Z',
      },
    ],
  },
  {
    id: 'usr-saccomgr-01',
    staffOrOfficialCode: 'UNITY-MGR-002',
    fullName: 'Mr. Kayode Williams',
    email: 'manager@unitycoop.ng',
    phone: '+234 803 777 0520',
    role: 'SACCO_MANAGER',
    roleLabel: 'SACCO Manager',
    platform: 'coopatrix',
    status: 'ACTIVE',
    countryId: 'NG',
    countryName: 'Nigeria',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    cooperativeId: 'COOP-NG-LA-0001',
    cooperativeName: 'Unity Staff Multipurpose & SACCO Society Ltd',
    branchId: 'BR-HO-01',
    branchName: 'Head Office',
    createdBy: 'Engr. Babatunde Dosunmu',
    createdAt: '2026-05-02T10:00:00Z',
    lastSignInAt: '2026-11-28T04:50:00Z',
    approvalTimeline: [
      {
        id: 'utl-9',
        status: 'ACTIVE',
        statusLabel: 'Assigned SACCO Manager & Emergency Loan Authoriser',
        tone: 'success',
        actorName: 'Engr. Babatunde Dosunmu',
        actorRole: 'Cooperative Administrator',
        timestamp: '2026-05-02T10:00:00Z',
      },
    ],
  },
];

export const INITIAL_ROLE_GROUPS: RoleGroupDefinition[] = Object.values(
  DEMO_ROLE_PERSONAS,
).map((persona, idx) => ({
  role: persona.role,
  label: persona.roleLabel,
  platform:
    persona.allowedPlatforms.length > 1
      ? 'both'
      : persona.defaultPlatform,
  hierarchyScopeLabel:
    persona.role === 'SUPER_ADMIN'
      ? 'Continental (Global System Configuration)'
      : persona.role.startsWith('NATIONAL')
        ? 'National (All States & Registration Units)'
        : persona.role.startsWith('STATE') ||
            persona.role === 'DEPUTY_REGISTRAR' ||
            persona.role === 'DATA_CLERK' ||
            persona.role === 'TRAINING_ADMIN' ||
            persona.role === 'CLEARING_HUB_OPERATOR'
          ? 'State / Region Level'
          : persona.role === 'ZONAL_COORDINATOR'
            ? 'Zonal / Regional Sub-Tier'
            : persona.role.includes('CAO') ||
                persona.role.includes('LGA') ||
                persona.role === 'ENUMERATOR'
              ? 'Local Area Office (LGA / District)'
              : persona.isThirdPartySandbox
                ? 'Third-Party Scoped External Sandbox'
                : 'Cooperative & Branch Level',
  description:
    persona.role === 'SUPER_ADMIN'
      ? 'Configures global platform settings, tenant provisioning, feature flags, and system-wide audit logs. Statutory decisions and disbursements are segregated to Directors and Society signatories.'
      : persona.role === 'STATE_DIRECTOR'
        ? 'Ultimate State statutory authority: enters 2FA one-time code to approve registrations, appoint liquidators, issue policy broadcasts, and authorize final de-registrations.'
        : persona.role === 'DEPUTY_REGISTRAR'
          ? 'Maker-stage statutory processor: reviews incoming registration dossiers, bye-laws, AGM returns, and de-registration clearances before forwarding to the State Director.'
          : persona.role === 'LOCAL_CAO'
            ? 'First-tier LGA review of registration applications, field verification, levy receipt intake, and annual account submissions.'
            : persona.role === 'COOPERATIVE_ADMIN' ||
                persona.role === 'SOCIETY_PRESIDENT'
              ? 'Primary cooperative governance, bouquet configuration, dual-control approvals, annual account filings, and operational oversight.'
              : persona.role === 'BRANCH_ADMIN'
                ? 'Operates a primary cooperative branch after passing dual-control administrator approval.'
                : persona.isThirdPartySandbox
                  ? `Scoped external sandbox for ${persona.roleLabel} with zero lateral visibility into unrelated societies.`
                  : `Authorized operational role for ${persona.roleLabel} workflows.`,
  activeUserCount: (idx % 5) + 2,
  isSystemProtected: persona.role === 'SUPER_ADMIN',
  permissions: [...persona.permissions],
}));

export const INITIAL_AUDIT_TRAIL: AuditTrailEntry[] = [
  {
    id: 'AUD-2026-99412',
    timestamp: '2026-11-28T05:15:22Z',
    actorId: 'usr-state-01',
    actorName: 'Mrs. Folake Balogun',
    actorRole: 'State Director of Cooperatives (Lagos)',
    actorEmail: 'director.lagos@coophub.gov.ng',
    actionSummary: 'Approved Registration Application & Authorised Unique Certificate',
    module: 'REGISTRATION',
    screenId: 'RG-09',
    platform: 'coophub',
    targetEntityRef: 'CERT-NG-LA-2026-00142',
    targetEntityName: 'Unity Staff Multipurpose & SACCO Society Ltd',
    jurisdictionLabel: 'Nigeria › Lagos State › Ikeja LGA',
    ipAddress: '102.89.34.118',
    severityTone: 'success',
    changesDiff: [
      {
        field: 'Application Status',
        previousValue: 'AWAITING_DIRECTOR_APPROVAL',
        newValue: 'APPROVED_AND_REGISTERED',
      },
      {
        field: 'Assigned Control Number',
        previousValue: '—',
        newValue: 'CERT-NG-LA-2026-00142',
      },
      {
        field: '2nd Verified Database Promotion',
        previousValue: 'Pending',
        newValue: 'Inserted into Active Verified Register',
      },
    ],
  },
  {
    id: 'AUD-2026-99411',
    timestamp: '2026-11-28T04:42:10Z',
    actorId: 'usr-nat-01',
    actorName: 'Alhaji Ibrahim Danjuma',
    actorRole: 'Federal Director / National Registrar',
    actorEmail: 'fed.director@coophub.gov.ng',
    actionSummary: 'Authorised Statutory De-Registration via Phone One-Time Code (OTP)',
    module: 'DEREGISTRATION',
    screenId: 'RG-16',
    platform: 'coophub',
    targetEntityRef: 'CERT-NG-LA-2019-00084',
    targetEntityName: 'Defunct Coastal Transport Cooperative Society',
    jurisdictionLabel: 'Nigeria › Lagos State › Apapa LGA',
    ipAddress: '197.210.76.45',
    severityTone: 'danger',
    changesDiff: [
      {
        field: 'Certificate Status',
        previousValue: 'ACTIVE_IN_CIRCULATION',
        newValue: 'NULLIFIED_DEREGISTERED',
      },
      {
        field: 'OTP Verification Reference',
        previousValue: 'Awaiting Director Phone Code',
        newValue: 'Verified (#OTP-246810) · Hearing PDF Attached',
      },
    ],
  },
  {
    id: 'AUD-2026-99410',
    timestamp: '2026-11-27T18:20:05Z',
    actorId: 'usr-funder-01',
    actorName: 'Amina Bello',
    actorRole: 'Funder / Disbursement Officer',
    actorEmail: 'abello@agrifund.org',
    actionSummary: 'Released Phase 2 Escrow Tranche for Revolving Loan Disbursement',
    module: 'COOPAY',
    screenId: 'CP-18',
    platform: 'coophub',
    targetEntityRef: 'DSB-NG-FGN-2026-8841',
    targetEntityName: 'National Dry-Season Mechanization Revolving Fund',
    jurisdictionLabel: 'Nigeria › Kano State',
    ipAddress: '105.112.98.201',
    severityTone: 'info',
    changesDiff: [
      {
        field: 'Escrow Phase 2 Status',
        previousValue: 'HELD_IN_ESCROW (₦ 250,000,000.00)',
        newValue: 'RELEASED_TO_COOPERATIVE (₦ 250,000,000.00)',
      },
      {
        field: 'Treatment Method',
        previousValue: 'Standard (Institutional Collective Debt)',
        newValue: 'Standard (Synced with Coopatrix Funding Ledger)',
      },
    ],
  },
  {
    id: 'AUD-2026-99409',
    timestamp: '2026-11-27T14:10:00Z',
    actorId: 'usr-coopadmin-01',
    actorName: 'Engr. Babatunde Dosunmu',
    actorRole: 'Cooperative Administrator & Trustee',
    actorEmail: 'admin@unitycoop.ng',
    actionSummary: 'Submitted New Branch Administrator for Dual-Control Approval',
    module: 'USERS_RBAC',
    screenId: 'SH-07',
    platform: 'coopatrix',
    targetEntityRef: 'UNITY-BR-LEK',
    targetEntityName: 'Mr. Adewale Ogunbiyi (Lekki Agro & Mart Branch)',
    jurisdictionLabel: 'Unity Staff Multipurpose › Lekki Branch',
    ipAddress: '102.89.40.12',
    severityTone: 'warning',
    changesDiff: [
      {
        field: 'User Account Status',
        previousValue: '—',
        newValue: 'PENDING_APPROVAL (Awaiting Checker Sign-Off)',
      },
      {
        field: 'Assigned Role & Scope',
        previousValue: '—',
        newValue: 'BRANCH_ADMIN · Lekki Agro & Mart Branch',
      },
    ],
  },
  {
    id: 'AUD-2026-99408',
    timestamp: '2026-11-27T11:05:44Z',
    actorId: 'usr-saccomgr-01',
    actorName: 'Mr. Kayode Williams',
    actorRole: 'SACCO Manager',
    actorEmail: 'manager@unitycoop.ng',
    actionSummary: 'Authorised Emergency Loan Electronic Funds Transfer (EFT) & Credit Life Deduction',
    module: 'SACCO',
    screenId: 'SC-18',
    platform: 'coopatrix',
    targetEntityRef: 'LN-HO-2026-00314',
    targetEntityName: 'Member #MB-HO-F-2026-00019 (Mrs. Chidinma Okafor)',
    jurisdictionLabel: 'Unity Staff Multipurpose › Head Office',
    ipAddress: '102.89.40.19',
    severityTone: 'success',
    changesDiff: [
      {
        field: 'Gross Approved Loan',
        previousValue: '₦ 1,500,000.00 (Approved)',
        newValue: '₦ 1,477,500.00 Net EFT Disbursed',
      },
      {
        field: 'Upfront Credit Life Insurance Pool Deduction',
        previousValue: '₦ 0.00',
        newValue: '₦ 22,500.00 Credited to Credit Life Insurance Account',
      },
    ],
  },
];
