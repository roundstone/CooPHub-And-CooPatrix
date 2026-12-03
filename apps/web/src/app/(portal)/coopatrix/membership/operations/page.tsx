import type { Metadata } from 'next';
import { MembershipOperationsScreen } from '@/features/membership';

export const metadata: Metadata = {
  title: 'Membership Assessment, Digital Passbook & Exit Workbench',
};

export default function MembershipOperationsPage() {
  return <MembershipOperationsScreen />;
}
