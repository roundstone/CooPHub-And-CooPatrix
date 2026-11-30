import type { Metadata } from 'next';
import { MembershipDirectoryScreen } from '@/features/membership/components/membership-directory-screen';

export const metadata: Metadata = {
  title: 'Cooperative Membership Registry, KYC Onboarding & 360° Profile | Coopatrix',
  description:
    'Onboard cooperative members with KYC verification, entrance fees, and share subscriptions, and view consolidated 360° member profiles.',
};

export default function MembershipDirectoryPage() {
  return <MembershipDirectoryScreen />;
}
