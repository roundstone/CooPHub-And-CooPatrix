/**
 * Unified Role-Based Access Control (RBAC) & Platform Context Contracts
 * Spec Ref: Section 3 (CooPHuB & Coopatrix Roles) & Document 1, Section 3
 */

export type PlatformContext = 'coophub' | 'coopatrix';

export type UserRoleCode =
  // Cross-Platform / System Owner (Canonical Role #1)
  | 'SUPER_ADMIN'           // 1. Platform Super Admin (Global settings, feature flags, audit logs)
  // CooPHuB Regulator, Supervisory, Cluster & Ecosystem Roles (Canonical Roles #2–#11 + Field)
  | 'NATIONAL_REGULATOR'    // 2. Federal / National Director of Cooperatives
  | 'NATIONAL_APEX'         // National Apex President / Exec Secretary (e.g. CFN)
  | 'STATE_DIRECTOR'        // 3. State Director / Registrar of Cooperatives (36 States + FCT)
  | 'DEPUTY_REGISTRAR'      // 4. Deputy Registrar / Registry Processor (Maker)
  | 'STATE_INSPECTOR'       // 5. State Inspectorate & Compliance Officer
  | 'STATE_FEDERATION'      // State Federation President (e.g. KADCOFED / LASCOFED)
  | 'ZONAL_COORDINATOR'     // 6. Zonal / Regional Coordinator
  | 'LOCAL_CAO'             // 7. Cooperative Area Officer (CAO) / Desk Officer
  | 'LGA_APEX_OFFICER'      // Apex/Federation Cooperative Officer at LGA level
  | 'UNION_CLUSTER_MANAGER' // 8. Secondary Union / AMCU / Cluster Manager
  | 'CLEARING_HUB_OPERATOR' // 9. Clearing House Hub Operator
  | 'TRAINING_ADMIN'        // 10. Training & Capacity Admin
  | 'FUNDER'                // 11. Intervention Fund / Grant Desk Officer
  | 'DATA_CLERK'            // Enumeration Data Clerk (OCR & Duplicate Reviewer)
  | 'ENUMERATOR'            // Field Enumerator (Web/PWA Questionnaire & Hand Delivery)
  // Coopatrix Primary Cooperative Governance, ERP & Member Roles (Canonical Roles #12–#20)
  | 'SOCIETY_PRESIDENT'     // 12. Society President / Chairperson
  | 'TREASURER'             // 13. Society Treasurer
  | 'GENERAL_SECRETARY'     // 14. General Secretary
  | 'BOARD_MEMBER'          // 15. Board / Management Committee Member
  | 'CREDIT_COMMITTEE'      // 16. Credit Committee Member
  | 'SACCO_MANAGER'         // 17. Cooperative Manager / CEO
  | 'FINANCE_OFFICER'       // 18. Accountant / Finance & Payroll Officer
  | 'STORE_POS_SUPERVISOR'  // 19. Operations / Store / POS / Sector Officer
  | 'COOPERATOR'            // 20. Cooperator (Individual Member Self-Service)
  | 'COOPERATIVE_ADMIN'     // Cooperative System Administrator & Officer
  | 'BRANCH_ADMIN'          // Branch Administrator (requires Maker-Checker approval)
  | 'LOANS_CLERK'           // Institutional Loans Clerk (Credit Desk)
  | 'TELLER'                // Front-Office Teller (Savings & Deposits)
  | 'HR_PAYROLL_OFFICER'    // Dedicated HR & Payroll Desk Officer
  // Third-Party & External Ecosystem Portal Roles (Canonical Roles #21–#24)
  | 'EXTERNAL_AUDITOR'      // 21. External Auditor / Statutory Inspector
  | 'EMPLOYER_HR_OFFICER'   // 22. Employer Payroll / HR Remittance Officer
  | 'VENDOR'                // 23. Institutional Off-Taker / Public Buyer & Mart Vendor
  | 'LIQUIDATOR'            // 24. Court / Registrar-Appointed Liquidator
  | 'THIRD_PARTY';          // External Researcher / Scoped Observer Sandbox

export type PermissionKey =
  | 'admin.users.manage'
  | 'admin.roles.manage'
  | 'admin.audit.view'
  | 'admin.countries.manage'
  | 'admin.geographies.manage'
  | 'admin.banks.manage'
  | 'admin.configs.manage'
  | 'admin.languages.manage'
  | 'admin.help.author'
  | 'reports.build'
  | 'reports.export'
  | 'enumeration.view'
  | 'enumeration.entry'
  | 'enumeration.ocr.review'
  | 'enumeration.field_builder.manage'
  | 'enumeration.database.freeze'
  | 'certification.view'
  | 'certification.issue'
  | 'certification.templates.manage'
  | 'registration.apply'
  | 'registration.review.cao'
  | 'registration.review.director'
  | 'registration.settings.manage'
  | 'deregistration.initiate'
  | 'deregistration.authorise_otp'
  | 'coopay.levies.configure'
  | 'coopay.levies.pay'
  | 'coopay.payments.verify'
  | 'coopay.disbursements.manage'
  | 'coopay.escrow.release'
  | 'accounts.submit'
  | 'accounts.review'
  | 'governance.view'
  | 'governance.broadcast'
  | 'coopatrix.setup.manage'
  | 'coopatrix.branches.activate'
  | 'coopatrix.branches.checker'
  | 'membership.manage'
  | 'membership.assess'
  | 'membership.teller'
  | 'sacco.products.manage'
  | 'sacco.teller.post'
  | 'sacco.loans.clerk'
  | 'sacco.loans.committee'
  | 'sacco.loans.manager'
  | 'finance.manage'
  | 'hr.manage'
  | 'payroll.run'
  | 'general_services.manage'
  | 'mart_hub.approve'
  | 'mart_hub.vendor'
  | 'non_financial.manage';

export interface UserSessionProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRoleCode;
  roleLabel: string;
  defaultPlatform: PlatformContext;
  allowedPlatforms: PlatformContext[];
  countryId: string;
  stateId?: string;
  lgaId?: string;
  cooperativeId?: string;
  cooperativeName?: string;
  branchId?: string;
  branchName?: string;
  /** Canonical tier category from live RBAC catalog */
  tierCategory?: 'SYSTEM' | 'REGULATOR' | 'SUPERVISORY' | 'CLUSTER' | 'COOPERATIVE' | 'THIRD_PARTY';
  /** True when user operates inside a scoped external sandbox with zero lateral visibility */
  isThirdPartySandbox?: boolean;
  permissions: PermissionKey[];
}
