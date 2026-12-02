import type { Metadata } from 'next';
import { FinancialReportsScreen } from '@/features/financial-management/components/financial-reports-screen';

export const metadata: Metadata = {
  title: 'Financial Statements & CooPHuB Regulatory Returns | Coopatrix',
  description:
    'Cooperative income statement, balance sheet, 25% statutory reserve schedule, and direct annual return transmission to CooPHuB.',
};

export default function FinancialReportsPage() {
  return <FinancialReportsScreen />;
}
