import type { Metadata } from 'next';
import { RegistrationApplyScreen } from '@/features/registration/components/registration-apply-screen';

export const metadata: Metadata = {
  title: 'Cooperative Registration Application & Document Filing | CooPHuB',
  description:
    'Submit proposed cooperative name clearance, founding member thresholds, and statutory registration documents.',
};

export default function RegistrationApplyPage() {
  return <RegistrationApplyScreen />;
}
