import type { Metadata } from 'next';
import { ThirdPartySandboxScreen } from '@/features/shared-admin';

export const metadata: Metadata = {
  title: 'Third-Party Limited View Sandboxes',
};

export default function ThirdPartyPage() {
  return <ThirdPartySandboxScreen />;
}
