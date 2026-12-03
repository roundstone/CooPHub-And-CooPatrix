import type { Metadata } from 'next';
import { SharesRegisterScreen } from '@/features/general-services';

export const metadata: Metadata = {
  title: 'Share Subscriptions, Transfers & Share Certificates',
};

export default function SharesRegisterPage() {
  return <SharesRegisterScreen />;
}
