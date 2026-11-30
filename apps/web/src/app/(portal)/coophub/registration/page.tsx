import type { Metadata } from 'next';
import { RegistrationQueueScreen } from '@/features/registration/components/registration-queue-screen';

export const metadata: Metadata = {
  title: 'Cooperative Registration & Approval Workbench | CooPHuB',
  description:
    'Two-tier cooperative registration approval queue for Area Officers and State Directors.',
};

export default function RegistrationQueuePage() {
  return <RegistrationQueueScreen />;
}
