import type { Metadata } from 'next';
import { AccountSubmissionScreen } from '@/features/account-submission/components/account-submission-screen';

export const metadata: Metadata = {
  title: 'Annual Account Submissions & Regulator Audit Workbench | CooPHuB',
  description:
    'Cooperative audited annual financial return submissions and regulator review across Submitted, Under Review, Accepted, and Queried states.',
};

export default function AccountSubmissionPage() {
  return <AccountSubmissionScreen />;
}
