import type { PermissionKey, PlatformContext } from '@/types';

export interface NavItemConfig {
  id: string;
  screenRange: string;
  translationKey: string;
  fallbackLabel: string;
  href: string;
  platform: PlatformContext | 'both';
  modulePrefix: string;
  requiredPermissions?: PermissionKey[];
  badgeCount?: number;
}

/**
 * Master 15-Module Navigation Map (Document 1, Section 5 & SH-03)
 * Visibility is dynamically gated by user RBAC permissions and Coopatrix Cooperative Type.
 */
export const NAVIGATION_ITEMS: NavItemConfig[] = [
  // Shared Home
  {
    id: 'nav-home',
    screenRange: 'SH-04',
    translationKey: 'nav.dashboard',
    fallbackLabel: 'Home Dashboard',
    href: '/dashboard',
    platform: 'both',
    modulePrefix: 'SH',
  },

  // CooPHuB Regulator & Funding Modules (Documents 2 to 5)
  {
    id: 'nav-enumeration',
    screenRange: 'EN-01..14',
    translationKey: 'nav.enumeration',
    fallbackLabel: 'Enumeration & Register',
    href: '/coophub/enumeration',
    platform: 'coophub',
    modulePrefix: 'EN',
    requiredPermissions: ['enumeration.view', 'enumeration.entry', 'enumeration.ocr.review'],
  },
  {
    id: 'nav-certification',
    screenRange: 'CE-01..07',
    translationKey: 'nav.certification',
    fallbackLabel: 'Certification & Revalidation',
    href: '/coophub/certification',
    platform: 'coophub',
    modulePrefix: 'CE',
    requiredPermissions: ['certification.view', 'certification.issue'],
  },
  {
    id: 'nav-registration',
    screenRange: 'RG-01..18',
    translationKey: 'nav.registration',
    fallbackLabel: 'Registration (CoopReg)',
    href: '/coophub/registration',
    platform: 'coophub',
    modulePrefix: 'RG',
    requiredPermissions: [
      'registration.apply',
      'registration.review.cao',
      'registration.review.director',
      'deregistration.initiate',
    ],
  },
  {
    id: 'nav-coopay',
    screenRange: 'CP-01..22',
    translationKey: 'nav.coopay',
    fallbackLabel: 'CooPay (Levies & Funds)',
    href: '/coophub/coopay',
    platform: 'coophub',
    modulePrefix: 'CP',
    requiredPermissions: [
      'coopay.levies.configure',
      'coopay.levies.pay',
      'coopay.payments.verify',
      'coopay.disbursements.manage',
    ],
  },
  {
    id: 'nav-accounts',
    screenRange: 'AS-01..08',
    translationKey: 'nav.accounts',
    fallbackLabel: 'Annual Account Submission',
    href: '/coophub/account-submission',
    platform: 'coophub',
    modulePrefix: 'AS',
    requiredPermissions: ['accounts.submit', 'accounts.review'],
  },
  {
    id: 'nav-governance',
    screenRange: 'GV-01..07',
    translationKey: 'nav.governance',
    fallbackLabel: 'Governance & Compliance',
    href: '/coophub/governance',
    platform: 'coophub',
    modulePrefix: 'GV',
    requiredPermissions: ['governance.view', 'governance.broadcast'],
  },
  {
    id: 'nav-governance-tenure',
    screenRange: 'GV-07',
    translationKey: 'nav.governance_tenure',
    fallbackLabel: 'Executive Officers Tenure',
    href: '/coophub/governance/executive-tenure',
    platform: 'coophub',
    modulePrefix: 'GV',
    requiredPermissions: ['governance.view', 'governance.broadcast'],
  },

  // Coopatrix Cooperative ERP Modules (Documents 6 to 11)
  {
    id: 'nav-cs',
    screenRange: 'CS-01..10',
    translationKey: 'nav.coopatrix_setup',
    fallbackLabel: 'Cooperative Setup & Branches',
    href: '/coopatrix/setup',
    platform: 'coopatrix',
    modulePrefix: 'CS',
    requiredPermissions: [
      'coopatrix.setup.manage',
      'coopatrix.branches.activate',
      'coopatrix.branches.checker',
    ],
  },
  {
    id: 'nav-mb',
    screenRange: 'MB-01..14',
    translationKey: 'nav.membership',
    fallbackLabel: 'Membership & Passbooks',
    href: '/coopatrix/membership',
    platform: 'coopatrix',
    modulePrefix: 'MB',
    requiredPermissions: ['membership.manage', 'membership.assess', 'membership.teller'],
  },
  {
    id: 'nav-sc',
    screenRange: 'SC-01..24',
    translationKey: 'nav.sacco',
    fallbackLabel: 'SACCO (Savings & Loans)',
    href: '/coopatrix/sacco',
    platform: 'coopatrix',
    modulePrefix: 'SC',
    requiredPermissions: [
      'sacco.products.manage',
      'sacco.teller.post',
      'sacco.loans.clerk',
      'sacco.loans.committee',
      'sacco.loans.manager',
    ],
  },
  {
    id: 'nav-fm',
    screenRange: 'FM-01..22',
    translationKey: 'nav.finance',
    fallbackLabel: 'Financial Management',
    href: '/coopatrix/finance',
    platform: 'coopatrix',
    modulePrefix: 'FM',
    requiredPermissions: ['finance.manage'],
  },
  {
    id: 'nav-hr',
    screenRange: 'HR-01..24',
    translationKey: 'nav.hr_payroll',
    fallbackLabel: 'HR & Payroll',
    href: '/coopatrix/hr-payroll',
    platform: 'coopatrix',
    modulePrefix: 'HR',
    requiredPermissions: ['hr.manage', 'payroll.run'],
  },
  {
    id: 'nav-gs',
    screenRange: 'GS-01..07',
    translationKey: 'nav.general_services',
    fallbackLabel: 'Dividends, Shares & AGM',
    href: '/coopatrix/general-services',
    platform: 'coopatrix',
    modulePrefix: 'GS',
    requiredPermissions: ['general_services.manage'],
  },
  {
    id: 'nav-mh',
    screenRange: 'MH-01..04',
    translationKey: 'nav.mart_hub',
    fallbackLabel: 'Cooperators Mart Hub',
    href: '/coopatrix/mart-hub',
    platform: 'coopatrix',
    modulePrefix: 'MH',
    requiredPermissions: ['mart_hub.approve', 'mart_hub.vendor'],
  },
  {
    id: 'nav-nf',
    screenRange: 'NF-01..35',
    translationKey: 'nav.non_financial',
    fallbackLabel: 'Sector Operations',
    href: '/coopatrix/sectors',
    platform: 'coopatrix',
    modulePrefix: 'NF',
    requiredPermissions: ['non_financial.manage'],
  },

  // Shared Cross-Platform Modules (Document 1)
  {
    id: 'nav-reports',
    screenRange: 'SH-16..18',
    translationKey: 'nav.reports',
    fallbackLabel: 'Reports & Query Builder',
    href: '/reports',
    platform: 'both',
    modulePrefix: 'SH',
    requiredPermissions: ['reports.build', 'reports.export'],
  },
  {
    id: 'nav-third-party',
    screenRange: 'SH-19',
    translationKey: 'nav.third_party',
    fallbackLabel: 'Third-Party Sandboxes',
    href: '/third-party',
    platform: 'both',
    modulePrefix: 'SH',
  },
  {
    id: 'nav-admin',
    screenRange: 'SH-06..14',
    translationKey: 'nav.admin',
    fallbackLabel: 'Administration & Setup',
    href: '/admin/users',
    platform: 'both',
    modulePrefix: 'SH',
    requiredPermissions: [
      'admin.users.manage',
      'admin.roles.manage',
      'admin.audit.view',
      'admin.countries.manage',
      'admin.geographies.manage',
      'admin.banks.manage',
      'admin.configs.manage',
      'admin.languages.manage',
    ],
  },
  {
    id: 'nav-help',
    screenRange: 'SH-15',
    translationKey: 'nav.help',
    fallbackLabel: 'Help Centre',
    href: '/help',
    platform: 'both',
    modulePrefix: 'SH',
  },
];
