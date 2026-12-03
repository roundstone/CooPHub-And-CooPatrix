import type { Metadata } from 'next';
import { GovernanceDashboardScreen } from '@/features/governance';

export const metadata: Metadata = {
  title: 'Governance, Compliance, Policy Broadcasts & Ageing',
};

export default function GovernancePage() {
  return <GovernanceDashboardScreen />;
}
