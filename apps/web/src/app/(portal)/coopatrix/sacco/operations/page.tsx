import type { Metadata } from 'next';
import { SaccoOperationsReportsScreen } from '@/features/sacco';

export const metadata: Metadata = {
  title: 'SACCO Stop Orders, Employer Deductions & Loan Aging',
};

export default function SaccoOperationsPage() {
  return <SaccoOperationsReportsScreen />;
}
