import type { PrintableArtifactMetadata } from '@/components/shared';
import { formatCurrency, formatDisplayDate } from '@/lib/utils/formatters';
import type { KadunaLoanRecord } from '@/stores/use-kaduna-demo-store';
import type { SemanticStatusTone, WorkflowTimelineEntry } from '@/types';

export function getLoanTone(
  status: KadunaLoanRecord['status'],
): SemanticStatusTone {
  switch (status) {
    case 'Fully Repaid':
      return 'success';
    case 'Disbursed & Active':
      return 'info';
    case 'Approved by Credit Committee':
      return 'warning';
    default:
      return 'warning';
  }
}

export function buildLoanTimeline(
  loan: KadunaLoanRecord,
): WorkflowTimelineEntry[] {
  const entries: WorkflowTimelineEntry[] = [
    {
      id: `${loan.id}-applied`,
      status: 'Submitted',
      statusLabel: 'Loan Application & Guarantor Pledge Submitted',
      tone: 'info',
      actorName: `${loan.memberName} (${loan.memberNumber})`,
      actorRole: 'Cooperator Borrower',
      timestamp: formatDisplayDate(loan.appliedAt, 'dd MMM yyyy HH:mm'),
      comment: `${loan.productName} · Guarantors: ${loan.guarantorOneName}, ${loan.guarantorTwoName}`,
    },
  ];

  if (
    loan.status === 'Approved by Credit Committee' ||
    loan.status === 'Disbursed & Active' ||
    loan.status === 'Fully Repaid'
  ) {
    entries.push({
      id: `${loan.id}-approved`,
      status: 'Approved',
      statusLabel: 'Credit Committee Appraisal & Approval',
      tone: 'success',
      actorName: 'Credit & Loans Committee',
      actorRole: 'SACCO Credit Committee',
      timestamp: loan.approvedAt
        ? formatDisplayDate(loan.approvedAt, 'dd MMM yyyy HH:mm')
        : 'Approved',
      comment: `${loan.tenorMonths} months @ ${loan.annualInterestRatePercent}% p.a.`,
    });
  } else {
    entries.push({
      id: `${loan.id}-pending-approval`,
      status: 'Pending',
      statusLabel: 'Awaiting Credit Committee Appraisal',
      tone: 'warning',
      actorName: 'Credit & Loans Committee',
      actorRole: 'SACCO Credit Committee',
      timestamp: 'Pending',
    });
  }

  if (
    loan.status === 'Disbursed & Active' ||
    loan.status === 'Fully Repaid'
  ) {
    entries.push({
      id: `${loan.id}-disbursed`,
      status: 'Disbursed',
      statusLabel: 'Loan Principal Disbursed & Schedule Active',
      tone: 'success',
      actorName: 'Cooperative Treasurer / SACCO Manager',
      actorRole: 'SACCO Disbursement Officer',
      timestamp: loan.disbursedAt
        ? formatDisplayDate(loan.disbursedAt, 'dd MMM yyyy HH:mm')
        : 'Disbursed',
    });
  }

  return entries;
}

export function computeLoanKpis(loans: KadunaLoanRecord[]) {
  return {
    totalPortfolioPrincipal: loans.reduce(
      (s, l) => s + l.principalAmountNaira,
      0,
    ),
    totalOutstandingBalance: loans.reduce(
      (s, l) => s + l.outstandingBalanceNaira,
      0,
    ),
    totalCollected: loans.reduce((s, l) => s + l.amountPaidNaira, 0),
    pendingApprovalCount: loans.filter(
      (l) =>
        l.status === 'Submitted — Pending Credit Committee' ||
        l.status === 'Approved by Credit Committee',
    ).length,
  };
}

export function buildLoanDocumentArtifact(
  selectedLoan: KadunaLoanRecord | null,
  issuedBy: string,
  currencySymbol: string,
): PrintableArtifactMetadata | null {
  if (!selectedLoan) return null;
  return {
    documentType: 'STOP_ORDER_FORM',
    title: 'COOPERATIVE SACCO LOAN OFFER & REPAYMENT SCHEDULE',
    subtitle:
      'Official Credit Committee Facility Terms, Guarantor Covenant & Amortization Summary',
    serialNumber: selectedLoan.loanNumber,
    controlNumber: `LN-${selectedLoan.loanNumber}`,
    recipientName: `${selectedLoan.memberName} (${selectedLoan.memberNumber})`,
    issuedBy,
    issuedDate: formatDisplayDate(
      selectedLoan.disbursedAt ?? selectedLoan.appliedAt,
      'dd MMMM yyyy',
    ),
    fields: [
      {
        label: 'Loan Facility Reference',
        value: selectedLoan.loanNumber,
        isMono: true,
      },
      {
        label: 'Loan Product & Status',
        value: `${selectedLoan.productName} (${selectedLoan.status})`,
      },
      {
        label: 'Approved Principal & Interest Rate',
        value: `${formatCurrency(selectedLoan.principalAmountNaira, currencySymbol, 0)} @ ${selectedLoan.annualInterestRatePercent}% p.a. (${selectedLoan.tenorMonths} months)`,
        isMono: true,
      },
      {
        label: 'Total Repayable (Principal + Interest)',
        value: formatCurrency(
          selectedLoan.totalRepayableNaira,
          currencySymbol,
          2,
        ),
        isMono: true,
      },
      {
        label: 'Amount Paid to Date',
        value: formatCurrency(selectedLoan.amountPaidNaira, currencySymbol, 2),
        isMono: true,
      },
      {
        label: 'Outstanding Balance',
        value: formatCurrency(
          selectedLoan.outstandingBalanceNaira,
          currencySymbol,
          2,
        ),
        isMono: true,
      },
      {
        label: 'Pre-Disbursement Deductions & Net Payout',
        value: `Insurance: ${formatCurrency(selectedLoan.insurancePremiumNaira ?? 0, currencySymbol, 0)} · Admin Fee: ${formatCurrency(selectedLoan.adminFeeAmountNaira ?? 0, currencySymbol, 0)} · Net: ${formatCurrency(selectedLoan.netDisbursedNaira ?? selectedLoan.principalAmountNaira, currencySymbol, 0)}`,
        isMono: true,
      },
      {
        label: 'Cooperator Guarantors',
        value: `${selectedLoan.guarantorOneName}; ${selectedLoan.guarantorTwoName}`,
      },
      {
        label: 'Purpose',
        value: selectedLoan.purpose,
      },
    ],
  };
}
