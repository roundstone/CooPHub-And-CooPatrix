import { create } from 'zustand';
import {
  buildSeededLoans,
  buildSeededMembers,
  buildSeededSavingsTransactions,
  computeReconciledCooperativeTotals,
} from './kaduna-demo-seed';

export type CooperativeCategory =
  | 'Multipurpose Cooperative'
  | 'Agricultural & Produce Cooperative'
  | 'Thrift, Credit & SACCO'
  | 'Dairy & Livestock Cooperative'
  | 'Women & Youth Enterprise Cooperative'
  | 'Artisans & Crafts Cooperative';

export type EnumerationStatus =
  | 'Enumerated & Verified'
  | 'Pending Field Verification'
  | 'Imported via Bulk Upload'
  | 'Flagged for Review';

export type RegistrationStage =
  | 'Draft Application'
  | 'Submitted — Pending Area Officer Review'
  | 'Area Officer Endorsed — Pending State Director Approval'
  | 'Queried for Additional Documents'
  | 'Approved & Certificate Issued';

export type AccountReturnStatus =
  | 'Not Yet Submitted'
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Queried';

export type CooperativeLifecycleStatus =
  | 'Enumerated / Provisional'
  | 'Active'
  | 'Active – Under Watch'
  | 'Inactive / Dormant'
  | 'Suspended'
  | 'Under Liquidation'
  | 'De-Registered / Dissolved';

export type CooperativeRatingGrade = 'Grade A' | 'Grade B' | 'Grade C' | 'Grade D';

export type KycStage = 'KYC Registered' | 'KYC Verified';

export type PaymentRejectionCode = 'R01' | 'R02' | 'R03' | 'R04' | 'R05' | 'R06';

export const PAYMENT_REJECTION_REASONS: Record<PaymentRejectionCode, string> = {
  R01: 'Illegible or corrupt teller / receipt image',
  R02: 'Transaction reference not found in Treasury Single Account',
  R03: 'Amount paid is less than invoiced levy (Short-Paid)',
  R04: 'Wrong beneficiary revenue head or cooperative name mismatch',
  R05: 'Duplicate teller receipt already applied to another invoice',
  R06: 'Suspected altered or expired bank slip — bank confirmation required',
};

export type LoanApprovalMode =
  | 'Quorum Majority Vote'
  | 'Unanimous Consensus'
  | 'Single Designated Approver'
  | 'Sequential Maker-Checker';

export interface LoanCommitteeVote {
  voterName: string;
  voterRole: string;
  decision: 'Approve' | 'Reject' | 'Return';
  comment: string;
  votedAt: string;
}

export function deriveCooperativeGovernanceMeta(coop: KadunaCooperativeRecord): {
  lifecycleStatus: CooperativeLifecycleStatus;
  ratingGrade: CooperativeRatingGrade;
  kycStage: KycStage;
  executiveTenureExpiry: string;
} {
  const lifecycleStatus: CooperativeLifecycleStatus =
    coop.lifecycleStatus ??
    (coop.registrationStage === 'Approved & Certificate Issued'
      ? coop.enumerationStatus === 'Flagged for Review'
        ? 'Active – Under Watch'
        : 'Active'
      : coop.registrationStage === 'Queried for Additional Documents'
        ? 'Active – Under Watch'
        : 'Enumerated / Provisional');

  const ratingGrade: CooperativeRatingGrade =
    coop.ratingGrade ??
    (coop.registrationStage === 'Approved & Certificate Issued' &&
    coop.totalSavingsNaira >= 15000000
      ? 'Grade A'
      : coop.registrationStage === 'Approved & Certificate Issued'
        ? 'Grade B'
        : coop.enumerationStatus === 'Flagged for Review'
          ? 'Grade D'
          : 'Grade C');

  const kycStage: KycStage =
    coop.kycStage ??
    (coop.registrationStage === 'Approved & Certificate Issued' ||
    coop.enumerationStatus === 'Enumerated & Verified'
      ? 'KYC Verified'
      : 'KYC Registered');

  const executiveTenureExpiry =
    coop.executiveTenureExpiry ??
    (coop.isGoldenThread ? '2027-06-30' : '2026-12-28');

  return { lifecycleStatus, ratingGrade, kycStage, executiveTenureExpiry };
}

export interface MemberWithdrawalRule {
  includeRegularSavings: boolean;
  includeTargetSavings: boolean;
  verifiedIncomeAllowanceNaira: number;
  externalGuarantorCoverNaira: number;
  deductActiveLoan: boolean;
  deductGuaranteedFunds: boolean;
  ratioLimit: number;
}

export const DEFAULT_WITHDRAWAL_RULE: MemberWithdrawalRule = {
  includeRegularSavings: true,
  includeTargetSavings: false,
  verifiedIncomeAllowanceNaira: 0,
  externalGuarantorCoverNaira: 0,
  deductActiveLoan: true,
  deductGuaranteedFunds: true,
  ratioLimit: 1.0,
};

export function computeMemberWithdrawableSavings(
  member: KadunaCooperativeMember,
  ratioLimitOverride?: number,
): {
  totalSavingsNaira: number;
  qualifyingBackingNaira: number;
  activeLoanNaira: number;
  guarantorEncumbranceNaira: number;
  loanToSavingsRatio: number;
  isLockedByLoanRatio: boolean;
  availableWithdrawableNaira: number;
  appliedRule: MemberWithdrawalRule;
} {
  const baseRule = member.withdrawalRule ?? DEFAULT_WITHDRAWAL_RULE;
  const appliedRule: MemberWithdrawalRule =
    ratioLimitOverride !== undefined && !member.withdrawalRule
      ? { ...baseRule, ratioLimit: ratioLimitOverride }
      : baseRule;

  const regularPool = appliedRule.includeRegularSavings
    ? member.regularSavingsBalanceNaira
    : 0;
  const targetPool = appliedRule.includeTargetSavings
    ? member.targetSavingsBalanceNaira
    : 0;
  const totalSavingsNaira = regularPool + targetPool;
  const qualifyingBackingNaira =
    totalSavingsNaira +
    Math.max(0, appliedRule.verifiedIncomeAllowanceNaira) +
    Math.max(0, appliedRule.externalGuarantorCoverNaira);

  const activeLoanNaira = appliedRule.deductActiveLoan
    ? member.activeLoanBalanceNaira
    : 0;
  const guarantorEncumbranceNaira = appliedRule.deductGuaranteedFunds
    ? (member.guarantorEncumbranceNaira ?? 0)
    : 0;

  const loanToSavingsRatio =
    qualifyingBackingNaira > 0
      ? activeLoanNaira / qualifyingBackingNaira
      : activeLoanNaira > 0
        ? 99
        : 0;

  const isLockedByLoanRatio =
    appliedRule.ratioLimit > 0 &&
    loanToSavingsRatio >= appliedRule.ratioLimit &&
    activeLoanNaira > 0;

  const requiredCollateral =
    appliedRule.ratioLimit > 0
      ? activeLoanNaira / appliedRule.ratioLimit + guarantorEncumbranceNaira
      : activeLoanNaira + guarantorEncumbranceNaira;

  const netSurplus = Math.max(
    0,
    Math.floor(qualifyingBackingNaira - requiredCollateral),
  );
  const availableWithdrawableNaira = isLockedByLoanRatio
    ? 0
    : Math.min(totalSavingsNaira, netSurplus);

  return {
    totalSavingsNaira,
    qualifyingBackingNaira,
    activeLoanNaira,
    guarantorEncumbranceNaira,
    loanToSavingsRatio,
    isLockedByLoanRatio,
    availableWithdrawableNaira,
    appliedRule,
  };
}

export interface KadunaCooperativeTrustee {
  id: string;
  fullName: string;
  role: 'President' | 'Vice President' | 'General Secretary' | 'Treasurer' | 'Financial Secretary';
  phone: string;
  gender: 'Male' | 'Female';
  nationalIdNumber: string;
  tenureStartDate?: string;
  tenureEndDate?: string;
}

export interface StatutoryFeeCategory {
  id: string;
  name: string;
  defaultAmount: number;
  frequency: 'One-Time' | 'Annual' | 'Per Filing' | 'Per Request';
  isActive: boolean;
}

export interface KadunaLevyInvoice {
  id: string;
  invoiceNumber: string;
  cooperativeId: string;
  cooperativeName: string;
  lgaId: string;
  lgaName: string;
  feeCategory: string;
  amountNaira: number;
  status:
    | 'Paid & Verified'
    | 'Pending Payment'
    | 'Bank Teller Evidence Uploaded'
    | 'Rejected — Re-upload Required'
    | 'Short-Paid — Supplementary Required';
  paymentChannel?: 'CooPay Online Instant Transfer' | 'CooPay Card Checkout' | 'Bank Branch Teller Upload';
  paymentReference?: string;
  receiptNumber?: string;
  bankName?: string;
  tellerNumber?: string;
  rejectionReasonCode?: PaymentRejectionCode;
  rejectionRemarks?: string;
  shortfallBalanceNaira?: number;
  verifiedBy?: string;
  issuedAt: string;
  paidAt?: string;
}

export interface KadunaAccountSubmission {
  id: string;
  submissionRef: string;
  cooperativeId: string;
  cooperativeName: string;
  lgaId: string;
  lgaName: string;
  wardName: string;
  financialYear: string;
  totalRevenueNaira: number;
  netSurplusNaira: number;
  totalAssetsNaira: number;
  memberSavingsNaira: number;
  loanPortfolioNaira: number;
  externalAuditorFirm: string;
  submittedBy: string;
  submittedAt: string;
  status: AccountReturnStatus;
  regulatorReviewer?: string;
  regulatorRemarks?: string;
  sourceChannel: 'Coopatrix Direct Financial Transmission' | 'CooPHuB Portal Upload';
}

export interface KadunaCooperativeMember {
  id: string;
  memberNumber: string;
  fullName: string;
  gender: 'Male' | 'Female';
  phone: string;
  email: string;
  wardName: string;
  lgaName: string;
  occupation: string;
  nationalIdNin: string;
  bvnMasked: string;
  joinedDate: string;
  kycStatus: 'Verified' | 'Pending Review' | 'KYC Verified' | 'KYC Registered';
  guarantorEncumbranceNaira?: number;
  entranceFeePaidNaira: number;
  sharesSubscribedCount: number;
  shareCapitalNaira: number;
  regularSavingsBalanceNaira: number;
  targetSavingsBalanceNaira: number;
  targetSavingsGoalName: string;
  targetSavingsGoalAmountNaira: number;
  activeLoanBalanceNaira: number;
  nextOfKinName: string;
  nextOfKinRelationship: string;
  nextOfKinPhone: string;
  nextOfKinList?: MemberNextOfKin[];
  withdrawalRule?: MemberWithdrawalRule;
}

export interface MemberNextOfKin {
  id: string;
  fullName: string;
  relationship: string;
  phone: string;
}

export interface KadunaSavingsTransaction {
  id: string;
  reference: string;
  memberId: string;
  memberName: string;
  memberNumber: string;
  accountType: 'Regular Compulsory Savings' | 'Target Savings (Dry-Season Inputs)' | 'Share Capital Subscription';
  transactionType: 'Deposit' | 'Withdrawal' | 'Dividend Credit';
  channel: 'Counter Cash' | 'Bank Transfer' | 'Salary Deduction' | 'Year-End Dividend Allocation';
  amountNaira: number;
  runningBalanceNaira: number;
  narration: string;
  postedBy: string;
  postedAt: string;
}

export interface KadunaLoanScheduleRow {
  installmentNumber: number;
  dueDate: string;
  principalNaira: number;
  interestNaira: number;
  totalInstallmentNaira: number;
  status: 'Paid' | 'Due Next' | 'Upcoming';
  paidAt?: string;
  receiptRef?: string;
}

export type LoanFundingSource = 'INTERNAL' | 'EXTERNAL';

export interface InternalLoanPolicy {
  id: string;
  name: string;
  interestRatePercent: number;
  interestMethod: 'Flat' | 'Reducing Balance';
  maxTenorMonths: number;
  savingsMultiplier: number;
  isActive: boolean;
  description: string;
}

export interface LoanProductConfig {
  id: string;
  name: string;
  fundingSource: LoanFundingSource;
  internalPolicyId?: string;
  internalPolicyName?: string;
  defaultRate: number;
  defaultTenor: number;
  maxTenorMonths: number;
  isActive: boolean;
  description?: string;
}

export interface KadunaLoanRecord {
  id: string;
  loanNumber: string;
  memberId: string;
  memberName: string;
  memberNumber: string;
  productName: string;
  purpose: string;
  principalAmountNaira: number;
  annualInterestRatePercent: number;
  tenorMonths: number;
  totalInterestNaira: number;
  totalRepayableNaira: number;
  amountPaidNaira: number;
  outstandingBalanceNaira: number;
  status:
    | 'Submitted — Pending Credit Committee'
    | 'Approved by Credit Committee'
    | 'Disbursed & Active'
    | 'Fully Repaid';
  guarantorOneName: string;
  guarantorTwoName: string;
  approvalMode?: LoanApprovalMode;
  requiredQuorumCount?: number;
  committeeVotes?: LoanCommitteeVote[];
  loanFundingSource?: LoanFundingSource;
  internalPolicyId?: string;
  internalPolicyName?: string;
  includeCompositeInsurance?: boolean;
  insuranceProvider?: string;
  insuranceRatePercent?: number;
  insurancePremiumNaira?: number;
  adminFeeMarkupPercent?: number;
  adminFeeAmountNaira?: number;
  netDisbursedNaira?: number;
  appliedAt: string;
  approvedAt?: string;
  disbursedAt?: string;
  schedule: KadunaLoanScheduleRow[];
}

export interface GrantMilestone {
  id: string;
  label: string;
  amountNaira: number;
  status: 'Pending' | 'Completed';
  completedAt?: string;
  evidenceRef?: string;
}

export interface GrantMemberDistribution {
  id: string;
  memberId: string;
  memberName: string;
  memberNumber: string;
  amountNaira: number;
  purpose: string;
  disbursedAt: string;
}

export interface CooperativeGrantRecord {
  id: string;
  grantNumber: string;
  programControlNumber: string;
  programTitle: string;
  funderName: string;
  recipientType: 'Cooperative' | 'Member';
  recipientName: string;
  memberId?: string;
  amountNaira: number;
  utilizedAmountNaira: number;
  remainingBalanceNaira: number;
  purpose: string;
  status:
    | 'Approved — Pending Collection'
    | 'Collected & Active'
    | 'Milestones Completed';
  isRepayable: false;
  createdAt: string;
  collectedAt?: string;
  milestones: GrantMilestone[];
  memberDistributions?: GrantMemberDistribution[];
}

export interface KadunaDividendAllocation {
  memberId: string;
  memberNumber: string;
  memberName: string;
  sharesHeld: number;
  shareCapitalNaira: number;
  SavingsBalanceNaira: number;
  grossDividendNaira: number;
  patronageRebateNaira: number;
  totalPayoutNaira: number;
  payoutOption: 'Credit to Savings Account' | 'Cash / Bank Payout' | 'Convert to Additional Shares';
  postedStatus: 'Calculated' | 'Disbursed & Posted';
}

export interface KadunaStaffPayrollRecord {
  id: string;
  staffNumber: string;
  fullName: string;
  roleTitle: string;
  department: string;
  bankName: string;
  accountNumberMasked: string;
  basicSalaryNaira: number;
  housingAllowanceNaira: number;
  transportAllowanceNaira: number;
  pensionDeductionNaira: number;
  payeTaxDeductionNaira: number;
  coopThriftDeductionNaira: number;
  netPayNaira: number;
  paymentStatus: 'Processed & Paid' | 'Pending Run';
}

export interface PayrollStatutoryConfig {
  employeePensionPercent: number;
  employerPensionPercent: number;
  payeTaxPercent: number;
  nhfPercent: number;
}

export interface KadunaAgmResolution {
  id: string;
  code: string;
  title: string;
  summary: string;
  category: 'Financial Appropriation' | 'Executive Election' | 'Bye-Law & Governance';
  yesVotes: number;
  noVotes: number;
  abstainVotes: number;
  userCastChoice?: 'Yes' | 'No' | 'Abstain';
}

export interface KadunaCooperativeRecord {
  id: string;
  enumerationCode: string;
  registrationNumber: string;
  certificateControlNumber: string;
  name: string;
  cooperativeType: CooperativeCategory;
  stateId: string;
  stateName: string;
  lgaId: string;
  lgaName: string;
  wardId: string;
  wardName: string;
  physicalAddress: string;
  gpsLatitude: string;
  gpsLongitude: string;
  foundedYear: number;
  maleMembers: number;
  femaleMembers: number;
  youthMembers: number;
  totalMembers: number;
  shareCapitalNaira: number;
  totalSavingsNaira: number;
  activeLoanPortfolioNaira: number;
  annualTurnoverNaira: number;
  primaryBankName: string;
  accountNumberMasked: string;
  captureChannel: 'Area Officer Field Tablet' | 'Bulk Excel/CSV Import' | 'Self-Service Portal';
  enumeratedByOfficer: string;
  enumeratedAt: string;
  enumerationStatus: EnumerationStatus;
  registrationStage: RegistrationStage;
  lifecycleStatus?: CooperativeLifecycleStatus;
  ratingGrade?: CooperativeRatingGrade;
  kycStage?: KycStage;
  executiveTenureExpiry?: string;
  certificateIssuedAt?: string;
  approvedByOfficer?: string;
  areaOfficerReviewer?: string;
  reviewerRemarks?: string;
  isGoldenThread?: boolean;
  trustees: KadunaCooperativeTrustee[];
}

export interface CoopatrixSetupConfig {
  cooperativeType: CooperativeCategory;
  enabledModules: string[];
  ordinaryShareParValueNaira: number;
  minimumOrdinaryShares: number;
  preferenceShareParValueNaira: number;
  entranceFeeNaira: number;
  monthlyCompulsorySavingsNaira: number;
  maxLoanToSavingsMultiplier: number;
  fiscalYearEndMonth: string;
  lastConfiguredAt: string;
}

interface KadunaDemoState {
  goldenCooperativeId: string;
  cooperatives: KadunaCooperativeRecord[];
  levyInvoices: KadunaLevyInvoice[];
  statutoryFeeCategories: StatutoryFeeCategory[];
  accountSubmissions: KadunaAccountSubmission[];
  coopatrixSetup: CoopatrixSetupConfig;
  members: KadunaCooperativeMember[];
  savingsTransactions: KadunaSavingsTransaction[];
  loans: KadunaLoanRecord[];
  grants: CooperativeGrantRecord[];
  addCooperativeGrant: (payload: {
    programTitle: string;
    programControlNumber: string;
    funderName: string;
    recipientType: 'Cooperative' | 'Member';
    memberId?: string;
    recipientName: string;
    amountNaira: number;
    purpose: string;
    milestoneLabels?: string[];
  }) => CooperativeGrantRecord;
  collectGrant: (grantId: string) => void;
  recordGrantMilestoneUsage: (
    grantId: string,
    milestoneId: string,
    evidenceRef?: string,
  ) => void;
  distributeGrantToMember: (
    grantId: string,
    payload: { memberId: string; amountNaira: number; purpose: string },
  ) => void;
  internalLoanPolicies: InternalLoanPolicy[];
  addInternalLoanPolicy: (
    payload: Omit<InternalLoanPolicy, 'id'>,
  ) => InternalLoanPolicy;
  updateInternalLoanPolicy: (
    id: string,
    patch: Partial<Omit<InternalLoanPolicy, 'id'>>,
  ) => void;
  externalLoanPolicies: InternalLoanPolicy[];
  addExternalLoanPolicy: (
    payload: Omit<InternalLoanPolicy, 'id'>,
  ) => InternalLoanPolicy;
  updateExternalLoanPolicy: (
    id: string,
    patch: Partial<Omit<InternalLoanPolicy, 'id'>>,
  ) => void;
  loanProducts: LoanProductConfig[];
  addLoanProduct: (payload: Omit<LoanProductConfig, 'id'>) => LoanProductConfig;
  updateLoanProduct: (
    id: string,
    patch: Partial<Omit<LoanProductConfig, 'id'>>,
  ) => void;
  dividendRatePercent: number;
  dividendPoolNaira: number;
  dividendAllocations: KadunaDividendAllocation[];
  payrollMonthLabel: string;
  staffPayroll: KadunaStaffPayrollRecord[];
  payrollStatutoryConfig: PayrollStatutoryConfig;
  updatePayrollStatutoryConfig: (patch: Partial<PayrollStatutoryConfig>) => void;
  addStaffPayrollRecord: (payload: {
    fullName: string;
    roleTitle: string;
    department: string;
    bankName: string;
    accountNumberMasked: string;
    basicSalaryNaira: number;
    housingAllowanceNaira: number;
    transportAllowanceNaira: number;
    coopThriftDeductionNaira: number;
  }) => KadunaStaffPayrollRecord;
  agmTitle: string;
  agmDate: string;
  agmVenue: string;
  agmResolutions: KadunaAgmResolution[];

  // Actions across Features #1 to #14
  addOrUpdateEnumeratedCooperative: (
    coop: Omit<KadunaCooperativeRecord, 'id' | 'enumerationCode' | 'totalMembers'> & { id?: string }
  ) => KadunaCooperativeRecord;
  importBulkCooperatives: (
    rows: Array<{
      name: string;
      cooperativeType: CooperativeCategory;
      lgaId: string;
      lgaName: string;
      wardId: string;
      wardName: string;
      physicalAddress: string;
      gpsLatitude: string;
      gpsLongitude: string;
      maleMembers: number;
      femaleMembers: number;
      shareCapitalNaira: number;
      totalSavingsNaira: number;
      primaryBankName: string;
      presidentName: string;
      presidentPhone: string;
    }>
  ) => number;
  updateRegistrationStage: (
    cooperativeId: string,
    stage: RegistrationStage,
    actorName?: string,
    remarks?: string
  ) => void;
  updateExecutiveTenure: (
    cooperativeId: string,
    trusteeId: string,
    tenureStartDate: string,
    tenureEndDate: string
  ) => void;
  payLevyInvoice: (
    invoiceId: string,
    channel: NonNullable<KadunaLevyInvoice['paymentChannel']>,
    bankName?: string,
    tellerNumber?: string,
    asTellerUploadPendingVerification?: boolean
  ) => void;
  createLevyInvoice: (payload: {
    cooperativeId: string;
    feeCategory: KadunaLevyInvoice['feeCategory'];
    amountNaira: number;
  }) => KadunaLevyInvoice;
  addStatutoryFeeCategory: (
    payload: Omit<StatutoryFeeCategory, 'id'>,
  ) => StatutoryFeeCategory;
  updateStatutoryFeeCategory: (
    id: string,
    patch: Partial<Omit<StatutoryFeeCategory, 'id'>>,
  ) => void;
  deleteStatutoryFeeCategory: (id: string) => void;
  verifyTellerInvoice: (invoiceId: string, verifierName?: string) => void;
  rejectLevyInvoice: (
    invoiceId: string,
    reasonCode: PaymentRejectionCode,
    remarks: string,
    asShortPaid?: boolean,
    shortfallBalanceNaira?: number
  ) => void;
  reuploadLevyEvidence: (
    invoiceId: string,
    bankName: string,
    tellerNumber: string
  ) => void;
  verifyMemberKyc: (memberId: string) => void;
  postSavingsWithdrawal: (payload: {
    memberId: string;
    amountNaira: number;
    channel: KadunaSavingsTransaction['channel'];
    narration: string;
    postedBy: string;
  }) => { ok: boolean; error?: string; tx?: KadunaSavingsTransaction };
  updateMemberWithdrawalRule: (
    memberId: string,
    rule: MemberWithdrawalRule,
  ) => void;
  castLoanCommitteeVote: (
    loanId: string,
    vote: Omit<LoanCommitteeVote, 'votedAt'>
  ) => { quorumReached: boolean; outcome: 'Pending' | 'Approved' | 'Rejected' | 'Returned' };
  updateAccountSubmissionStatus: (
    submissionId: string,
    status: AccountReturnStatus,
    reviewer: string,
    remarks: string
  ) => void;
  submitAnnualReturnFromCoopatrix: (payload: {
    financialYear: string;
    totalRevenueNaira: number;
    netSurplusNaira: number;
    totalAssetsNaira: number;
    memberSavingsNaira: number;
    loanPortfolioNaira: number;
    externalAuditorFirm: string;
    submittedBy: string;
  }) => KadunaAccountSubmission;
  updateCoopatrixSetup: (patch: Partial<CoopatrixSetupConfig>) => void;
  addMember: (
    member: Omit<
      KadunaCooperativeMember,
      'id' | 'memberNumber' | 'joinedDate' | 'regularSavingsBalanceNaira' | 'targetSavingsBalanceNaira' | 'activeLoanBalanceNaira'
    >
  ) => KadunaCooperativeMember;
  postSavingsDeposit: (payload: {
    memberId: string;
    accountType: KadunaSavingsTransaction['accountType'];
    channel: KadunaSavingsTransaction['channel'];
    amountNaira: number;
    narration: string;
    postedBy: string;
  }) => KadunaSavingsTransaction;
  applyForLoan: (payload: {
    memberId: string;
    productName: string;
    purpose: string;
    principalAmountNaira: number;
    annualInterestRatePercent: number;
    tenorMonths: number;
    guarantorOneName: string;
    guarantorTwoName: string;
    loanFundingSource?: LoanFundingSource;
    internalPolicyId?: string;
    internalPolicyName?: string;
    includeCompositeInsurance?: boolean;
    insuranceProvider?: string;
    insuranceRatePercent?: number;
    adminFeeMarkupPercent?: number;
  }) => KadunaLoanRecord;
  advanceLoanStatus: (
    loanId: string,
    nextStatus: KadunaLoanRecord['status']
  ) => void;
  postLoanRepayment: (loanId: string, installmentNumber: number) => void;
  runYearEndDividend: (
    ratePercent: number,
    defaultPayoutOption?: KadunaDividendAllocation['payoutOption']
  ) => void;
  updateMemberDividendOption: (
    memberId: string,
    payoutOption: KadunaDividendAllocation['payoutOption']
  ) => void;
  disburseDividends: () => void;
  runMonthlyPayroll: (monthLabel: string) => void;
  castAgmVote: (resolutionId: string, choice: 'Yes' | 'No' | 'Abstain') => void;
  resetKadunaDemo: () => void;
}

const INITIAL_COOPERATIVES: KadunaCooperativeRecord[] = [
  {
    id: 'COOP-NG-KD-2026-0001',
    enumerationCode: 'ENUM-KD-2026-00142',
    registrationNumber: 'KD-COOP-2026-00142',
    certificateControlNumber: 'CERT-NG-KD-2026-00142',
    name: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    cooperativeType: 'Multipurpose Cooperative',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-NORTH',
    lgaName: 'Kaduna North LGA',
    wardId: 'WRD-KDN-01',
    wardName: 'Unguwan Rimi Ward',
    physicalAddress: 'Plot 18 Tafawa Balewa Way, Unguwan Rimi GRA, Kaduna North',
    gpsLatitude: '10.5264° N',
    gpsLongitude: '7.4388° E',
    foundedYear: 2021,
    maleMembers: 84,
    femaleMembers: 112,
    youthMembers: 68,
    totalMembers: 196,
    shareCapitalNaira: 19600000,
    totalSavingsNaira: 48750000,
    activeLoanPortfolioNaira: 31400000,
    annualTurnoverNaira: 84200000,
    primaryBankName: 'First Bank of Nigeria',
    accountNumberMasked: '2034891204',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mallam Musa Abdullahi (Kaduna North Area Office)',
    enumeratedAt: '2026-11-18T09:30:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-24T14:15:00Z',
    areaOfficerReviewer: 'Mallam Musa Abdullahi (Area Officer, Kaduna North)',
    approvedByOfficer: 'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)',
    isGoldenThread: true,
    trustees: [
      {
        id: 'TR-KD-01',
        fullName: 'Alhaji Kabiru Bello',
        role: 'President',
        phone: '+234 803 412 8890',
        gender: 'Male',
        nationalIdNumber: '48192039481'
      },
      {
        id: 'TR-KD-02',
        fullName: 'Hajiya Amina Musa',
        role: 'General Secretary',
        phone: '+234 806 551 2309',
        gender: 'Female',
        nationalIdNumber: '59201847261'
      },
      {
        id: 'TR-KD-03',
        fullName: 'Mr. Yohanna Auta',
        role: 'Treasurer',
        phone: '+234 802 778 4512',
        gender: 'Male',
        nationalIdNumber: '62019483715'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0002',
    enumerationCode: 'ENUM-KD-2026-00143',
    registrationNumber: 'KD-COOP-2026-00143',
    certificateControlNumber: 'CERT-NG-KD-2026-00143',
    name: 'Samaru Agro-Allied & Ginger Farmers Cooperative Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-SABON',
    lgaName: 'Sabon Gari LGA',
    wardId: 'WRD-SBG-01',
    wardName: 'Samaru Ward',
    physicalAddress: 'Km 3 Sokoto Road, Opposite IAR Gate, Samaru, Zaria',
    gpsLatitude: '11.1582° N',
    gpsLongitude: '7.6481° E',
    foundedYear: 2019,
    maleMembers: 145,
    femaleMembers: 95,
    youthMembers: 90,
    totalMembers: 240,
    shareCapitalNaira: 24000000,
    totalSavingsNaira: 62400000,
    activeLoanPortfolioNaira: 44100000,
    annualTurnoverNaira: 118500000,
    primaryBankName: 'Jaiz Bank',
    accountNumberMasked: '0004819203',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Hajiya Halima Danjuma (Sabon Gari Area Office)',
    enumeratedAt: '2026-11-14T11:10:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-20T10:00:00Z',
    areaOfficerReviewer: 'Hajiya Halima Danjuma',
    approvedByOfficer: 'Alhaji Suleiman Abdulkadir',
    trustees: [
      {
        id: 'TR-KD-04',
        fullName: 'Alhaji Lawal Shehu',
        role: 'President',
        phone: '+234 803 998 1120',
        gender: 'Male',
        nationalIdNumber: '31920485712'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0003',
    enumerationCode: 'ENUM-KD-2026-00144',
    registrationNumber: 'KD-COOP-2026-00144',
    certificateControlNumber: 'CERT-NG-KD-2026-00144',
    name: 'Barnawa Women Micro-Credit & Thrift Society Ltd',
    cooperativeType: 'Thrift, Credit & SACCO',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-SOUTH',
    lgaName: 'Kaduna South LGA',
    wardId: 'WRD-KDS-01',
    wardName: 'Barnawa Ward',
    physicalAddress: 'No. 12 Chalawa Crescent, Barnawa Phase II, Kaduna South',
    gpsLatitude: '10.4718° N',
    gpsLongitude: '7.4310° E',
    foundedYear: 2022,
    maleMembers: 18,
    femaleMembers: 164,
    youthMembers: 74,
    totalMembers: 182,
    shareCapitalNaira: 14560000,
    totalSavingsNaira: 39200000,
    activeLoanPortfolioNaira: 27850000,
    annualTurnoverNaira: 53400000,
    primaryBankName: 'Zenith Bank',
    accountNumberMasked: '1019283746',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mrs. Grace Yakubu (Kaduna South Area Office)',
    enumeratedAt: '2026-11-16T14:40:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Area Officer Endorsed — Pending State Director Approval',
    areaOfficerReviewer: 'Mrs. Grace Yakubu',
    trustees: [
      {
        id: 'TR-KD-05',
        fullName: 'Mrs.Esther Luka Bako',
        role: 'President',
        phone: '+234 805 332 7104',
        gender: 'Female',
        nationalIdNumber: '74819203847'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0004',
    enumerationCode: 'ENUM-KD-2026-00145',
    registrationNumber: 'KD-COOP-2026-00145',
    certificateControlNumber: 'CERT-NG-KD-2026-00145',
    name: 'Sabon Tasha Artisans & Modern Agro-Processing Cooperative Ltd',
    cooperativeType: 'Artisans & Crafts Cooperative',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-CHIKUN',
    lgaName: 'Chikun LGA',
    wardId: 'WRD-CHK-01',
    wardName: 'Sabon Tasha Ward',
    physicalAddress: '44 Kachia Road, Opposite NNPC Junction, Sabon Tasha, Chikun',
    gpsLatitude: '10.4385° N',
    gpsLongitude: '7.4562° E',
    foundedYear: 2023,
    maleMembers: 92,
    femaleMembers: 58,
    youthMembers: 85,
    totalMembers: 150,
    shareCapitalNaira: 11250000,
    totalSavingsNaira: 24900000,
    activeLoanPortfolioNaira: 16400000,
    annualTurnoverNaira: 41200000,
    primaryBankName: 'United Bank for Africa (UBA)',
    accountNumberMasked: '2140982311',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mr.Bitrus Kazah (Chikun Area Office)',
    enumeratedAt: '2026-11-21T10:05:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Submitted — Pending Area Officer Review',
    trustees: [
      {
        id: 'TR-KD-06',
        fullName: 'Mr. Daniel Gaiya',
        role: 'President',
        phone: '+234 809 114 6628',
        gender: 'Male',
        nationalIdNumber: '83910293847'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0005',
    enumerationCode: 'ENUM-KD-2026-00146',
    registrationNumber: 'KD-COOP-2026-00146',
    certificateControlNumber: 'CERT-NG-KD-2026-00146',
    name: 'Rigachikun Dairy & Pastoralist Cooperative Society Ltd',
    cooperativeType: 'Dairy & Livestock Cooperative',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-IGABI',
    lgaName: 'Igabi LGA',
    wardId: 'WRD-IGB-01',
    wardName: 'Rigachikun Ward',
    physicalAddress: 'Km 14 Kaduna-Zaria Expressway, Rigachikun Milk Collection Hub',
    gpsLatitude: '10.6412° N',
    gpsLongitude: '7.4694° E',
    foundedYear: 2020,
    maleMembers: 118,
    femaleMembers: 86,
    youthMembers: 62,
    totalMembers: 204,
    shareCapitalNaira: 18360000,
    totalSavingsNaira: 34800000,
    activeLoanPortfolioNaira: 22900000,
    annualTurnoverNaira: 76500000,
    primaryBankName: 'Access Bank',
    accountNumberMasked: '0789123409',
    captureChannel: 'Bulk Excel/CSV Import',
    enumeratedByOfficer: 'Mallam Abubakar Sani (Igabi Area Office)',
    enumeratedAt: '2026-11-22T15:20:00Z',
    enumerationStatus: 'Imported via Bulk Upload',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-23T12:00:00Z',
    areaOfficerReviewer: 'Mallam Abubakar Sani',
    approvedByOfficer: 'Alhaji Suleiman Abdulkadir',
    trustees: [
      {
        id: 'TR-KD-07',
        fullName: 'Ardo Usman Jallo',
        role: 'President',
        phone: '+234 803 612 9044',
        gender: 'Male',
        nationalIdNumber: '91029384756'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0006',
    enumerationCode: 'ENUM-KD-2026-00147',
    registrationNumber: 'KD-COOP-2026-00147',
    certificateControlNumber: 'CERT-NG-KD-2026-00147',
    name: 'Kafanchan Highland Ginger & Honey Producers Cooperative Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-JEMAA',
    lgaName: "Jema'a LGA (Kafanchan)",
    wardId: 'WRD-JMA-01',
    wardName: 'Kafanchan A Ward',
    physicalAddress: 'No. 9 Emir Road, Near Kafanchan Main Market, Jema’a LGA',
    gpsLatitude: '9.5836° N',
    gpsLongitude: '8.2926° E',
    foundedYear: 2018,
    maleMembers: 162,
    femaleMembers: 148,
    youthMembers: 110,
    totalMembers: 310,
    shareCapitalNaira: 31000000,
    totalSavingsNaira: 74500000,
    activeLoanPortfolioNaira: 51200000,
    annualTurnoverNaira: 142000000,
    primaryBankName: 'Guaranty Trust Bank (GTBank)',
    accountNumberMasked: '0154892013',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mr. Sunday Kure (Kafanchan Zonal Office)',
    enumeratedAt: '2026-11-12T08:45:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-19T16:30:00Z',
    areaOfficerReviewer: 'Mr. Sunday Kure',
    approvedByOfficer: 'Alhaji Suleiman Abdulkadir',
    trustees: [
      {
        id: 'TR-KD-08',
        fullName: 'Chief Istifanus Gwamna',
        role: 'President',
        phone: '+234 802 339 8712',
        gender: 'Male',
        nationalIdNumber: '19283746501'
      }
    ]
  },
  {
    id: 'COOP-NG-KD-2026-0007',
    enumerationCode: 'ENUM-KD-2026-00148',
    registrationNumber: 'KD-COOP-2026-00148',
    certificateControlNumber: 'CERT-NG-KD-2026-00148',
    name: 'Tudun Wada Zaria Scholars & Staff Multipurpose Cooperative Ltd',
    cooperativeType: 'Thrift, Credit & SACCO',
    stateId: 'NG-KD',
    stateName: 'Kaduna State',
    lgaId: 'NG-KD-ZARIA',
    lgaName: 'Zaria LGA',
    wardId: 'WRD-ZAR-01',
    wardName: 'Tudun Wada Zaria Ward',
    physicalAddress: '15 Kofar Doka Hospital Road, Tudun Wada, Zaria',
    gpsLatitude: '11.0855° N',
    gpsLongitude: '7.7199° E',
    foundedYear: 2020,
    maleMembers: 104,
    femaleMembers: 88,
    youthMembers: 45,
    totalMembers: 192,
    shareCapitalNaira: 23040000,
    totalSavingsNaira: 56800000,
    activeLoanPortfolioNaira: 39400000,
    annualTurnoverNaira: 79300000,
    primaryBankName: 'First Bank of Nigeria',
    accountNumberMasked: '3091827364',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mallam Nuhu Bamalli (Zaria Area Office)',
    enumeratedAt: '2026-11-15T13:15:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-22T11:45:00Z',
    areaOfficerReviewer: 'Mallam Nuhu Bamalli',
    approvedByOfficer: 'Alhaji Suleiman Abdulkadir',
    trustees: [
      {
        id: 'TR-KD-09',
        fullName: 'Dr. Mahmud Aliyu',
        role: 'President',
        phone: '+234 803 700 4129',
        gender: 'Male',
        nationalIdNumber: '56473829102'
      }
    ]
  },
  {
    id: 'COOP-NG-LA-2026-0001',
    enumerationCode: 'ENUM-LA-2026-00018',
    registrationNumber: 'LA-COOP-2026-00018',
    certificateControlNumber: 'CERT-NG-LA-2026-00018',
    name: 'Lagos Island Tech & Artisans Multipurpose Cooperative Ltd',
    cooperativeType: 'Multipurpose Cooperative',
    stateId: 'NG-LA',
    stateName: 'Lagos State',
    lgaId: 'NG-LA-IKEJA',
    lgaName: 'Ikeja LGA',
    wardId: 'WRD-IKJ-01',
    wardName: 'Alausa Ward',
    physicalAddress: '12 Obafemi Awolowo Way, Alausa, Ikeja',
    gpsLatitude: '6.6018° N',
    gpsLongitude: '3.3515° E',
    foundedYear: 2020,
    maleMembers: 140,
    femaleMembers: 165,
    youthMembers: 110,
    totalMembers: 305,
    shareCapitalNaira: 32000000,
    totalSavingsNaira: 78500000,
    activeLoanPortfolioNaira: 46200000,
    annualTurnoverNaira: 124000000,
    primaryBankName: 'Access Bank Plc',
    accountNumberMasked: '0048291032',
    captureChannel: 'Self-Service Portal',
    enumeratedByOfficer: 'Mr. Segun Adebayo (Ikeja Area Office)',
    enumeratedAt: '2026-11-10T10:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-19T11:30:00Z',
    areaOfficerReviewer: 'Mr. Segun Adebayo',
    approvedByOfficer: 'Mrs. Folake Balogun',
    trustees: [
      { id: 'TR-LA-01', fullName: 'Mr. Babatunde Ojo', role: 'President', phone: '+234 802 333 1100', gender: 'Male', nationalIdNumber: '77182930112' }
    ]
  },
  {
    id: 'COOP-NG-FCT-2026-0001',
    enumerationCode: 'ENUM-FCT-2026-00009',
    registrationNumber: 'FCT-COOP-2026-00009',
    certificateControlNumber: 'CERT-NG-FCT-2026-00009',
    name: 'Abuja Civil Servants Thrift & Credit Cooperative Society Ltd',
    cooperativeType: 'Thrift, Credit & SACCO',
    stateId: 'NG-FCT',
    stateName: 'Federal Capital Territory (Abuja)',
    lgaId: 'NG-FCT-AMAC',
    lgaName: 'Abuja Municipal (AMAC) LGA',
    wardId: 'WRD-AMC-01',
    wardName: 'Garki Ward',
    physicalAddress: 'Area 11, Garki, Abuja',
    gpsLatitude: '9.0579° N',
    gpsLongitude: '7.4951° E',
    foundedYear: 2019,
    maleMembers: 210,
    femaleMembers: 190,
    youthMembers: 85,
    totalMembers: 400,
    shareCapitalNaira: 45000000,
    totalSavingsNaira: 112000000,
    activeLoanPortfolioNaira: 74000000,
    annualTurnoverNaira: 168000000,
    primaryBankName: 'Zenith Bank',
    accountNumberMasked: '1019283746',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mrs. Hauwa Bello (AMAC Area Office)',
    enumeratedAt: '2026-11-12T09:15:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-20T16:00:00Z',
    areaOfficerReviewer: 'Mrs. Hauwa Bello',
    approvedByOfficer: 'Alhaji Musa Abdullahi',
    trustees: [
      { id: 'TR-FCT-01', fullName: 'Mrs. Ngozi Okafor', role: 'President', phone: '+234 803 555 0199', gender: 'Female', nationalIdNumber: '88291029384' }
    ]
  },
  {
    id: 'COOP-NG-KN-2026-0001',
    enumerationCode: 'ENUM-KN-2026-00021',
    registrationNumber: 'KN-COOP-2026-00021',
    certificateControlNumber: 'CERT-NG-KN-2026-00021',
    name: 'Kano Groundnut & Grains Aggregation Cooperative Society',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'NG-KN',
    stateName: 'Kano State',
    lgaId: 'NG-KN-NASARAWA',
    lgaName: 'Nasarawa LGA',
    wardId: 'WRD-NSR-01',
    wardName: 'Nasarawa GRA Ward',
    physicalAddress: 'Dawanau Market Road, Nasarawa, Kano',
    gpsLatitude: '12.0022° N',
    gpsLongitude: '8.5920° E',
    foundedYear: 2022,
    maleMembers: 160,
    femaleMembers: 95,
    youthMembers: 90,
    totalMembers: 255,
    shareCapitalNaira: 18500000,
    totalSavingsNaira: 39400000,
    activeLoanPortfolioNaira: 22000000,
    annualTurnoverNaira: 96000000,
    primaryBankName: 'First Bank of Nigeria',
    accountNumberMasked: '2049182736',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Alhaji Sani Danladi (Nasarawa Office)',
    enumeratedAt: '2026-11-14T11:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Area Officer Endorsed — Pending State Director Approval',
    areaOfficerReviewer: 'Alhaji Sani Danladi',
    trustees: [
      { id: 'TR-KN-01', fullName: 'Alhaji Yusuf Bayero', role: 'President', phone: '+234 803 777 8899', gender: 'Male', nationalIdNumber: '33918273645' }
    ]
  },
  {
    id: 'COOP-KE-NBO-2026-0001',
    enumerationCode: 'ENUM-KE-2026-00101',
    registrationNumber: 'KE-COOP-2026-00101',
    certificateControlNumber: 'CERT-KE-NBO-2026-00101',
    name: 'Nairobi Greenbelt Dairy & SACCO Society Ltd',
    cooperativeType: 'Thrift, Credit & SACCO',
    stateId: 'KE-NBO',
    stateName: 'Nairobi County',
    lgaId: 'KE-NBO-WESTLANDS',
    lgaName: 'Westlands Sub-County',
    wardId: 'WRD-WST-01',
    wardName: 'Parklands / Highridge Ward',
    physicalAddress: 'Waiyaki Way, Westlands, Nairobi',
    gpsLatitude: '1.2647° S',
    gpsLongitude: '36.8019° E',
    foundedYear: 2018,
    maleMembers: 180,
    femaleMembers: 215,
    youthMembers: 120,
    totalMembers: 395,
    shareCapitalNaira: 28000000,
    totalSavingsNaira: 64000000,
    activeLoanPortfolioNaira: 42500000,
    annualTurnoverNaira: 98000000,
    primaryBankName: 'Co-operative Bank of Kenya',
    accountNumberMasked: '0112938475',
    captureChannel: 'Self-Service Portal',
    enumeratedByOfficer: 'Ms. Grace Wanjiku (Westlands Sub-County)',
    enumeratedAt: '2026-11-16T08:45:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-23T12:15:00Z',
    areaOfficerReviewer: 'Ms. Grace Wanjiku',
    approvedByOfficer: 'Mr. Peter Kamau',
    trustees: [
      { id: 'TR-KE-01', fullName: 'Mrs. Maryanne Wambui', role: 'President', phone: '+254 722 889 100', gender: 'Female', nationalIdNumber: '28391042' }
    ]
  },
  {
    id: 'COOP-KE-KSM-2026-0001',
    enumerationCode: 'ENUM-KE-2026-00104',
    registrationNumber: 'KE-COOP-2026-00104',
    certificateControlNumber: 'CERT-KE-KSM-2026-00104',
    name: 'Lake Victoria Fisherfolk & Rice Growers Cooperative Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'KE-KSM',
    stateName: 'Kisumu County',
    lgaId: 'KE-KSM-CENTRAL',
    lgaName: 'Kisumu Central Sub-County',
    wardId: 'WRD-KSMC-01',
    wardName: 'Milimani Ward',
    physicalAddress: 'Oginga Odinga Street, Kisumu',
    gpsLatitude: '0.0917° S',
    gpsLongitude: '34.7680° E',
    foundedYear: 2021,
    maleMembers: 112,
    femaleMembers: 128,
    youthMembers: 74,
    totalMembers: 240,
    shareCapitalNaira: 14500000,
    totalSavingsNaira: 31200000,
    activeLoanPortfolioNaira: 18400000,
    annualTurnoverNaira: 54000000,
    primaryBankName: 'KCB Bank Kenya',
    accountNumberMasked: '1102938411',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mr. George Otieno (Kisumu Central)',
    enumeratedAt: '2026-11-17T10:30:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Area Officer Endorsed — Pending State Director Approval',
    areaOfficerReviewer: 'Mr. George Otieno',
    trustees: [
      { id: 'TR-KE-02', fullName: 'Mr. Samuel Omondi', role: 'President', phone: '+254 733 412 550', gender: 'Male', nationalIdNumber: '24910234' }
    ]
  },
  {
    id: 'COOP-GH-AS-2026-0001',
    enumerationCode: 'ENUM-GH-2026-00042',
    registrationNumber: 'GH-COOP-2026-00042',
    certificateControlNumber: 'CERT-GH-AS-2026-00042',
    name: 'Kumasi Golden Cocoa Farmers Cooperative Union',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'GH-AS',
    stateName: 'Ashanti Region',
    lgaId: 'GH-AS-KUMASI',
    lgaName: 'Kumasi Metropolitan District',
    wardId: 'WRD-KMA-01',
    wardName: 'Adum Electoral Area',
    physicalAddress: 'Prempeh II Street, Adum, Kumasi',
    gpsLatitude: '6.6885° N',
    gpsLongitude: '1.6244° W',
    foundedYear: 2019,
    maleMembers: 230,
    femaleMembers: 185,
    youthMembers: 95,
    totalMembers: 415,
    shareCapitalNaira: 21000000,
    totalSavingsNaira: 52000000,
    activeLoanPortfolioNaira: 29500000,
    annualTurnoverNaira: 112000000,
    primaryBankName: 'GCB Bank Ghana',
    accountNumberMasked: '6019283741',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mrs. Abena Boateng (Kumasi District)',
    enumeratedAt: '2026-11-15T14:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-21T09:45:00Z',
    areaOfficerReviewer: 'Mrs. Akosua Osei',
    approvedByOfficer: 'Mrs. Abena Boateng',
    trustees: [
      { id: 'TR-GH-01', fullName: 'Nana Yaw Oppong', role: 'President', phone: '+233 24 550 1122', gender: 'Male', nationalIdNumber: 'GHA-8829102-1' }
    ]
  },
  {
    id: 'COOP-GH-AA-2026-0001',
    enumerationCode: 'ENUM-GH-2026-00045',
    registrationNumber: 'GH-COOP-2026-00045',
    certificateControlNumber: 'CERT-GH-AA-2026-00045',
    name: 'Osu Women Shea & Crafts Marketing Cooperative',
    cooperativeType: 'Women & Youth Enterprise Cooperative',
    stateId: 'GH-AA',
    stateName: 'Greater Accra Region',
    lgaId: 'GH-AA-ACCRA',
    lgaName: 'Accra Metropolitan District',
    wardId: 'WRD-AMA-01',
    wardName: 'Osu Klottey Electoral Area',
    physicalAddress: 'Oxford Street, Osu, Accra',
    gpsLatitude: '5.5560° N',
    gpsLongitude: '0.1820° W',
    foundedYear: 2023,
    maleMembers: 18,
    femaleMembers: 142,
    youthMembers: 88,
    totalMembers: 160,
    shareCapitalNaira: 8400000,
    totalSavingsNaira: 19600000,
    activeLoanPortfolioNaira: 9200000,
    annualTurnoverNaira: 34000000,
    primaryBankName: 'Ecobank Ghana',
    accountNumberMasked: '1440291823',
    captureChannel: 'Self-Service Portal',
    enumeratedByOfficer: 'Mr. Kofi Mensah (Accra Metro)',
    enumeratedAt: '2026-11-18T11:20:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Submitted — Pending Area Officer Review',
    trustees: [
      { id: 'TR-GH-02', fullName: 'Ms. Efua Sutherland', role: 'President', phone: '+233 20 882 9910', gender: 'Female', nationalIdNumber: 'GHA-9910293-4' }
    ]
  },
  {
    id: 'COOP-EG-C-2026-0001',
    enumerationCode: 'ENUM-EG-2026-00011',
    registrationNumber: 'EG-COOP-2026-00011',
    certificateControlNumber: 'CERT-EG-C-2026-00011',
    name: 'Delta Nile Agro-Processing Cooperative Society',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'EG-C',
    stateName: 'Cairo Governorate',
    lgaId: 'EG-C-MAADI',
    lgaName: 'Maadi Markaz / District',
    wardId: 'WRD-MAD-01',
    wardName: 'Degla Shiyakha',
    physicalAddress: 'Road 9, Maadi, Cairo',
    gpsLatitude: '29.9602° N',
    gpsLongitude: '31.2569° E',
    foundedYear: 2020,
    maleMembers: 155,
    femaleMembers: 125,
    youthMembers: 70,
    totalMembers: 280,
    shareCapitalNaira: 24000000,
    totalSavingsNaira: 58000000,
    activeLoanPortfolioNaira: 31000000,
    annualTurnoverNaira: 89000000,
    primaryBankName: 'National Bank of Egypt',
    accountNumberMasked: '3091827364',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Eng. Karim Hassan (Maadi Desk)',
    enumeratedAt: '2026-11-14T10:15:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-22T15:00:00Z',
    areaOfficerReviewer: 'Eng. Karim Hassan',
    approvedByOfficer: 'Dr. Tarek El-Masry',
    trustees: [
      { id: 'TR-EG-01', fullName: 'Mr. Ahmed Mansour', role: 'President', phone: '+20 100 554 3210', gender: 'Male', nationalIdNumber: '29004120101234' }
    ]
  },
  {
    id: 'COOP-SN-DK-2026-0001',
    enumerationCode: 'ENUM-SN-2026-00015',
    registrationNumber: 'SN-COOP-2026-00015',
    certificateControlNumber: 'CERT-SN-DK-2026-00015',
    name: 'Coopérative Agricole Teranga de Dakar',
    cooperativeType: 'Multipurpose Cooperative',
    stateId: 'SN-DK',
    stateName: 'Dakar Région',
    lgaId: 'SN-DK-PLATEAU',
    lgaName: 'Dakar-Plateau Département',
    wardId: 'WRD-PLT-01',
    wardName: 'Commune de Dakar-Plateau',
    physicalAddress: 'Avenue Léopold Sédar Senghor, Dakar',
    gpsLatitude: '14.6708° N',
    gpsLongitude: '17.4380° W',
    foundedYear: 2021,
    maleMembers: 92,
    femaleMembers: 138,
    youthMembers: 80,
    totalMembers: 230,
    shareCapitalNaira: 16500000,
    totalSavingsNaira: 41000000,
    activeLoanPortfolioNaira: 22500000,
    annualTurnoverNaira: 67000000,
    primaryBankName: 'CBAO Groupe Attijariwafa',
    accountNumberMasked: '0029182734',
    captureChannel: 'Self-Service Portal',
    enumeratedByOfficer: 'Mme. Aminata Ndiaye (Dakar-Plateau)',
    enumeratedAt: '2026-11-16T12:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-24T10:00:00Z',
    areaOfficerReviewer: 'Mme. Aminata Ndiaye',
    approvedByOfficer: 'M. Moussa Diop',
    trustees: [
      { id: 'TR-SN-01', fullName: 'Mme. Fatou Sall', role: 'President', phone: '+221 77 332 1190', gender: 'Female', nationalIdNumber: 'SN-1988-0412' }
    ]
  },
  {
    id: 'COOP-TZ-DSM-2026-0001',
    enumerationCode: 'ENUM-TZ-2026-00027',
    registrationNumber: 'TZ-COOP-2026-00027',
    certificateControlNumber: 'CERT-TZ-DSM-2026-00027',
    name: 'Kilimanjaro & Ilala AMCOS Cooperative Society',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'TZ-DSM',
    stateName: 'Dar es Salaam Region',
    lgaId: 'TZ-DSM-ILALA',
    lgaName: 'Ilala District (Wilaya)',
    wardId: 'WRD-ILL-01',
    wardName: 'Kariakoo Kata',
    physicalAddress: 'Uhuru Street, Ilala, Dar es Salaam',
    gpsLatitude: '6.8161° S',
    gpsLongitude: '39.2804° E',
    foundedYear: 2020,
    maleMembers: 145,
    femaleMembers: 135,
    youthMembers: 65,
    totalMembers: 280,
    shareCapitalNaira: 19000000,
    totalSavingsNaira: 46500000,
    activeLoanPortfolioNaira: 27000000,
    annualTurnoverNaira: 79000000,
    primaryBankName: 'CRDB Bank Tanzania',
    accountNumberMasked: '0152938471',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mr. Juma Mussa (Ilala Wilaya)',
    enumeratedAt: '2026-11-17T09:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-23T14:20:00Z',
    areaOfficerReviewer: 'Mr. Juma Mussa',
    approvedByOfficer: 'Mrs. Neema Mwambene',
    trustees: [
      { id: 'TR-TZ-01', fullName: 'Mr. Hassan Bakari', role: 'President', phone: '+255 754 881 200', gender: 'Male', nationalIdNumber: '19850312-14102' }
    ]
  },
  {
    id: 'COOP-RW-KGL-2026-0001',
    enumerationCode: 'ENUM-RW-2026-00031',
    registrationNumber: 'RW-COOP-2026-00031',
    certificateControlNumber: 'CERT-RW-KGL-2026-00031',
    name: 'Kigali Umurenge Coffee & SACCO Cooperative',
    cooperativeType: 'Thrift, Credit & SACCO',
    stateId: 'RW-KGL',
    stateName: 'Kigali City',
    lgaId: 'RW-KGL-GASABO',
    lgaName: 'Gasabo District',
    wardId: 'WRD-GSB-01',
    wardName: 'Kimihurura Sector',
    physicalAddress: 'KG 7 Ave, Kimihurura, Kigali',
    gpsLatitude: '1.9536° S',
    gpsLongitude: '30.0928° E',
    foundedYear: 2019,
    maleMembers: 165,
    femaleMembers: 195,
    youthMembers: 105,
    totalMembers: 360,
    shareCapitalNaira: 22500000,
    totalSavingsNaira: 54000000,
    activeLoanPortfolioNaira: 33000000,
    annualTurnoverNaira: 91000000,
    primaryBankName: 'Bank of Kigali',
    accountNumberMasked: '0004192837',
    captureChannel: 'Self-Service Portal',
    enumeratedByOfficer: 'Ms. Aline Uwimana (Gasabo District)',
    enumeratedAt: '2026-11-18T08:30:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-24T11:10:00Z',
    areaOfficerReviewer: 'Ms. Aline Uwimana',
    approvedByOfficer: 'Mr. Jean-Paul Habimana',
    trustees: [
      { id: 'TR-RW-01', fullName: 'Mrs. Claudine Mukamana', role: 'President', phone: '+250 788 441 900', gender: 'Female', nationalIdNumber: '1198670041928' }
    ]
  },
  {
    id: 'COOP-LS-MSU-2026-0001',
    enumerationCode: 'ENUM-LS-2026-00012',
    registrationNumber: 'LS-COOP-2026-00012',
    certificateControlNumber: 'CERT-LS-MSU-2026-00012',
    name: 'Maluti Highland Wool, Mohair & SACCO Cooperative Ltd',
    cooperativeType: 'Agricultural & Produce Cooperative',
    stateId: 'LS-MSU',
    stateName: 'Maseru District',
    lgaId: 'LS-MSU-CENTRAL',
    lgaName: 'Maseru Central Constituency',
    wardId: 'WRD-MSU-01',
    wardName: 'Maseru Urban Community Council',
    physicalAddress: 'Kingsway Road, Maseru Central',
    gpsLatitude: '29.3167° S',
    gpsLongitude: '27.4833° E',
    foundedYear: 2020,
    maleMembers: 120,
    femaleMembers: 145,
    youthMembers: 60,
    totalMembers: 265,
    shareCapitalNaira: 15500000,
    totalSavingsNaira: 38000000,
    activeLoanPortfolioNaira: 21000000,
    annualTurnoverNaira: 62000000,
    primaryBankName: 'Standard Lesotho Bank',
    accountNumberMasked: '9080012345',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Mr. Teboho Mohapi (Maseru Central)',
    enumeratedAt: '2026-11-18T10:00:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-24T13:00:00Z',
    areaOfficerReviewer: 'Mr. Teboho Mohapi',
    approvedByOfficer: 'Mrs. Lineo Mokoena',
    trustees: [
      { id: 'TR-LS-01', fullName: 'Mr. Rethabile Molefe', role: 'President', phone: '+266 5888 2200', gender: 'Male', nationalIdNumber: 'LS-9920183' }
    ]
  },
  {
    id: 'COOP-BW-SE-2026-0001',
    enumerationCode: 'ENUM-BW-2026-00019',
    registrationNumber: 'BW-COOP-2026-00019',
    certificateControlNumber: 'CERT-BW-SE-2026-00019',
    name: 'Gaborone Cattle & AMCU Marketing Cooperative Society',
    cooperativeType: 'Dairy & Livestock Cooperative',
    stateId: 'BW-SE',
    stateName: 'South-East District (Gaborone)',
    lgaId: 'BW-SE-GAB',
    lgaName: 'Gaborone Sub-District',
    wardId: 'WRD-GAB-01',
    wardName: 'Gaborone Central Ward',
    physicalAddress: 'Plot 42, Main Mall, Gaborone',
    gpsLatitude: '24.6282° S',
    gpsLongitude: '25.9231° E',
    foundedYear: 2019,
    maleMembers: 150,
    femaleMembers: 110,
    youthMembers: 55,
    totalMembers: 260,
    shareCapitalNaira: 21000000,
    totalSavingsNaira: 49500000,
    activeLoanPortfolioNaira: 28000000,
    annualTurnoverNaira: 88000000,
    primaryBankName: 'First National Bank Botswana',
    accountNumberMasked: '6209182736',
    captureChannel: 'Area Officer Field Tablet',
    enumeratedByOfficer: 'Ms. Lorato Sekgoma (Gaborone Sub-District)',
    enumeratedAt: '2026-11-19T09:15:00Z',
    enumerationStatus: 'Enumerated & Verified',
    registrationStage: 'Approved & Certificate Issued',
    certificateIssuedAt: '2026-11-25T10:30:00Z',
    areaOfficerReviewer: 'Ms. Lorato Sekgoma',
    approvedByOfficer: 'Mr. Kabelo Kgosi',
    trustees: [
      { id: 'TR-BW-01', fullName: 'Mr. Tshepo Mogae', role: 'President', phone: '+267 71 334 550', gender: 'Male', nationalIdNumber: 'BW-44102938' }
    ]
  }
];

const INITIAL_STATUTORY_FEE_CATEGORIES: StatutoryFeeCategory[] = [
  {
    id: 'FEE-CAT-01',
    name: 'Annual Regulatory Supervision & Audit Levy',
    defaultAmount: 125000,
    frequency: 'Annual',
    isActive: true,
  },
  {
    id: 'FEE-CAT-02',
    name: 'Cooperative Registration & Name Reservation Fee',
    defaultAmount: 50000,
    frequency: 'One-Time',
    isActive: true,
  },
  {
    id: 'FEE-CAT-03',
    name: 'Certificate Issuance & Seal Duty',
    defaultAmount: 25000,
    frequency: 'Per Request',
    isActive: true,
  },
  {
    id: 'FEE-CAT-04',
    name: 'Bye-Law Amendment & Filing Fee',
    defaultAmount: 35000,
    frequency: 'Per Filing',
    isActive: true,
  },
];

const INITIAL_LEVY_INVOICES: KadunaLevyInvoice[] = [
  {
    id: 'INV-KD-2026-001',
    invoiceNumber: 'CP-KD-2026-8841',
    cooperativeId: 'COOP-NG-KD-2026-0001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    lgaId: 'NG-KD-NORTH',
    lgaName: 'Kaduna North',
    feeCategory: 'Cooperative Registration & Name Reservation Fee',
    amountNaira: 50000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'COOPAY-NG-KD-9948120',
    receiptNumber: 'RCP-KD-2026-00412',
    bankName: 'First Bank of Nigeria',
    issuedAt: '2026-11-19T10:00:00Z',
    paidAt: '2026-11-19T10:14:22Z'
  },
  {
    id: 'INV-KD-2026-002',
    invoiceNumber: 'CP-KD-2026-8894',
    cooperativeId: 'COOP-NG-KD-2026-0001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    lgaId: 'NG-KD-NORTH',
    lgaName: 'Kaduna North',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 125000,
    status: 'Pending Payment',
    issuedAt: '2026-11-28T09:00:00Z'
  },
  {
    id: 'INV-KD-2026-003',
    invoiceNumber: 'CP-KD-2026-8790',
    cooperativeId: 'COOP-NG-KD-2026-0002',
    cooperativeName: 'Samaru Agro-Allied & Ginger Farmers Cooperative Ltd',
    lgaId: 'NG-KD-SGARI',
    lgaName: 'Sabon Gari',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 150000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Card Checkout',
    paymentReference: 'COOPAY-NG-KD-9912044',
    receiptNumber: 'RCP-KD-2026-00389',
    bankName: 'Jaiz Bank',
    issuedAt: '2026-11-15T08:30:00Z',
    paidAt: '2026-11-16T14:20:00Z'
  },
  {
    id: 'INV-KD-2026-004',
    invoiceNumber: 'CP-KD-2026-8812',
    cooperativeId: 'COOP-NG-KD-2026-0006',
    cooperativeName: 'Kafanchan Highland Ginger & Honey Producers Cooperative Ltd',
    lgaId: 'NG-KD-JEMAA',
    lgaName: "Jema'a (Kafanchan)",
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 185000,
    status: 'Paid & Verified',
    paymentChannel: 'Bank Branch Teller Upload',
    paymentReference: 'TELLER-GTB-4481920',
    receiptNumber: 'RCP-KD-2026-00398',
    bankName: 'Guaranty Trust Bank (GTBank)',
    tellerNumber: 'GTB-KD-8839201',
    issuedAt: '2026-11-18T11:00:00Z',
    paidAt: '2026-11-20T09:45:00Z'
  },
  {
    id: 'INV-KD-2026-005',
    invoiceNumber: 'CP-KD-2026-8860',
    cooperativeId: 'COOP-NG-KD-2026-0003',
    cooperativeName: 'Barnawa Women Micro-Credit & Thrift Society Ltd',
    lgaId: 'NG-KD-SOUTH',
    lgaName: 'Kaduna South',
    feeCategory: 'Cooperative Registration & Name Reservation Fee',
    amountNaira: 50000,
    status: 'Bank Teller Evidence Uploaded',
    paymentChannel: 'Bank Branch Teller Upload',
    paymentReference: 'TELLER-ZEN-7719204',
    bankName: 'Zenith Bank',
    tellerNumber: 'ZEN-BARNAWA-119203',
    issuedAt: '2026-11-25T13:15:00Z',
    paidAt: '2026-11-26T15:10:00Z'
  },
  {
    id: 'INV-LA-2026-001',
    invoiceNumber: 'CP-LA-2026-1001',
    cooperativeId: 'COOP-NG-LA-2026-0001',
    cooperativeName: 'Lagos Island Tech & Artisans Multipurpose Cooperative Ltd',
    lgaId: 'NG-LA-IKEJA',
    lgaName: 'Ikeja LGA',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 150000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'PSK-LA-9910293',
    issuedAt: '2026-11-18T09:00:00Z',
    paidAt: '2026-11-18T09:05:00Z'
  },
  {
    id: 'INV-KE-2026-001',
    invoiceNumber: 'CP-KE-2026-2001',
    cooperativeId: 'COOP-KE-NBO-2026-0001',
    cooperativeName: 'Nairobi Greenbelt Dairy & SACCO Society Ltd',
    lgaId: 'KE-NBO-WESTLANDS',
    lgaName: 'Westlands Sub-County',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 95000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'PSK-KE-4410291',
    issuedAt: '2026-11-20T10:00:00Z',
    paidAt: '2026-11-20T10:08:00Z'
  },
  {
    id: 'INV-GH-2026-001',
    invoiceNumber: 'CP-GH-2026-3001',
    cooperativeId: 'COOP-GH-AS-2026-0001',
    cooperativeName: 'Kumasi Golden Cocoa Farmers Cooperative Union',
    lgaId: 'GH-AS-KUMASI',
    lgaName: 'Kumasi Metropolitan District',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 80000,
    status: 'Pending Payment',
    issuedAt: '2026-11-22T09:00:00Z'
  },
  {
    id: 'INV-EG-2026-001',
    invoiceNumber: 'CP-EG-2026-4001',
    cooperativeId: 'COOP-EG-C-2026-0001',
    cooperativeName: 'Delta Nile Agro-Processing Cooperative Society',
    lgaId: 'EG-C-MAADI',
    lgaName: 'Maadi Markaz / District',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 110000,
    status: 'Paid & Verified',
    paymentChannel: 'Bank Branch Teller Upload',
    paymentReference: 'NBE-EG-771201',
    issuedAt: '2026-11-21T11:00:00Z',
    paidAt: '2026-11-21T14:30:00Z'
  },
  {
    id: 'INV-SN-2026-001',
    invoiceNumber: 'CP-SN-2026-5001',
    cooperativeId: 'COOP-SN-DK-2026-0001',
    cooperativeName: 'Coopérative Agricole Teranga de Dakar',
    lgaId: 'SN-DK-PLATEAU',
    lgaName: 'Dakar-Plateau Département',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 75000,
    status: 'Pending Payment',
    issuedAt: '2026-11-23T08:00:00Z'
  },
  {
    id: 'INV-TZ-2026-001',
    invoiceNumber: 'CP-TZ-2026-6001',
    cooperativeId: 'COOP-TZ-DSM-2026-0001',
    cooperativeName: 'Kilimanjaro & Ilala AMCOS Cooperative Society',
    lgaId: 'TZ-DSM-ILALA',
    lgaName: 'Ilala District (Wilaya)',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 90000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'PSK-TZ-882910',
    issuedAt: '2026-11-22T12:00:00Z',
    paidAt: '2026-11-22T12:12:00Z'
  },
  {
    id: 'INV-RW-2026-001',
    invoiceNumber: 'CP-RW-2026-7001',
    cooperativeId: 'COOP-RW-KGL-2026-0001',
    cooperativeName: 'Kigali Umurenge Coffee & SACCO Cooperative',
    lgaId: 'RW-KGL-GASABO',
    lgaName: 'Gasabo District',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 85000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'PSK-RW-551029',
    issuedAt: '2026-11-24T09:00:00Z',
    paidAt: '2026-11-24T09:07:00Z'
  },
  {
    id: 'INV-LS-2026-001',
    invoiceNumber: 'CP-LS-2026-8001',
    cooperativeId: 'COOP-LS-MSU-2026-0001',
    cooperativeName: 'Maluti Highland Wool, Mohair & SACCO Cooperative Ltd',
    lgaId: 'LS-MSU-CENTRAL',
    lgaName: 'Maseru Central Constituency',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 45000,
    status: 'Paid & Verified',
    paymentChannel: 'CooPay Online Instant Transfer',
    paymentReference: 'PSK-LS-772109',
    issuedAt: '2026-11-24T10:00:00Z',
    paidAt: '2026-11-24T10:06:00Z'
  },
  {
    id: 'INV-BW-2026-001',
    invoiceNumber: 'CP-BW-2026-9001',
    cooperativeId: 'COOP-BW-SE-2026-0001',
    cooperativeName: 'Gaborone Cattle & AMCU Marketing Cooperative Society',
    lgaId: 'BW-SE-GAB',
    lgaName: 'Gaborone Sub-District',
    feeCategory: 'Annual Regulatory Supervision & Audit Levy',
    amountNaira: 65000,
    status: 'Pending Payment',
    issuedAt: '2026-11-25T09:00:00Z'
  }
];

const INITIAL_ACCOUNT_SUBMISSIONS: KadunaAccountSubmission[] = [
  {
    id: 'AS-KD-2026-001',
    submissionRef: 'RET-KD-2026-00142',
    cooperativeId: 'COOP-NG-KD-2026-0001',
    cooperativeName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    lgaId: 'NG-KD-NORTH',
    lgaName: 'Kaduna North',
    wardName: 'Unguwan Rimi',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 84200000,
    netSurplusNaira: 14850000,
    totalAssetsNaira: 102400000,
    memberSavingsNaira: 48750000,
    loanPortfolioNaira: 31400000,
    externalAuditorFirm: 'Danladi, Bako & Co. (Chartered Accountants, Kaduna)',
    submittedBy: 'Mr. Yohanna Auta (Treasurer)',
    submittedAt: '2026-11-28T16:40:00Z',
    status: 'Under Review',
    regulatorReviewer: 'Hajiya Zainab Lawal (Chief Cooperative Auditor, Kaduna)',
    regulatorRemarks: 'Trial balance and audited surplus schedule match Coopatrix ledger extract.',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-KD-2026-002',
    submissionRef: 'RET-KD-2026-00143',
    cooperativeId: 'COOP-NG-KD-2026-0002',
    cooperativeName: 'Samaru Agro-Allied & Ginger Farmers Cooperative Ltd',
    lgaId: 'NG-KD-SGARI',
    lgaName: 'Sabon Gari',
    wardName: 'Samaru',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 118500000,
    netSurplusNaira: 21400000,
    totalAssetsNaira: 138900000,
    memberSavingsNaira: 62400000,
    loanPortfolioNaira: 44100000,
    externalAuditorFirm: 'Ahmadu Bello Consulting & Audit Partners, Zaria',
    submittedBy: 'Alhaji Lawal Shehu (President)',
    submittedAt: '2026-11-21T11:20:00Z',
    status: 'Accepted',
    regulatorReviewer: 'Alhaji Suleiman Abdulkadir (Director of Cooperatives)',
    regulatorRemarks: 'Statutory reserve appropriation (25%) and audit certificate verified.',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-KD-2026-003',
    submissionRef: 'RET-KD-2026-00146',
    cooperativeId: 'COOP-NG-KD-2026-0005',
    cooperativeName: 'Rigachikun Dairy & Pastoralist Cooperative Society Ltd',
    lgaId: 'NG-KD-IGABI',
    lgaName: 'Igabi',
    wardName: 'Rigachikun',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 76500000,
    netSurplusNaira: 9800000,
    totalAssetsNaira: 81200000,
    memberSavingsNaira: 34800000,
    loanPortfolioNaira: 22900000,
    externalAuditorFirm: 'Arewa Audit & Advisory Services, Kaduna',
    submittedBy: 'Ardo Usman Jallo (President)',
    submittedAt: '2026-11-25T14:05:00Z',
    status: 'Queried',
    regulatorReviewer: 'Hajiya Zainab Lawal (Chief Cooperative Auditor, Kaduna)',
    regulatorRemarks: 'Please attach signed cold-chain equipment depreciation schedule for Rigachikun collection hub.',
    sourceChannel: 'CooPHuB Portal Upload'
  },
  {
    id: 'AS-KD-2026-004',
    submissionRef: 'RET-KD-2026-00147',
    cooperativeId: 'COOP-NG-KD-2026-0006',
    cooperativeName: 'Kafanchan Highland Ginger & Honey Producers Cooperative Ltd',
    lgaId: 'NG-KD-JEMAA',
    lgaName: "Jema'a (Kafanchan)",
    wardName: 'Kafanchan A',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 142000000,
    netSurplusNaira: 28900000,
    totalAssetsNaira: 164500000,
    memberSavingsNaira: 74500000,
    loanPortfolioNaira: 51200000,
    externalAuditorFirm: 'Southern Kaduna Chartered Auditors LLP',
    submittedBy: 'Chief Istifanus Gwamna (President)',
    submittedAt: '2026-11-27T10:15:00Z',
    status: 'Submitted',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-LA-2026-001',
    submissionRef: 'RET-LA-2026-00018',
    cooperativeId: 'COOP-NG-LA-2026-0001',
    cooperativeName: 'Lagos Island Tech & Artisans Multipurpose Cooperative Ltd',
    lgaId: 'NG-LA-IKEJA',
    lgaName: 'Ikeja LGA',
    wardName: 'Alausa Ward',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 124000000,
    netSurplusNaira: 26400000,
    totalAssetsNaira: 158000000,
    memberSavingsNaira: 78500000,
    loanPortfolioNaira: 46200000,
    externalAuditorFirm: 'Adebayo & Partners Chartered Accountants',
    submittedBy: 'Mr. Babatunde Ojo (President)',
    submittedAt: '2026-11-25T11:00:00Z',
    status: 'Accepted',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-KE-2026-001',
    submissionRef: 'RET-KE-2026-00101',
    cooperativeId: 'COOP-KE-NBO-2026-0001',
    cooperativeName: 'Nairobi Greenbelt Dairy & SACCO Society Ltd',
    lgaId: 'KE-NBO-WESTLANDS',
    lgaName: 'Westlands Sub-County',
    wardName: 'Parklands / Highridge Ward',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 98000000,
    netSurplusNaira: 19200000,
    totalAssetsNaira: 132000000,
    memberSavingsNaira: 64000000,
    loanPortfolioNaira: 42500000,
    externalAuditorFirm: 'Nairobi Prudential Audit LLP',
    submittedBy: 'Mrs. Maryanne Wambui (President)',
    submittedAt: '2026-11-24T09:45:00Z',
    status: 'Accepted',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-GH-2026-001',
    submissionRef: 'RET-GH-2026-00042',
    cooperativeId: 'COOP-GH-AS-2026-0001',
    cooperativeName: 'Kumasi Golden Cocoa Farmers Cooperative Union',
    lgaId: 'GH-AS-KUMASI',
    lgaName: 'Kumasi Metropolitan District',
    wardName: 'Adum Electoral Area',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 112000000,
    netSurplusNaira: 21500000,
    totalAssetsNaira: 141000000,
    memberSavingsNaira: 52000000,
    loanPortfolioNaira: 29500000,
    externalAuditorFirm: 'Ashanti Certified Auditors',
    submittedBy: 'Nana Yaw Oppong (President)',
    submittedAt: '2026-11-26T14:20:00Z',
    status: 'Under Review',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-LS-2026-001',
    submissionRef: 'RET-LS-2026-00012',
    cooperativeId: 'COOP-LS-MSU-2026-0001',
    cooperativeName: 'Maluti Highland Wool, Mohair & SACCO Cooperative Ltd',
    lgaId: 'LS-MSU-CENTRAL',
    lgaName: 'Maseru Central Constituency',
    wardName: 'Maseru Urban Community Council',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 62000000,
    netSurplusNaira: 12400000,
    totalAssetsNaira: 84000000,
    memberSavingsNaira: 38000000,
    loanPortfolioNaira: 21000000,
    externalAuditorFirm: 'Maseru Chartered Auditors',
    submittedBy: 'Mr. Rethabile Molefe (President)',
    submittedAt: '2026-11-25T10:15:00Z',
    status: 'Accepted',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  },
  {
    id: 'AS-BW-2026-001',
    submissionRef: 'RET-BW-2026-00019',
    cooperativeId: 'COOP-BW-SE-2026-0001',
    cooperativeName: 'Gaborone Cattle & AMCU Marketing Cooperative Society',
    lgaId: 'BW-SE-GAB',
    lgaName: 'Gaborone Sub-District',
    wardName: 'Gaborone Central Ward',
    financialYear: 'FY 2025/2026',
    totalRevenueNaira: 88000000,
    netSurplusNaira: 17800000,
    totalAssetsNaira: 112000000,
    memberSavingsNaira: 49500000,
    loanPortfolioNaira: 28000000,
    externalAuditorFirm: 'Botswana Prudential Audit LLP',
    submittedBy: 'Mr. Tshepo Mogae (President)',
    submittedAt: '2026-11-26T09:00:00Z',
    status: 'Submitted',
    sourceChannel: 'Coopatrix Direct Financial Transmission'
  }
];

const INITIAL_MEMBERS: KadunaCooperativeMember[] = buildSeededMembers([
  {
    id: 'MEM-KD-001',
    memberNumber: 'ZSM-2026-001',
    fullName: 'Alhaji Kabiru Bello',
    gender: 'Male',
    phone: '+234 803 412 8890',
    email: 'kabiru.bello@zazzausunrise.org.ng',
    wardName: 'Unguwan Rimi',
    lgaName: 'Kaduna North',
    occupation: 'Agro-Commodity Merchant & Irrigated Maize Farmer',
    nationalIdNin: '48192039481',
    bvnMasked: '2214••••901',
    joinedDate: '2021-03-15',
    kycStatus: 'Verified',
    entranceFeePaidNaira: 5000,
    sharesSubscribedCount: 150,
    shareCapitalNaira: 150000,
    regularSavingsBalanceNaira: 850000,
    targetSavingsBalanceNaira: 420000,
    targetSavingsGoalName: 'Dry-Season Solar Irrigation Pump Target Savings',
    targetSavingsGoalAmountNaira: 600000,
    activeLoanBalanceNaira: 750000,
    nextOfKinName: 'Hajiya Bilkisu Kabiru Bello',
    nextOfKinRelationship: 'Spouse',
    nextOfKinPhone: '+234 803 912 4401'
  },
  {
    id: 'MEM-KD-002',
    memberNumber: 'ZSM-2026-002',
    fullName: 'Hajiya Amina Musa',
    gender: 'Female',
    phone: '+234 806 551 2309',
    email: 'amina.musa@zazzausunrise.org.ng',
    wardName: 'Kawo',
    lgaName: 'Kaduna North',
    occupation: 'Poultry & Soybean Processing Entrepreneur',
    nationalIdNin: '59201847261',
    bvnMasked: '2238••••412',
    joinedDate: '2021-04-02',
    kycStatus: 'Verified',
    entranceFeePaidNaira: 5000,
    sharesSubscribedCount: 120,
    shareCapitalNaira: 120000,
    regularSavingsBalanceNaira: 640000,
    targetSavingsBalanceNaira: 350000,
    targetSavingsGoalName: 'Day-Old Chicks & Feed Stocking Target Savings',
    targetSavingsGoalAmountNaira: 500000,
    activeLoanBalanceNaira: 480000,
    nextOfKinName: 'Mallam Ibrahim Musa',
    nextOfKinRelationship: 'Spouse',
    nextOfKinPhone: '+234 806 118 3390'
  },
  {
    id: 'MEM-KD-003',
    memberNumber: 'ZSM-2026-003',
    fullName: 'Mr. Yohanna Auta',
    gender: 'Male',
    phone: '+234 802 778 4512',
    email: 'yohanna.auta@zazzausunrise.org.ng',
    wardName: 'Barnawa',
    lgaName: 'Kaduna South',
    occupation: 'Chartered Accounting Technician & Grain Distributor',
    nationalIdNin: '62019483715',
    bvnMasked: '2241••••783',
    joinedDate: '2021-05-10',
    kycStatus: 'Verified',
    entranceFeePaidNaira: 5000,
    sharesSubscribedCount: 100,
    shareCapitalNaira: 100000,
    regularSavingsBalanceNaira: 520000,
    targetSavingsBalanceNaira: 280000,
    targetSavingsGoalName: 'Warehouse Silo Lease Target Savings',
    targetSavingsGoalAmountNaira: 400000,
    activeLoanBalanceNaira: 0,
    nextOfKinName: 'Mrs. Rebecca Yohanna Auta',
    nextOfKinRelationship: 'Spouse',
    nextOfKinPhone: '+234 802 441 9082'
  },
  {
    id: 'MEM-KD-004',
    memberNumber: 'ZSM-2026-004',
    fullName: 'Mrs. Blessing Danjuma',
    gender: 'Female',
    phone: '+234 805 889 1023',
    email: 'blessing.danjuma@zazzausunrise.org.ng',
    wardName: 'Sabon Tasha',
    lgaName: 'Chikun',
    occupation: 'Ginger Oil Extraction & Packaging Processor',
    nationalIdNin: '71829304958',
    bvnMasked: '2250••••119',
    joinedDate: '2022-02-19',
    kycStatus: 'Verified',
    entranceFeePaidNaira: 5000,
    sharesSubscribedCount: 80,
    shareCapitalNaira: 80000,
    regularSavingsBalanceNaira: 410000,
    targetSavingsBalanceNaira: 195000,
    targetSavingsGoalName: 'Stainless Dehydrator Equipment Target Savings',
    targetSavingsGoalAmountNaira: 350000,
    activeLoanBalanceNaira: 300000,
    nextOfKinName: 'Mr. Luka Danjuma',
    nextOfKinRelationship: 'Brother',
    nextOfKinPhone: '+234 805 612 7741'
  },
  {
    id: 'MEM-KD-005',
    memberNumber: 'ZSM-2026-005',
    fullName: 'Mallam Sani Abdullahi',
    gender: 'Male',
    phone: '+234 803 619 7740',
    email: 'sani.abdullahi@zazzausunrise.org.ng',
    wardName: 'Samaru',
    lgaName: 'Sabon Gari',
    occupation: 'Seed Multiplication & Fertilizer Outgrower Lead',
    nationalIdNin: '82910394857',
    bvnMasked: '2269••••654',
    joinedDate: '2022-09-11',
    kycStatus: 'Verified',
    entranceFeePaidNaira: 5000,
    sharesSubscribedCount: 100,
    shareCapitalNaira: 100000,
    regularSavingsBalanceNaira: 495000,
    targetSavingsBalanceNaira: 240000,
    targetSavingsGoalName: 'Dry-Season Input Target Savings',
    targetSavingsGoalAmountNaira: 300000,
    activeLoanBalanceNaira: 0,
    nextOfKinName: 'Hajiya Zainab Sani',
    nextOfKinRelationship: 'Spouse',
    nextOfKinPhone: '+234 803 771 8821'
  }
]);

const INITIAL_SAVINGS_TRANSACTIONS: KadunaSavingsTransaction[] =
  buildSeededSavingsTransactions([
  {
    id: 'SAV-TX-001',
    reference: 'DEP-KD-2026-9012',
    memberId: 'MEM-KD-001',
    memberName: 'Alhaji Kabiru Bello',
    memberNumber: 'ZSM-2026-001',
    accountType: 'Regular Compulsory Savings',
    transactionType: 'Deposit',
    channel: 'Bank Transfer',
    amountNaira: 75000,
    runningBalanceNaira: 850000,
    narration: 'November 2026 monthly compulsory thrift savings transfer',
    postedBy: 'Mr. Yohanna Auta (Treasurer)',
    postedAt: '2026-11-25T10:15:00Z'
  },
  {
    id: 'SAV-TX-002',
    reference: 'DEP-KD-2026-9013',
    memberId: 'MEM-KD-002',
    memberName: 'Hajiya Amina Musa',
    memberNumber: 'ZSM-2026-002',
    accountType: 'Target Savings (Dry-Season Inputs)',
    transactionType: 'Deposit',
    channel: 'Counter Cash',
    amountNaira: 50000,
    runningBalanceNaira: 350000,
    narration: 'Target savings contribution towards poultry feed stocking',
    postedBy: 'Mr. Yohanna Auta (Treasurer)',
    postedAt: '2026-11-26T12:40:00Z'
  },
  {
    id: 'SAV-TX-003',
    reference: 'DEP-KD-2026-9014',
    memberId: 'MEM-KD-003',
    memberName: 'Mr. Yohanna Auta',
    memberNumber: 'ZSM-2026-003',
    accountType: 'Regular Compulsory Savings',
    transactionType: 'Deposit',
    channel: 'Salary Deduction',
    amountNaira: 45000,
    runningBalanceNaira: 520000,
    narration: 'Automated monthly payroll check-off deduction',
    postedBy: 'Payroll Engine (Coopatrix)',
    postedAt: '2026-11-27T15:00:00Z'
  },
  {
    id: 'SAV-TX-004',
    reference: 'DEP-KD-2026-9015',
    memberId: 'MEM-KD-004',
    memberName: 'Mrs. Blessing Danjuma',
    memberNumber: 'ZSM-2026-004',
    accountType: 'Regular Compulsory Savings',
    transactionType: 'Deposit',
    channel: 'Counter Cash',
    amountNaira: 35000,
    runningBalanceNaira: 410000,
    narration: 'Weekly market proceeds thrift deposit at Unguwan Rimi office',
    postedBy: 'Mr. Yohanna Auta (Treasurer)',
    postedAt: '2026-11-28T09:50:00Z'
  }
], INITIAL_MEMBERS);

const INITIAL_LOANS: KadunaLoanRecord[] = buildSeededLoans([
  {
    id: 'LN-KD-2026-001',
    loanNumber: 'ZSM-LN-2026-041',
    memberId: 'MEM-KD-001',
    memberName: 'Alhaji Kabiru Bello',
    memberNumber: 'ZSM-2026-001',
    productName: 'Dry-Season Agro-Input & Irrigation Facility',
    purpose: 'Purchase of 2-inch solar submersible irrigation pump and hybrid maize seeds in Kaduna North',
    principalAmountNaira: 900000,
    annualInterestRatePercent: 12,
    tenorMonths: 6,
    totalInterestNaira: 54000,
    totalRepayableNaira: 954000,
    amountPaidNaira: 159000,
    outstandingBalanceNaira: 795000,
    status: 'Disbursed & Active',
    guarantorOneName: 'Hajiya Amina Musa (ZSM-2026-002)',
    guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
    appliedAt: '2026-10-10T09:00:00Z',
    approvedAt: '2026-10-14T14:30:00Z',
    disbursedAt: '2026-10-15T11:00:00Z',
    schedule: [
      {
        installmentNumber: 1,
        dueDate: '2026-11-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Paid',
        paidAt: '2026-11-14T16:10:00Z',
        receiptRef: 'LRP-KD-2026-104'
      },
      {
        installmentNumber: 2,
        dueDate: '2026-12-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Due Next'
      },
      {
        installmentNumber: 3,
        dueDate: '2027-01-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 4,
        dueDate: '2027-02-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 5,
        dueDate: '2027-03-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 6,
        dueDate: '2027-04-15',
        principalNaira: 150000,
        interestNaira: 9000,
        totalInstallmentNaira: 159000,
        status: 'Upcoming'
      }
    ]
  },
  {
    id: 'LN-KD-2026-002',
    loanNumber: 'ZSM-LN-2026-042',
    memberId: 'MEM-KD-002',
    memberName: 'Hajiya Amina Musa',
    memberNumber: 'ZSM-2026-002',
    productName: 'SME Working Capital & Poultry Feed Loan',
    purpose: 'Bulk procurement of 120 bags of layer mash and soybean meal in Kawo Market',
    principalAmountNaira: 600000,
    annualInterestRatePercent: 10,
    tenorMonths: 6,
    totalInterestNaira: 30000,
    totalRepayableNaira: 630000,
    amountPaidNaira: 105000,
    outstandingBalanceNaira: 525000,
    status: 'Disbursed & Active',
    guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
    guarantorTwoName: 'Mrs. Blessing Danjuma (ZSM-2026-004)',
    appliedAt: '2026-10-20T10:00:00Z',
    approvedAt: '2026-10-22T15:00:00Z',
    disbursedAt: '2026-10-23T09:30:00Z',
    schedule: [
      {
        installmentNumber: 1,
        dueDate: '2026-11-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Paid',
        paidAt: '2026-11-22T13:45:00Z',
        receiptRef: 'LRP-KD-2026-118'
      },
      {
        installmentNumber: 2,
        dueDate: '2026-12-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Due Next'
      },
      {
        installmentNumber: 3,
        dueDate: '2027-01-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 4,
        dueDate: '2027-02-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 5,
        dueDate: '2027-03-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Upcoming'
      },
      {
        installmentNumber: 6,
        dueDate: '2027-04-23',
        principalNaira: 100000,
        interestNaira: 5000,
        totalInstallmentNaira: 105000,
        status: 'Upcoming'
      }
    ]
  },
  {
    id: 'LN-KD-2026-003',
    loanNumber: 'ZSM-LN-2026-043',
    memberId: 'MEM-KD-005',
    memberName: 'Mallam Sani Abdullahi',
    memberNumber: 'ZSM-2026-005',
    productName: 'Dry-Season Agro-Input & Irrigation Facility',
    purpose: 'Procurement of certified foundation maize & ginger rhizome inputs for Samaru outgrower plot',
    principalAmountNaira: 450000,
    annualInterestRatePercent: 12,
    tenorMonths: 6,
    totalInterestNaira: 27000,
    totalRepayableNaira: 477000,
    amountPaidNaira: 0,
    outstandingBalanceNaira: 477000,
    status: 'Submitted — Pending Credit Committee',
    guarantorOneName: 'Alhaji Kabiru Bello (ZSM-2026-001)',
    guarantorTwoName: 'Mr. Yohanna Auta (ZSM-2026-003)',
    appliedAt: '2026-11-28T11:20:00Z',
    schedule: [
      {
        installmentNumber: 1,
        dueDate: '2026-12-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Due Next'
      },
      {
        installmentNumber: 2,
        dueDate: '2027-01-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Upcoming'
      },
      {
        installmentNumber: 3,
        dueDate: '2027-02-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Upcoming'
      },
      {
        installmentNumber: 4,
        dueDate: '2027-03-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Upcoming'
      },
      {
        installmentNumber: 5,
        dueDate: '2027-04-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Upcoming'
      },
      {
        installmentNumber: 6,
        dueDate: '2027-05-28',
        principalNaira: 75000,
        interestNaira: 4500,
        totalInstallmentNaira: 79500,
        status: 'Upcoming'
      }
    ]
  }
], INITIAL_MEMBERS);

function buildInitialDividendAllocations(
  members: KadunaCooperativeMember[],
  ratePercent: number
): KadunaDividendAllocation[] {
  return members.map((member, index) => {
    const grossDividendNaira = Math.round((member.shareCapitalNaira * ratePercent) / 100);
    const patronageRebateNaira = Math.round(member.regularSavingsBalanceNaira * 0.05);
    const options: Array<KadunaDividendAllocation['payoutOption']> = [
      'Credit to Savings Account',
      'Cash / Bank Payout',
      'Convert to Additional Shares'
    ];
    return {
      memberId: member.id,
      memberNumber: member.memberNumber,
      memberName: member.fullName,
      sharesHeld: member.sharesSubscribedCount,
      shareCapitalNaira: member.shareCapitalNaira,
      SavingsBalanceNaira: member.regularSavingsBalanceNaira,
      grossDividendNaira,
      patronageRebateNaira,
      totalPayoutNaira: grossDividendNaira + patronageRebateNaira,
      payoutOption: options[index % options.length],
      postedStatus: 'Calculated'
    };
  });
}

const INITIAL_STAFF_PAYROLL: KadunaStaffPayrollRecord[] = [
  {
    id: 'STF-KD-001',
    staffNumber: 'ZSM-EMP-001',
    fullName: 'Mallam Suleiman Garba',
    roleTitle: 'Cooperative General Manager',
    department: 'Executive Operations & Registry',
    bankName: 'First Bank of Nigeria',
    accountNumberMasked: '3049••••118',
    basicSalaryNaira: 185000,
    housingAllowanceNaira: 45000,
    transportAllowanceNaira: 30000,
    pensionDeductionNaira: 14800,
    payeTaxDeductionNaira: 16200,
    coopThriftDeductionNaira: 15000,
    netPayNaira: 214000,
    paymentStatus: 'Processed & Paid'
  },
  {
    id: 'STF-KD-002',
    staffNumber: 'ZSM-EMP-002',
    fullName: 'Miss Hannatu Yakubu',
    roleTitle: 'Senior SACCO Accountant & Cashier',
    department: 'Finance, Treasury & Member Ledger',
    bankName: 'Zenith Bank',
    accountNumberMasked: '2081••••542',
    basicSalaryNaira: 145000,
    housingAllowanceNaira: 35000,
    transportAllowanceNaira: 25000,
    pensionDeductionNaira: 11600,
    payeTaxDeductionNaira: 11400,
    coopThriftDeductionNaira: 12000,
    netPayNaira: 170000,
    paymentStatus: 'Processed & Paid'
  },
  {
    id: 'STF-KD-003',
    staffNumber: 'ZSM-EMP-003',
    fullName: 'Mr. Ibrahim Abdulkadir',
    roleTitle: 'Agronomy Extension & Credit Officer',
    department: 'Field Supervision & Agro-Warehouse',
    bankName: 'Jaiz Bank',
    accountNumberMasked: '0005••••890',
    basicSalaryNaira: 125000,
    housingAllowanceNaira: 28000,
    transportAllowanceNaira: 24000,
    pensionDeductionNaira: 10000,
    payeTaxDeductionNaira: 9500,
    coopThriftDeductionNaira: 10000,
    netPayNaira: 147500,
    paymentStatus: 'Processed & Paid'
  },
  {
    id: 'STF-KD-004',
    staffNumber: 'ZSM-EMP-004',
    fullName: 'Mrs. Victoria Bako',
    roleTitle: 'Member Relations & Front Desk Officer',
    department: 'Member Onboarding & Passbook Desk',
    bankName: 'United Bank for Africa (UBA)',
    accountNumberMasked: '2119••••304',
    basicSalaryNaira: 98000,
    housingAllowanceNaira: 22000,
    transportAllowanceNaira: 18000,
    pensionDeductionNaira: 7840,
    payeTaxDeductionNaira: 6660,
    coopThriftDeductionNaira: 8000,
    netPayNaira: 115500,
    paymentStatus: 'Processed & Paid'
  }
];

const INITIAL_AGM_RESOLUTIONS: KadunaAgmResolution[] = [
  {
    id: 'AGM-RES-01',
    code: 'Resolution 1',
    title: 'Adoption of Audited Financial Statements & 15% Year-End Dividend Declaration',
    summary:
      'Approve the FY 2025/2026 Audited Financial Statements prepared by Danladi, Bako & Co. and declare a 15% share dividend plus 5% savings patronage rebate across all 196 members.',
    category: 'Financial Appropriation',
    yesVotes: 164,
    noVotes: 6,
    abstainVotes: 4,
    userCastChoice: 'Yes'
  },
  {
    id: 'AGM-RES-02',
    code: 'Resolution 2',
    title: 'Procurement of Unguwan Rimi Solar Cold-Room & Grain Aggregation Warehouse',
    summary:
      'Authorize the Management Committee to invest ₦18,500,000 from the Statutory Development Reserve in a 40-metric-ton solar agro-warehouse facility in Kaduna North.',
    category: 'Bye-Law & Governance',
    yesVotes: 158,
    noVotes: 11,
    abstainVotes: 5
  },
  {
    id: 'AGM-RES-03',
    code: 'Resolution 3',
    title: 'Re-Election of Executive Management & Credit Committee Officers for 2026–2028 Tenure',
    summary:
      'Ratify the unopposed re-election of Alhaji Kabiru Bello (President), Hajiya Amina Musa (General Secretary), and Mr. Yohanna Auta (Treasurer) under the Kaduna State Cooperative Societies Law.',
    category: 'Executive Election',
    yesVotes: 169,
    noVotes: 3,
    abstainVotes: 2
  }
];

const INITIAL_SETUP_CONFIG: CoopatrixSetupConfig = {
  cooperativeType: 'Multipurpose Cooperative',
  enabledModules: [
    'Membership & KYC Registry',
    'Share Capital & Entrance Fees',
    'Compulsory & Target Savings (SACCO)',
    'Credit Committee & Loan Portfolio',
    'Year-End Surplus & Dividend Engine',
    'Staff HR & Monthly Payroll',
    'Financial Statements & CooPHuB Regulatory Returns',
    'AGM Notice & Electronic Voting'
  ],
  ordinaryShareParValueNaira: 1000,
  minimumOrdinaryShares: 50,
  preferenceShareParValueNaira: 5000,
  entranceFeeNaira: 5000,
  monthlyCompulsorySavingsNaira: 20000,
  maxLoanToSavingsMultiplier: 2,
  fiscalYearEndMonth: 'October',
  lastConfiguredAt: '2026-11-24T15:00:00Z'
};

const RECONCILED_PRIMARY_TOTALS =
  computeReconciledCooperativeTotals(INITIAL_MEMBERS);

const RECONCILED_COOPERATIVES: KadunaCooperativeRecord[] =
  INITIAL_COOPERATIVES.map((coop, idx) =>
    idx === 0 ? { ...coop, ...RECONCILED_PRIMARY_TOTALS } : coop,
  );

const RECONCILED_ACCOUNT_SUBMISSIONS: KadunaAccountSubmission[] =
  INITIAL_ACCOUNT_SUBMISSIONS.map((sub, idx) =>
    idx === 0
      ? {
          ...sub,
          memberSavingsNaira: RECONCILED_PRIMARY_TOTALS.totalSavingsNaira,
          loanPortfolioNaira: RECONCILED_PRIMARY_TOTALS.activeLoanPortfolioNaira,
        }
      : sub,
  );

export const INITIAL_GRANTS: CooperativeGrantRecord[] = [
  {
    id: 'GRT-KD-001',
    grantNumber: 'ZSM-GRT-2026-001',
    programControlNumber: 'FND-NG-KD-2026-002',
    programTitle: 'Women Shea & Dairy Cold-Chain Matching Grant',
    funderName: 'CooPHuB Intervention Desk · Kaduna Ministry',
    recipientType: 'Cooperative',
    recipientName: 'Zazzau Sunrise Multipurpose Cooperative Society Ltd',
    amountNaira: 4500000,
    utilizedAmountNaira: 2700000,
    remainingBalanceNaira: 1800000,
    purpose: 'Solar cold-room installation and stainless milk-collection cans',
    status: 'Collected & Active',
    isRepayable: false,
    createdAt: '2026-11-10T09:00:00Z',
    collectedAt: '2026-11-14T14:30:00Z',
    milestones: [
      {
        id: 'MS-001-1',
        label: 'Solar Cold-Room Equipment Procurement & Delivery',
        amountNaira: 2700000,
        status: 'Completed',
        completedAt: '2026-11-22T11:15:00Z',
        evidenceRef: 'GRT-EV-2026-011',
      },
      {
        id: 'MS-001-2',
        label: 'Installation, Commissioning & Member Handover',
        amountNaira: 1800000,
        status: 'Pending',
      },
    ],
  },
  {
    id: 'GRT-KD-002',
    grantNumber: 'ZSM-GRT-2026-002',
    programControlNumber: 'FND-NG-KD-2026-002',
    programTitle: 'Women Shea & Dairy Cold-Chain Matching Grant',
    funderName: 'CooPHuB Intervention Desk · Kaduna Ministry',
    recipientType: 'Member',
    memberId: 'MEM-KD-002',
    recipientName: 'Hajiya Amina Yusuf (ZSM-2026-002)',
    amountNaira: 350000,
    utilizedAmountNaira: 0,
    remainingBalanceNaira: 350000,
    purpose: 'Shea butter processing press & packaging starter grant',
    status: 'Approved — Pending Collection',
    isRepayable: false,
    createdAt: '2026-12-01T10:15:00Z',
    milestones: [
      {
        id: 'MS-002-1',
        label: 'Equipment Purchase Receipt Verification',
        amountNaira: 200000,
        status: 'Pending',
      },
      {
        id: 'MS-002-2',
        label: 'Production Setup & Field Inspection Sign-Off',
        amountNaira: 150000,
        status: 'Pending',
      },
    ],
  },
  {
    id: 'GRT-KD-003',
    grantNumber: 'ZSM-GRT-2026-003',
    programControlNumber: 'FND-NG-KD-2025-019',
    programTitle: 'Climate-Smart Drip Irrigation Support Grant',
    funderName: 'Federal Agro-Resilience Partner Fund',
    recipientType: 'Member',
    memberId: 'MEM-KD-004',
    recipientName: 'Mallam Ibrahim Musa (ZSM-2026-004)',
    amountNaira: 250000,
    utilizedAmountNaira: 250000,
    remainingBalanceNaira: 0,
    purpose: '1-hectare drip irrigation kit & water pump grant',
    status: 'Milestones Completed',
    isRepayable: false,
    createdAt: '2026-10-04T08:30:00Z',
    collectedAt: '2026-10-08T12:00:00Z',
    milestones: [
      {
        id: 'MS-003-1',
        label: 'Drip Kit Delivery & Installation Verified',
        amountNaira: 250000,
        status: 'Completed',
        completedAt: '2026-10-20T16:40:00Z',
        evidenceRef: 'GRT-EV-2026-004',
      },
    ],
  },
];

export const INITIAL_PAYROLL_STATUTORY_CONFIG: PayrollStatutoryConfig = {
  employeePensionPercent: 8,
  employerPensionPercent: 10,
  payeTaxPercent: 7.5,
  nhfPercent: 2.5,
};

export const INITIAL_INTERNAL_LOAN_POLICIES: InternalLoanPolicy[] = [
  {
    id: 'POL-INT-01',
    name: 'Standard Savings-Backed Member Policy',
    interestRatePercent: 10,
    interestMethod: 'Reducing Balance',
    maxTenorMonths: 12,
    savingsMultiplier: 2,
    isActive: true,
    description:
      'Cooperative internal member loan backed 2× by regular savings; no regulator consent required.',
  },
  {
    id: 'POL-INT-02',
    name: 'Emergency & Welfare Quick Policy',
    interestRatePercent: 6,
    interestMethod: 'Flat',
    maxTenorMonths: 3,
    savingsMultiplier: 1,
    isActive: true,
    description:
      'Low-interest short-term welfare facility from internal cooperative treasury.',
  },
  {
    id: 'POL-INT-03',
    name: 'Asset & Dry-Season Agro Internal Policy',
    interestRatePercent: 12,
    interestMethod: 'Reducing Balance',
    maxTenorMonths: 18,
    savingsMultiplier: 3,
    isActive: true,
    description:
      'Medium-term equipment and agro-input internal loan policy governed by the Management Committee.',
  },
];

export const INITIAL_EXTERNAL_LOAN_POLICIES: InternalLoanPolicy[] = [
  {
    id: 'POL-EXT-01',
    name: 'CooPHuB Intervention Revolving Policy',
    interestRatePercent: 10,
    interestMethod: 'Reducing Balance',
    maxTenorMonths: 12,
    savingsMultiplier: 3,
    isActive: true,
    description:
      'Regulator-governed SME and agribusiness revolving credit policy.',
  },
  {
    id: 'POL-EXT-02',
    name: 'Dry-Season Agro-Input Intervention Policy',
    interestRatePercent: 12,
    interestMethod: 'Reducing Balance',
    maxTenorMonths: 18,
    savingsMultiplier: 3,
    isActive: true,
    description:
      'State Ministry / CooPHuB seasonal agro-input & irrigation credit policy.',
  },
  {
    id: 'POL-EXT-03',
    name: 'Equipment & Cold-Chain Asset Policy',
    interestRatePercent: 14,
    interestMethod: 'Reducing Balance',
    maxTenorMonths: 24,
    savingsMultiplier: 4,
    isActive: true,
    description:
      'Long-tenor partner bank & regulator asset-backed equipment financing policy.',
  },
];

export const INITIAL_LOAN_PRODUCTS: LoanProductConfig[] = [
  {
    id: 'PROD-INT-01',
    name: 'Internal Member Welfare & Emergency Loan',
    fundingSource: 'INTERNAL',
    internalPolicyId: 'POL-INT-02',
    internalPolicyName: 'Emergency & Welfare Quick Policy',
    defaultRate: 6,
    defaultTenor: 3,
    maxTenorMonths: 3,
    isActive: true,
    description:
      'Quick internal treasury welfare loan governed by the Emergency & Welfare Quick Policy.',
  },
  {
    id: 'PROD-INT-02',
    name: 'Internal Savings-Backed Working Capital Loan',
    fundingSource: 'INTERNAL',
    internalPolicyId: 'POL-INT-01',
    internalPolicyName: 'Standard Savings-Backed Member Policy',
    defaultRate: 10,
    defaultTenor: 6,
    maxTenorMonths: 12,
    isActive: true,
    description:
      'Cooperative internal working capital facility backed by member regular savings.',
  },
  {
    id: 'PROD-INT-03',
    name: 'Internal Dry-Season Agro-Input Revolving Loan',
    fundingSource: 'INTERNAL',
    internalPolicyId: 'POL-INT-03',
    internalPolicyName: 'Asset & Dry-Season Agro Internal Policy',
    defaultRate: 12,
    defaultTenor: 12,
    maxTenorMonths: 18,
    isActive: true,
    description:
      'Internal cooperative seasonal farming and irrigation revolving facility.',
  },
  {
    id: 'PROD-EXT-01',
    name: 'Dry-Season Agro-Input & Irrigation Facility',
    fundingSource: 'EXTERNAL',
    internalPolicyId: 'POL-EXT-02',
    internalPolicyName: 'Dry-Season Agro-Input Intervention Policy',
    defaultRate: 12,
    defaultTenor: 6,
    maxTenorMonths: 18,
    isActive: true,
    description: 'External partner / CooPHuB intervention agro-input facility.',
  },
  {
    id: 'PROD-EXT-02',
    name: 'SME Working Capital & Poultry Feed Loan',
    fundingSource: 'EXTERNAL',
    internalPolicyId: 'POL-EXT-01',
    internalPolicyName: 'CooPHuB Intervention Revolving Policy',
    defaultRate: 10,
    defaultTenor: 6,
    maxTenorMonths: 12,
    isActive: true,
    description: 'External intervention working capital facility for agribusinesses.',
  },
  {
    id: 'PROD-EXT-03',
    name: 'Equipment & Solar Cold-Chain Asset Loan',
    fundingSource: 'EXTERNAL',
    internalPolicyId: 'POL-EXT-03',
    internalPolicyName: 'Equipment & Cold-Chain Asset Policy',
    defaultRate: 14,
    defaultTenor: 12,
    maxTenorMonths: 24,
    isActive: true,
    description: 'External partner asset acquisition & cold-chain financing.',
  },
];

export const useKadunaDemoStore = create<KadunaDemoState>()((set, get) => ({
      goldenCooperativeId: 'COOP-NG-KD-2026-0001',
      cooperatives: RECONCILED_COOPERATIVES,
      levyInvoices: INITIAL_LEVY_INVOICES,
      statutoryFeeCategories: INITIAL_STATUTORY_FEE_CATEGORIES,
      accountSubmissions: RECONCILED_ACCOUNT_SUBMISSIONS,
      coopatrixSetup: INITIAL_SETUP_CONFIG,
      members: INITIAL_MEMBERS,
      savingsTransactions: INITIAL_SAVINGS_TRANSACTIONS,
      loans: INITIAL_LOANS,
      grants: INITIAL_GRANTS,
      internalLoanPolicies: INITIAL_INTERNAL_LOAN_POLICIES,
      externalLoanPolicies: INITIAL_EXTERNAL_LOAN_POLICIES,
      loanProducts: INITIAL_LOAN_PRODUCTS,
      dividendRatePercent: 15,
      dividendPoolNaira: 4850000,
      dividendAllocations: buildInitialDividendAllocations(INITIAL_MEMBERS, 15),
      payrollMonthLabel: 'November 2026',
      staffPayroll: INITIAL_STAFF_PAYROLL,
      payrollStatutoryConfig: INITIAL_PAYROLL_STATUTORY_CONFIG,
      agmTitle: '5th Annual General Meeting — Zazzau Sunrise Multipurpose Cooperative Society Ltd',
      agmDate: '5 December 2026 · 10:00 AM WAT',
      agmVenue: 'Arewa House Auditorium, Rabah Road, Kaduna & Hybrid Coopatrix E-Voting Portal',
      agmResolutions: INITIAL_AGM_RESOLUTIONS,

      addOrUpdateEnumeratedCooperative: (coopInput) => {
        const existing = get().cooperatives.find(
          (c) =>
            c.id === coopInput.id ||
            c.name.toLowerCase().trim() === coopInput.name.toLowerCase().trim()
        );
        const totalMembers =
          Number(coopInput.maleMembers || 0) + Number(coopInput.femaleMembers || 0);

        if (existing) {
          const updated: KadunaCooperativeRecord = {
            ...existing,
            ...coopInput,
            id: existing.id,
            enumerationCode: existing.enumerationCode,
            totalMembers
          };
          set((state) => ({
            cooperatives: state.cooperatives.map((item) =>
              item.id === existing.id ? updated : item
            )
          }));
          return updated;
        }

        const nextSeq = get().cooperatives.length + 142;
        const created: KadunaCooperativeRecord = {
          ...coopInput,
          id: coopInput.id ?? `COOP-NG-KD-2026-00${get().cooperatives.length + 1}`,
          enumerationCode: `ENUM-KD-2026-00${nextSeq}`,
          registrationNumber:
            coopInput.registrationNumber || `KD-COOP-2026-00${nextSeq}`,
          certificateControlNumber:
            coopInput.certificateControlNumber || `CERT-NG-KD-2026-00${nextSeq}`,
          totalMembers
        };

        set((state) => ({
          cooperatives: [created, ...state.cooperatives]
        }));
        return created;
      },

      importBulkCooperatives: (rows) => {
        let importedCount = 0;
        const current = [...get().cooperatives];
        rows.forEach((row, idx) => {
          const duplicate = current.some(
            (c) => c.name.toLowerCase().trim() === row.name.toLowerCase().trim()
          );
          if (duplicate) return;

          importedCount += 1;
          const seq = current.length + 142 + idx;
          current.unshift({
            id: `COOP-NG-KD-2026-BULK-${seq}`,
            enumerationCode: `ENUM-KD-2026-00${seq}`,
            registrationNumber: `KD-COOP-2026-00${seq}`,
            certificateControlNumber: `CERT-NG-KD-2026-00${seq}`,
            name: row.name,
            cooperativeType: row.cooperativeType,
            stateId: 'NG-KD',
            stateName: 'Kaduna State',
            lgaId: row.lgaId,
            lgaName: row.lgaName,
            wardId: row.wardId,
            wardName: row.wardName,
            physicalAddress: row.physicalAddress,
            gpsLatitude: row.gpsLatitude,
            gpsLongitude: row.gpsLongitude,
            foundedYear: 2023,
            maleMembers: row.maleMembers,
            femaleMembers: row.femaleMembers,
            youthMembers: Math.round((row.maleMembers + row.femaleMembers) * 0.35),
            totalMembers: row.maleMembers + row.femaleMembers,
            shareCapitalNaira: row.shareCapitalNaira,
            totalSavingsNaira: row.totalSavingsNaira,
            activeLoanPortfolioNaira: Math.round(row.totalSavingsNaira * 0.62),
            annualTurnoverNaira: Math.round(row.totalSavingsNaira * 1.45),
            primaryBankName: row.primaryBankName,
            accountNumberMasked: `2049${String(100000 + seq).slice(0, 6)}`,
            captureChannel: 'Bulk Excel/CSV Import',
            enumeratedByOfficer: 'Kaduna Ministry Bulk Data Import Desk',
            enumeratedAt: new Date().toISOString(),
            enumerationStatus: 'Imported via Bulk Upload',
            registrationStage: 'Submitted — Pending Area Officer Review',
            trustees: [
              {
                id: `TR-BULK-${seq}`,
                fullName: row.presidentName,
                role: 'President',
                phone: row.presidentPhone,
                gender: 'Male',
                nationalIdNumber: `591029${seq}`
              }
            ]
          });
        });

        set({ cooperatives: current });
        return importedCount;
      },

      updateRegistrationStage: (cooperativeId, stage, actorName, remarks) => {
        set((state) => ({
          cooperatives: state.cooperatives.map((coop) => {
            if (coop.id !== cooperativeId) return coop;
            const now = new Date().toISOString();
            return {
              ...coop,
              registrationStage: stage,
              reviewerRemarks: remarks ?? coop.reviewerRemarks,
              areaOfficerReviewer:
                stage === 'Area Officer Endorsed — Pending State Director Approval'
                  ? actorName || 'Mallam Musa Abdullahi (Area Officer, Kaduna North)'
                  : coop.areaOfficerReviewer,
              approvedByOfficer:
                stage === 'Approved & Certificate Issued'
                  ? actorName || 'Alhaji Suleiman Abdulkadir (Director of Cooperatives, Kaduna State)'
                  : coop.approvedByOfficer,
              certificateIssuedAt:
                stage === 'Approved & Certificate Issued'
                  ? now
                  : coop.certificateIssuedAt
            };
          })
        }));
      },

      updateExecutiveTenure: (
        cooperativeId,
        trusteeId,
        tenureStartDate,
        tenureEndDate,
      ) => {
        set((state) => ({
          cooperatives: state.cooperatives.map((coop) => {
            if (coop.id !== cooperativeId) return coop;
            const updatedTrustees = coop.trustees.map((t) =>
              t.id === trusteeId
                ? { ...t, tenureStartDate, tenureEndDate }
                : t,
            );
            const earliestEnd = updatedTrustees
              .map((t) => t.tenureEndDate)
              .filter((d): d is string => Boolean(d))
              .sort()[0];
            return {
              ...coop,
              trustees: updatedTrustees,
              executiveTenureExpiry: earliestEnd ?? coop.executiveTenureExpiry,
            };
          }),
        }));
      },

      payLevyInvoice: (
        invoiceId,
        channel,
        bankName,
        tellerNumber,
        asTellerUploadPendingVerification
      ) => {
        set((state) => ({
          levyInvoices: state.levyInvoices.map((inv) => {
            if (inv.id !== invoiceId) return inv;
            const suffix = Math.floor(10000 + Math.random() * 89999);
            const isPendingTeller =
              asTellerUploadPendingVerification &&
              channel === 'Bank Branch Teller Upload';
            return {
              ...inv,
              status: isPendingTeller
                ? 'Bank Teller Evidence Uploaded'
                : 'Paid & Verified',
              paymentChannel: channel,
              bankName: bankName || inv.bankName || 'First Bank of Nigeria Limited',
              tellerNumber: tellerNumber || inv.tellerNumber,
              paymentReference: isPendingTeller
                ? `TELLER-KD-${suffix}`
                : `COOPAY-NG-KD-${suffix}`,
              receiptNumber: isPendingTeller
                ? inv.receiptNumber
                : `RCP-KD-2026-${suffix}`,
              paidAt: new Date().toISOString()
            };
          })
        }));
      },

      createLevyInvoice: (payload) => {
        const coop =
          get().cooperatives.find((c) => c.id === payload.cooperativeId) ||
          get().cooperatives[0];
        const seq = 8900 + get().levyInvoices.length + 1;
        const created: KadunaLevyInvoice = {
          id: `INV-KD-2026-00${get().levyInvoices.length + 1}`,
          invoiceNumber: `CP-KD-2026-${seq}`,
          cooperativeId: coop.id,
          cooperativeName: coop.name,
          lgaId: coop.lgaId,
          lgaName: coop.lgaName,
          feeCategory: payload.feeCategory,
          amountNaira: payload.amountNaira,
          status: 'Pending Payment',
          issuedAt: new Date().toISOString()
        };
        set((state) => ({
          levyInvoices: [created, ...state.levyInvoices]
        }));
        return created;
      },

      addStatutoryFeeCategory: (payload) => {
        const created: StatutoryFeeCategory = {
          id: `FEE-CAT-${Date.now()}`,
          name: payload.name.trim(),
          defaultAmount: Math.max(0, payload.defaultAmount),
          frequency: payload.frequency,
          isActive: payload.isActive,
        };
        set((state) => ({
          statutoryFeeCategories: [...state.statutoryFeeCategories, created],
        }));
        return created;
      },

      updateStatutoryFeeCategory: (id, patch) => {
        set((state) => ({
          statutoryFeeCategories: state.statutoryFeeCategories.map((cat) =>
            cat.id === id
              ? {
                  ...cat,
                  ...patch,
                  name: patch.name !== undefined ? patch.name.trim() : cat.name,
                }
              : cat,
          ),
        }));
      },

      deleteStatutoryFeeCategory: (id) => {
        set((state) => ({
          statutoryFeeCategories: state.statutoryFeeCategories.filter(
            (cat) => cat.id !== id,
          ),
        }));
      },

      verifyTellerInvoice: (invoiceId, verifierName) => {
        set((state) => ({
          levyInvoices: state.levyInvoices.map((inv) => {
            if (inv.id !== invoiceId) return inv;
            const suffix = Math.floor(10000 + Math.random() * 89999);
            return {
              ...inv,
              status: 'Paid & Verified',
              rejectionReasonCode: undefined,
              rejectionRemarks: undefined,
              shortfallBalanceNaira: undefined,
              verifiedBy: verifierName || 'Accounts & Revenue Verification Unit',
              receiptNumber: inv.receiptNumber || `RCP-KD-2026-${suffix}`,
              paidAt: inv.paidAt || new Date().toISOString()
            };
          })
        }));
      },

      rejectLevyInvoice: (
        invoiceId,
        reasonCode,
        remarks,
        asShortPaid = false,
        shortfallBalanceNaira
      ) => {
        set((state) => ({
          levyInvoices: state.levyInvoices.map((inv) => {
            if (inv.id !== invoiceId) return inv;
            return {
              ...inv,
              status:
                asShortPaid || reasonCode === 'R03'
                  ? 'Short-Paid — Supplementary Required'
                  : 'Rejected — Re-upload Required',
              rejectionReasonCode: reasonCode,
              rejectionRemarks: remarks.trim() || PAYMENT_REJECTION_REASONS[reasonCode],
              shortfallBalanceNaira:
                asShortPaid || reasonCode === 'R03'
                  ? shortfallBalanceNaira ?? Math.round(inv.amountNaira * 0.25)
                  : undefined
            };
          })
        }));
      },

      reuploadLevyEvidence: (invoiceId, bankName, tellerNumber) => {
        set((state) => ({
          levyInvoices: state.levyInvoices.map((inv) => {
            if (inv.id !== invoiceId) return inv;
            const suffix = Math.floor(10000 + Math.random() * 89999);
            return {
              ...inv,
              status: 'Bank Teller Evidence Uploaded',
              paymentChannel: 'Bank Branch Teller Upload',
              bankName: bankName || inv.bankName || 'First Bank of Nigeria Limited',
              tellerNumber: tellerNumber || `TL-REV-${suffix}`,
              paymentReference: `TELLER-KD-${suffix}`,
              rejectionReasonCode: undefined,
              rejectionRemarks: undefined,
              shortfallBalanceNaira: undefined,
              paidAt: new Date().toISOString()
            };
          })
        }));
      },

      verifyMemberKyc: (memberId) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === memberId ? { ...m, kycStatus: 'KYC Verified' } : m
          )
        }));
      },

      updateAccountSubmissionStatus: (submissionId, status, reviewer, remarks) => {
        set((state) => ({
          accountSubmissions: state.accountSubmissions.map((item) =>
            item.id === submissionId
              ? {
                  ...item,
                  status,
                  regulatorReviewer: reviewer,
                  regulatorRemarks: remarks
                }
              : item
          )
        }));
      },

      submitAnnualReturnFromCoopatrix: (payload) => {
        const golden =
          get().cooperatives.find((c) => c.id === get().goldenCooperativeId) ||
          get().cooperatives[0];

        const existingIndex = get().accountSubmissions.findIndex(
          (s) =>
            s.cooperativeId === golden.id &&
            s.financialYear === payload.financialYear
        );

        const record: KadunaAccountSubmission = {
          id:
            existingIndex >= 0
              ? get().accountSubmissions[existingIndex].id
              : `AS-KD-2026-00${get().accountSubmissions.length + 1}`,
          submissionRef: `RET-KD-2026-00${142 + get().accountSubmissions.length}`,
          cooperativeId: golden.id,
          cooperativeName: golden.name,
          lgaId: golden.lgaId,
          lgaName: golden.lgaName,
          wardName: golden.wardName,
          financialYear: payload.financialYear,
          totalRevenueNaira: payload.totalRevenueNaira,
          netSurplusNaira: payload.netSurplusNaira,
          totalAssetsNaira: payload.totalAssetsNaira,
          memberSavingsNaira: payload.memberSavingsNaira,
          loanPortfolioNaira: payload.loanPortfolioNaira,
          externalAuditorFirm: payload.externalAuditorFirm,
          submittedBy: payload.submittedBy,
          submittedAt: new Date().toISOString(),
          status: 'Submitted',
          regulatorReviewer: 'Awaiting Kaduna State Cooperative Audit Desk',
          regulatorRemarks:
            'Transmitted directly from Coopatrix Audited Trial Balance & Surplus Appropriation Engine.',
          sourceChannel: 'Coopatrix Direct Financial Transmission'
        };

        set((state) => {
          if (existingIndex >= 0) {
            const copy = [...state.accountSubmissions];
            copy[existingIndex] = record;
            return { accountSubmissions: copy };
          }
          return { accountSubmissions: [record, ...state.accountSubmissions] };
        });

        return record;
      },

      updateCoopatrixSetup: (patch) => {
        set((state) => ({
          coopatrixSetup: {
            ...state.coopatrixSetup,
            ...patch,
            lastConfiguredAt: new Date().toISOString()
          }
        }));
      },

      addMember: (memberInput) => {
        const nextNum = get().members.length + 1;
        const created: KadunaCooperativeMember = {
          ...memberInput,
          id: `MEM-KD-00${nextNum}`,
          memberNumber: `ZSM-2026-00${nextNum}`,
          joinedDate: new Date().toISOString().slice(0, 10),
          regularSavingsBalanceNaira: memberInput.shareCapitalNaira,
          targetSavingsBalanceNaira: 50000,
          activeLoanBalanceNaira: 0
        };

        set((state) => {
          const nextMembers = [created, ...state.members];
          return {
            members: nextMembers,
            dividendAllocations: buildInitialDividendAllocations(
              nextMembers,
              state.dividendRatePercent
            ),
            cooperatives: state.cooperatives.map((coop) =>
              coop.id === state.goldenCooperativeId
                ? {
                    ...coop,
                    maleMembers:
                      created.gender === 'Male'
                        ? coop.maleMembers + 1
                        : coop.maleMembers,
                    femaleMembers:
                      created.gender === 'Female'
                        ? coop.femaleMembers + 1
                        : coop.femaleMembers,
                    totalMembers: coop.totalMembers + 1,
                    shareCapitalNaira:
                      coop.shareCapitalNaira + created.shareCapitalNaira
                  }
                : coop
            )
          };
        });
        return created;
      },

      postSavingsDeposit: (payload) => {
        const member =
          get().members.find((m) => m.id === payload.memberId) || get().members[0];
        const isTarget = payload.accountType.includes('Target');
        const newRunningBalance =
          (isTarget
            ? member.targetSavingsBalanceNaira
            : member.regularSavingsBalanceNaira) + payload.amountNaira;

        const tx: KadunaSavingsTransaction = {
          id: `SAV-TX-00${get().savingsTransactions.length + 1}`,
          reference: `DEP-KD-2026-${9015 + get().savingsTransactions.length + 1}`,
          memberId: member.id,
          memberName: member.fullName,
          memberNumber: member.memberNumber,
          accountType: payload.accountType,
          transactionType: 'Deposit',
          channel: payload.channel,
          amountNaira: payload.amountNaira,
          runningBalanceNaira: newRunningBalance,
          narration: payload.narration,
          postedBy: payload.postedBy,
          postedAt: new Date().toISOString()
        };

        set((state) => ({
          savingsTransactions: [tx, ...state.savingsTransactions],
          members: state.members.map((m) =>
            m.id === member.id
              ? {
                  ...m,
                  targetSavingsBalanceNaira: isTarget
                    ? newRunningBalance
                    : m.targetSavingsBalanceNaira,
                  regularSavingsBalanceNaira: !isTarget
                    ? newRunningBalance
                    : m.regularSavingsBalanceNaira
                }
              : m
          ),
          cooperatives: state.cooperatives.map((coop) =>
            coop.id === state.goldenCooperativeId
              ? {
                  ...coop,
                  totalSavingsNaira: coop.totalSavingsNaira + payload.amountNaira
                }
              : coop
          )
        }));

        return tx;
      },

      postSavingsWithdrawal: (payload) => {
        const member =
          get().members.find((m) => m.id === payload.memberId) || get().members[0];
        const ratio = computeMemberWithdrawableSavings(member);

        if (ratio.isLockedByLoanRatio) {
          return {
            ok: false,
            error: `Withdrawal blocked: active loan balance (${member.activeLoanBalanceNaira.toLocaleString()}) meets or exceeds the 1:1 savings collateral lock.`
          };
        }

        if (payload.amountNaira <= 0 || payload.amountNaira > ratio.availableWithdrawableNaira) {
          return {
            ok: false,
            error: `Amount exceeds unencumbered withdrawable balance (${ratio.availableWithdrawableNaira.toLocaleString()}). Savings backing active loans or guarantees cannot be withdrawn.`
          };
        }

        const newRunningBalance = member.regularSavingsBalanceNaira - payload.amountNaira;
        const tx: KadunaSavingsTransaction = {
          id: `SAV-TX-00${get().savingsTransactions.length + 1}`,
          reference: `WDR-KD-2026-${9015 + get().savingsTransactions.length + 1}`,
          memberId: member.id,
          memberName: member.fullName,
          memberNumber: member.memberNumber,
          accountType: 'Regular Compulsory Savings',
          transactionType: 'Withdrawal',
          channel: payload.channel,
          amountNaira: payload.amountNaira,
          runningBalanceNaira: newRunningBalance,
          narration: payload.narration,
          postedBy: payload.postedBy,
          postedAt: new Date().toISOString()
        };

        set((state) => ({
          savingsTransactions: [tx, ...state.savingsTransactions],
          members: state.members.map((m) =>
            m.id === member.id
              ? { ...m, regularSavingsBalanceNaira: newRunningBalance }
              : m
          ),
          cooperatives: state.cooperatives.map((coop) =>
            coop.id === state.goldenCooperativeId
              ? {
                  ...coop,
                  totalSavingsNaira: Math.max(0, coop.totalSavingsNaira - payload.amountNaira)
                }
              : coop
          )
        }));

        return { ok: true, tx };
      },

      updateMemberWithdrawalRule: (memberId, rule) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === memberId ? { ...m, withdrawalRule: rule } : m,
          ),
        }));
      },

      castLoanCommitteeVote: (loanId, voteInput) => {
        const loan = get().loans.find((l) => l.id === loanId);
        if (!loan) {
          return { quorumReached: false, outcome: 'Pending' };
        }
        const existingVotes = loan.committeeVotes ?? [];
        const requiredQuorum = loan.requiredQuorumCount ?? 3;
        const nextVote: LoanCommitteeVote = {
          ...voteInput,
          votedAt: new Date().toISOString()
        };
        const updatedVotes = [
          ...existingVotes.filter((v) => v.voterName !== voteInput.voterName),
          nextVote
        ];
        const approveCount = updatedVotes.filter((v) => v.decision === 'Approve').length;
        const rejectCount = updatedVotes.filter((v) => v.decision === 'Reject').length;
        const returnCount = updatedVotes.filter((v) => v.decision === 'Return').length;
        const majorityThreshold = Math.ceil(requiredQuorum / 2);

        let nextStatus = loan.status;
        let outcome: 'Pending' | 'Approved' | 'Rejected' | 'Returned' = 'Pending';
        let quorumReached = false;

        if (approveCount >= majorityThreshold) {
          nextStatus = 'Approved by Credit Committee';
          outcome = 'Approved';
          quorumReached = true;
        } else if (rejectCount >= majorityThreshold) {
          outcome = 'Rejected';
          quorumReached = true;
        } else if (returnCount >= 1) {
          outcome = 'Returned';
        }

        set((state) => ({
          loans: state.loans.map((item) =>
            item.id === loanId
              ? {
                  ...item,
                  approvalMode: item.approvalMode ?? 'Quorum Majority Vote',
                  requiredQuorumCount: requiredQuorum,
                  committeeVotes: updatedVotes,
                  status: nextStatus,
                  approvedAt:
                    outcome === 'Approved' ? new Date().toISOString() : item.approvedAt
                }
              : item
          )
        }));

        return { quorumReached, outcome };
      },

      applyForLoan: (payload) => {
        const member =
          get().members.find((m) => m.id === payload.memberId) || get().members[0];
        const totalInterestNaira = Math.round(
          payload.principalAmountNaira *
            (payload.annualInterestRatePercent / 100) *
            (payload.tenorMonths / 12)
        );
        const totalRepayableNaira = payload.principalAmountNaira + totalInterestNaira;
        const monthlyPrincipal = Math.round(
          payload.principalAmountNaira / payload.tenorMonths
        );
        const monthlyInterest = Math.round(
          totalInterestNaira / payload.tenorMonths
        );

        const schedule: KadunaLoanScheduleRow[] = Array.from(
          { length: payload.tenorMonths },
          (_, index) => ({
            installmentNumber: index + 1,
            dueDate: `2027-0${Math.min(9, index + 1)}-15`,
            principalNaira: monthlyPrincipal,
            interestNaira: monthlyInterest,
            totalInstallmentNaira: monthlyPrincipal + monthlyInterest,
            status: index === 0 ? 'Due Next' : 'Upcoming'
          })
        );

        const includeCompositeInsurance =
          payload.includeCompositeInsurance ?? true;
        const insuranceRatePercent = includeCompositeInsurance
          ? Math.max(0, payload.insuranceRatePercent ?? 1.2)
          : 0;
        const insurancePremiumNaira = includeCompositeInsurance
          ? Math.round(
              payload.principalAmountNaira * (insuranceRatePercent / 100),
            )
          : 0;
        const adminFeeMarkupPercent = Math.max(
          0,
          payload.adminFeeMarkupPercent ?? 0,
        );
        const adminFeeAmountNaira = Math.round(
          payload.principalAmountNaira * (adminFeeMarkupPercent / 100),
        );
        const netDisbursedNaira = Math.max(
          0,
          payload.principalAmountNaira -
            insurancePremiumNaira -
            adminFeeAmountNaira,
        );

        const created: KadunaLoanRecord = {
          id: `LN-KD-2026-00${get().loans.length + 1}`,
          loanNumber: `ZSM-LN-2026-0${43 + get().loans.length + 1}`,
          memberId: member.id,
          memberName: member.fullName,
          memberNumber: member.memberNumber,
          productName: payload.productName,
          purpose: payload.purpose,
          principalAmountNaira: payload.principalAmountNaira,
          annualInterestRatePercent: payload.annualInterestRatePercent,
          tenorMonths: payload.tenorMonths,
          totalInterestNaira,
          totalRepayableNaira,
          amountPaidNaira: 0,
          outstandingBalanceNaira: totalRepayableNaira,
          status: 'Submitted — Pending Credit Committee',
          guarantorOneName: payload.guarantorOneName,
          guarantorTwoName: payload.guarantorTwoName,
          loanFundingSource: payload.loanFundingSource ?? 'INTERNAL',
          internalPolicyId: payload.internalPolicyId,
          internalPolicyName: payload.internalPolicyName,
          includeCompositeInsurance,
          insuranceProvider: includeCompositeInsurance
            ? payload.insuranceProvider ??
              'Leadway Assurance Cooperative Credit-Life'
            : undefined,
          insuranceRatePercent,
          insurancePremiumNaira,
          adminFeeMarkupPercent,
          adminFeeAmountNaira,
          netDisbursedNaira,
          appliedAt: new Date().toISOString(),
          schedule
        };

        set((state) => ({
          loans: [created, ...state.loans]
        }));

        return created;
      },

      addInternalLoanPolicy: (payload) => {
        const created: InternalLoanPolicy = {
          ...payload,
          id: `POL-INT-${Date.now()}`,
        };
        set((state) => ({
          internalLoanPolicies: [created, ...state.internalLoanPolicies],
        }));
        return created;
      },

      updateInternalLoanPolicy: (id, patch) => {
        set((state) => ({
          internalLoanPolicies: state.internalLoanPolicies.map((pol) =>
            pol.id === id ? { ...pol, ...patch } : pol,
          ),
        }));
      },

      addExternalLoanPolicy: (payload) => {
        const created: InternalLoanPolicy = {
          ...payload,
          id: `POL-EXT-${Date.now()}`,
        };
        set((state) => ({
          externalLoanPolicies: [created, ...state.externalLoanPolicies],
        }));
        return created;
      },

      updateExternalLoanPolicy: (id, patch) => {
        set((state) => ({
          externalLoanPolicies: state.externalLoanPolicies.map((pol) =>
            pol.id === id ? { ...pol, ...patch } : pol,
          ),
        }));
      },

      addLoanProduct: (payload) => {
        const created: LoanProductConfig = {
          ...payload,
          id: `PROD-${payload.fundingSource === 'INTERNAL' ? 'INT' : 'EXT'}-${Date.now()}`,
        };
        set((state) => ({
          loanProducts: [created, ...state.loanProducts],
        }));
        return created;
      },

      updateLoanProduct: (id, patch) => {
        set((state) => ({
          loanProducts: state.loanProducts.map((prod) =>
            prod.id === id ? { ...prod, ...patch } : prod,
          ),
        }));
      },

      addCooperativeGrant: (payload) => {
        const nextNum = get().grants.length + 1;
        const labels =
          payload.milestoneLabels && payload.milestoneLabels.length > 0
            ? payload.milestoneLabels
            : [
                'Initial Equipment / Input Deployment',
                'Final Utilization & Field Verification',
              ];
        const perMilestone = Math.floor(payload.amountNaira / labels.length);
        const remainder = payload.amountNaira - perMilestone * labels.length;
        const created: CooperativeGrantRecord = {
          id: `GRT-KD-${Date.now()}`,
          grantNumber: `ZSM-GRT-2026-${String(nextNum).padStart(3, '0')}`,
          programControlNumber: payload.programControlNumber,
          programTitle: payload.programTitle,
          funderName: payload.funderName,
          recipientType: payload.recipientType,
          recipientName: payload.recipientName,
          memberId: payload.memberId,
          amountNaira: payload.amountNaira,
          utilizedAmountNaira: 0,
          remainingBalanceNaira: payload.amountNaira,
          purpose: payload.purpose,
          status: 'Approved — Pending Collection',
          isRepayable: false,
          createdAt: new Date().toISOString(),
          milestones: labels.map((label, idx) => ({
            id: `MS-${Date.now()}-${idx + 1}`,
            label,
            amountNaira: idx === 0 ? perMilestone + remainder : perMilestone,
            status: 'Pending',
          })),
        };
        set((state) => ({ grants: [created, ...state.grants] }));
        return created;
      },

      collectGrant: (grantId) => {
        set((state) => ({
          grants: state.grants.map((g) =>
            g.id === grantId && g.status === 'Approved — Pending Collection'
              ? {
                  ...g,
                  status: 'Collected & Active',
                  collectedAt: new Date().toISOString(),
                }
              : g,
          ),
        }));
      },

      recordGrantMilestoneUsage: (grantId, milestoneId, evidenceRef) => {
        set((state) => ({
          grants: state.grants.map((g) => {
            if (g.id !== grantId) return g;
            const nextMilestones = g.milestones.map((m) =>
              m.id === milestoneId && m.status === 'Pending'
                ? {
                    ...m,
                    status: 'Completed' as const,
                    completedAt: new Date().toISOString(),
                    evidenceRef:
                      evidenceRef?.trim() ||
                      `GRT-EV-${String(Date.now()).slice(-6)}`,
                  }
                : m,
            );
            const utilizedFromMilestones = nextMilestones
              .filter((m) => m.status === 'Completed')
              .reduce((sum, m) => sum + m.amountNaira, 0);
            const utilizedFromMembers = (g.memberDistributions ?? []).reduce(
              (sum, d) => sum + d.amountNaira,
              0,
            );
            const utilized = Math.min(
              g.amountNaira,
              utilizedFromMilestones + utilizedFromMembers,
            );
            const allCompleted = nextMilestones.every(
              (m) => m.status === 'Completed',
            );
            return {
              ...g,
              milestones: nextMilestones,
              utilizedAmountNaira: utilized,
              remainingBalanceNaira: Math.max(0, g.amountNaira - utilized),
              status: allCompleted
                ? 'Milestones Completed'
                : 'Collected & Active',
            };
          }),
        }));
      },

      distributeGrantToMember: (grantId, payload) => {
        const member = get().members.find((m) => m.id === payload.memberId);
        if (!member) return;
        set((state) => ({
          grants: state.grants.map((g) => {
            if (
              g.id !== grantId ||
              g.status !== 'Collected & Active' ||
              payload.amountNaira <= 0 ||
              payload.amountNaira > g.remainingBalanceNaira
            ) {
              return g;
            }
            const nextDist: GrantMemberDistribution = {
              id: `GMD-${Date.now()}`,
              memberId: member.id,
              memberName: member.fullName,
              memberNumber: member.memberNumber,
              amountNaira: payload.amountNaira,
              purpose:
                payload.purpose.trim() ||
                `${g.programTitle} member sub-grant`,
              disbursedAt: new Date().toISOString(),
            };
            const nextDists = [nextDist, ...(g.memberDistributions ?? [])];
            const nextUtilized = Math.min(
              g.amountNaira,
              g.utilizedAmountNaira + payload.amountNaira,
            );
            const nextRemaining = Math.max(0, g.amountNaira - nextUtilized);
            const allMilestonesDone = g.milestones.every(
              (m) => m.status === 'Completed',
            );
            return {
              ...g,
              memberDistributions: nextDists,
              utilizedAmountNaira: nextUtilized,
              remainingBalanceNaira: nextRemaining,
              status:
                nextRemaining === 0 && allMilestonesDone
                  ? 'Milestones Completed'
                  : 'Collected & Active',
            };
          }),
        }));
      },

      advanceLoanStatus: (loanId, nextStatus) => {
        set((state) => ({
          loans: state.loans.map((loan) =>
            loan.id === loanId
              ? {
                  ...loan,
                  status: nextStatus,
                  approvedAt:
                    nextStatus === 'Approved by Credit Committee'
                      ? new Date().toISOString()
                      : loan.approvedAt,
                  disbursedAt:
                    nextStatus === 'Disbursed & Active'
                      ? new Date().toISOString()
                      : loan.disbursedAt
                }
              : loan
          )
        }));
      },

      postLoanRepayment: (loanId, installmentNumber) => {
        set((state) => ({
          loans: state.loans.map((loan) => {
            if (loan.id !== loanId) return loan;
            let newlyPaidAmount = 0;
            const nextSchedule = loan.schedule.map((row) => {
              if (row.installmentNumber === installmentNumber && row.status !== 'Paid') {
                newlyPaidAmount = row.totalInstallmentNaira;
                return {
                  ...row,
                  status: 'Paid' as const,
                  paidAt: new Date().toISOString(),
                  receiptRef: `LRP-KD-2026-${Math.floor(200 + Math.random() * 700)}`
                };
              }
              return row;
            });

            const firstUnpaidIndex = nextSchedule.findIndex((r) => r.status !== 'Paid');
            const normalizedSchedule = nextSchedule.map((row, idx) => {
              if (row.status === 'Paid') return row;
              return {
                ...row,
                status: idx === firstUnpaidIndex ? ('Due Next' as const) : ('Upcoming' as const)
              };
            });

            const amountPaidNaira = loan.amountPaidNaira + newlyPaidAmount;
            const outstandingBalanceNaira = Math.max(
              0,
              loan.totalRepayableNaira - amountPaidNaira
            );

            return {
              ...loan,
              amountPaidNaira,
              outstandingBalanceNaira,
              status:
                outstandingBalanceNaira === 0 ? 'Fully Repaid' : loan.status,
              schedule: normalizedSchedule
            };
          })
        }));
      },

      runYearEndDividend: (ratePercent, defaultPayoutOption) => {
        set((state) => ({
          dividendRatePercent: ratePercent,
          dividendAllocations: state.members.map((member, index) => {
            const grossDividendNaira = Math.round(
              (member.shareCapitalNaira * ratePercent) / 100
            );
            const patronageRebateNaira = Math.round(
              member.regularSavingsBalanceNaira * 0.05
            );
            const existing = state.dividendAllocations.find(
              (a) => a.memberId === member.id
            );
            const fallbackOptions: Array<KadunaDividendAllocation['payoutOption']> = [
              'Credit to Savings Account',
              'Cash / Bank Payout',
              'Convert to Additional Shares'
            ];
            return {
              memberId: member.id,
              memberNumber: member.memberNumber,
              memberName: member.fullName,
              sharesHeld: member.sharesSubscribedCount,
              shareCapitalNaira: member.shareCapitalNaira,
              SavingsBalanceNaira: member.regularSavingsBalanceNaira,
              grossDividendNaira,
              patronageRebateNaira,
              totalPayoutNaira: grossDividendNaira + patronageRebateNaira,
              payoutOption:
                defaultPayoutOption ||
                existing?.payoutOption ||
                fallbackOptions[index % fallbackOptions.length],
              postedStatus: 'Calculated'
            };
          })
        }));
      },

      updateMemberDividendOption: (memberId, payoutOption) => {
        set((state) => ({
          dividendAllocations: state.dividendAllocations.map((item) =>
            item.memberId === memberId ? { ...item, payoutOption } : item
          )
        }));
      },

      disburseDividends: () => {
        set((state) => ({
          dividendAllocations: state.dividendAllocations.map((item) => ({
            ...item,
            postedStatus: 'Disbursed & Posted'
          })),
          members: state.members.map((member) => {
            const alloc = state.dividendAllocations.find(
              (a) => a.memberId === member.id
            );
            if (!alloc || alloc.postedStatus === 'Disbursed & Posted') return member;
            if (alloc.payoutOption === 'Credit to Savings Account') {
              return {
                ...member,
                regularSavingsBalanceNaira:
                  member.regularSavingsBalanceNaira + alloc.totalPayoutNaira
              };
            }
            if (alloc.payoutOption === 'Convert to Additional Shares') {
              const addedShares = Math.floor(
                alloc.totalPayoutNaira /
                  state.coopatrixSetup.ordinaryShareParValueNaira
              );
              return {
                ...member,
                sharesSubscribedCount: member.sharesSubscribedCount + addedShares,
                shareCapitalNaira: member.shareCapitalNaira + alloc.totalPayoutNaira
              };
            }
            return member;
          })
        }));
      },

      runMonthlyPayroll: (monthLabel) => {
        set((state) => ({
          payrollMonthLabel: monthLabel,
          staffPayroll: state.staffPayroll.map((s) => ({
            ...s,
            paymentStatus: 'Processed & Paid'
          }))
        }));
      },

      updatePayrollStatutoryConfig: (patch) => {
        set((state) => {
          const nextCfg: PayrollStatutoryConfig = {
            ...state.payrollStatutoryConfig,
            ...patch,
          };
          return {
            payrollStatutoryConfig: nextCfg,
            staffPayroll: state.staffPayroll.map((s) => {
              const gross =
                s.basicSalaryNaira +
                s.housingAllowanceNaira +
                s.transportAllowanceNaira;
              const pension = Math.round(
                s.basicSalaryNaira * (nextCfg.employeePensionPercent / 100),
              );
              const paye = Math.round(gross * (nextCfg.payeTaxPercent / 100));
              const net = Math.max(
                0,
                gross - pension - paye - s.coopThriftDeductionNaira,
              );
              return {
                ...s,
                pensionDeductionNaira: pension,
                payeTaxDeductionNaira: paye,
                netPayNaira: net,
              };
            }),
          };
        });
      },

      addStaffPayrollRecord: (payload) => {
        const cfg = get().payrollStatutoryConfig;
        const gross =
          payload.basicSalaryNaira +
          payload.housingAllowanceNaira +
          payload.transportAllowanceNaira;
        const pension = Math.round(
          payload.basicSalaryNaira * (cfg.employeePensionPercent / 100),
        );
        const paye = Math.round(gross * (cfg.payeTaxPercent / 100));
        const net = Math.max(
          0,
          gross - pension - paye - payload.coopThriftDeductionNaira,
        );
        const seq = get().staffPayroll.length + 1;
        const created: KadunaStaffPayrollRecord = {
          id: `STF-KD-${Date.now()}`,
          staffNumber: `ZSM-STF-${String(seq).padStart(3, '0')}`,
          fullName: payload.fullName.trim(),
          roleTitle: payload.roleTitle.trim(),
          department: payload.department.trim(),
          bankName: payload.bankName.trim(),
          accountNumberMasked: payload.accountNumberMasked.trim() || '0011223344',
          basicSalaryNaira: payload.basicSalaryNaira,
          housingAllowanceNaira: payload.housingAllowanceNaira,
          transportAllowanceNaira: payload.transportAllowanceNaira,
          pensionDeductionNaira: pension,
          payeTaxDeductionNaira: paye,
          coopThriftDeductionNaira: payload.coopThriftDeductionNaira,
          netPayNaira: net,
          paymentStatus: 'Pending Run',
        };
        set((state) => ({
          staffPayroll: [created, ...state.staffPayroll],
        }));
        return created;
      },

      castAgmVote: (resolutionId, choice) => {
        set((state) => ({
          agmResolutions: state.agmResolutions.map((res) => {
            if (res.id !== resolutionId) return res;
            const prev = res.userCastChoice;
            let yesVotes = res.yesVotes - (prev === 'Yes' ? 1 : 0);
            let noVotes = res.noVotes - (prev === 'No' ? 1 : 0);
            let abstainVotes = res.abstainVotes - (prev === 'Abstain' ? 1 : 0);

            if (choice === 'Yes') yesVotes += 1;
            if (choice === 'No') noVotes += 1;
            if (choice === 'Abstain') abstainVotes += 1;

            return {
              ...res,
              yesVotes,
              noVotes,
              abstainVotes,
              userCastChoice: choice
            };
          })
        }));
      },

      resetKadunaDemo: () => {
        set({
          cooperatives: RECONCILED_COOPERATIVES,
          levyInvoices: INITIAL_LEVY_INVOICES,
          statutoryFeeCategories: INITIAL_STATUTORY_FEE_CATEGORIES,
          accountSubmissions: RECONCILED_ACCOUNT_SUBMISSIONS,
          coopatrixSetup: INITIAL_SETUP_CONFIG,
          members: INITIAL_MEMBERS,
          savingsTransactions: INITIAL_SAVINGS_TRANSACTIONS,
          loans: INITIAL_LOANS,
          grants: INITIAL_GRANTS,
          internalLoanPolicies: INITIAL_INTERNAL_LOAN_POLICIES,
          externalLoanPolicies: INITIAL_EXTERNAL_LOAN_POLICIES,
          loanProducts: INITIAL_LOAN_PRODUCTS,
          dividendRatePercent: 15,
          dividendAllocations: buildInitialDividendAllocations(INITIAL_MEMBERS, 15),
          payrollMonthLabel: 'November 2026',
          staffPayroll: INITIAL_STAFF_PAYROLL,
          payrollStatutoryConfig: INITIAL_PAYROLL_STATUTORY_CONFIG,
          agmResolutions: INITIAL_AGM_RESOLUTIONS
        });
      }
    }));
