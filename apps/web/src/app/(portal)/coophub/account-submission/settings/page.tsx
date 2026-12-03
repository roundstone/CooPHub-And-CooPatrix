import type { Metadata } from 'next';
import { AccountSubmissionSettingsAndReportsScreen } from '@/features/account-submission';

export const metadata: Metadata = {
  title: 'Annual Account Recipients, Escalation & Reports',
};

export default function AccountSubmissionSettingsPage() {
  return <AccountSubmissionSettingsAndReportsScreen />;
}
