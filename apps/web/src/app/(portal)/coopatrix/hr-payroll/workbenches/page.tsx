import type { Metadata } from 'next';
import { HrWorkbenchesScreen } from '@/features/hr-payroll';

export const metadata: Metadata = {
  title: 'Unified Staff Records, HR Workbenches & Staff Loans',
};

export default function HrWorkbenchesPage() {
  return <HrWorkbenchesScreen />;
}
