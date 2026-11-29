/**
 * Unified Role-Based Access Control (RBAC) & Platform Context Contracts
 * Spec Ref: Section 3 (CooPHuB & Coopatrix Roles) & Document 1, Section 3
 */

export type PlatformContext = 'coophub' | 'coopatrix';

export type UserRoleCode =
  // Cross-Platform / Continental Owner
  | 'SUPER_ADMIN'           // Africoopers Platform Owner (All countries, continental & national dashboards)
  // CooPHuB Regulator & Funder Roles
  | 'NATIONAL_REGULATOR'    // Federal Director / National Registrar of Cooperatives
  | 'NATIONAL_APEX'         // National Apex President / Exec Secretary (e.g. CFN)
  | 'STATE_DIRECTOR'        // State Director / Registrar of Cooperatives (36 States + FCT)
  | 'STATE_FEDERATION'      // State Federation President (e.g. LASCOFED)
  | 'LOCAL_CAO'             // Cooperative Area Officer (1 per LGA Area Office)
  | 'LGA_APEX_OFFICER'      // Apex/Federation Cooperative Officer at LGA level
  | 'DATA_CLERK'            // Enumeration Processor / OCR & Duplicate Reviewer
  | 'FUNDER'                // Government, Donor, NGO or SME Disbursement Officer
  // Coopatrix Cooperative ERP & Operator Roles
  | 'COOPERATIVE_ADMIN'     // Trustees (President, Secretary, Treasurer) & Coop System Admin
  | 'BRANCH_ADMIN'          // Branch Administrator (requires Maker-Checker approval)
  | 'SACCO_MANAGER'         // Approves Emergency/Quick loans & authorizes EFT disbursements
  | 'CREDIT_COMMITTEE'      // Assesses & decides Ordinary and Community-based SACCO loans
  | 'LOANS_CLERK'           // Checks institutional loan eligibility & advises members
  | 'TELLER'                // Front-office barcode/biometric member lookup & transaction posting
  | 'TREASURER'             // Community SACCO small-cash collections & banking
  | 'FINANCE_OFFICER'       // General ledger, procurement, assets, AP/AR, period close
  | 'HR_PAYROLL_OFFICER'    // Staff records, 15 HR processes & monthly payroll run
  | 'STORE_POS_SUPERVISOR'  // Warehouse storekeeper & Supermarket POS cashier/supervisor
  | 'COOPERATOR'            // Individual cooperative member (self-service requests, passbook, e-voting)
  | 'VENDOR'                // Mart Hub external/member vendor listing goods & services
  | 'THIRD_PARTY';          // Limited external researcher/partner view (SH-19)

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
  permissions: PermissionKey[];
}
