import type { Metadata } from 'next';
import { SaccoLoansScreen } from '@/features/sacco/components/sacco-loans-screen';

export const metadata: Metadata = {
  title: 'SACCO Loans, Credit Committee Approval & Repayments | Coopatrix',
  description:
    'Member loan applications, guarantor backing, Credit Committee appraisal, disbursement, and installment repayment posting.',
};

export default function SaccoLoansPage() {
  return <SaccoLoansScreen />;
}
