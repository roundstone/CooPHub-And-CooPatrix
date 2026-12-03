import type { Metadata } from 'next';
import { ReportBuilderScreen } from '@/features/shared-admin';

export const metadata: Metadata = {
  title: 'Reports & Query Builder',
};

export default function ReportsPage() {
  return <ReportBuilderScreen />;
}
